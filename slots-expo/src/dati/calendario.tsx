import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { AppState, Linking } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
// In Expo Go funziona solo l'API "legacy" del Calendario.
import * as Calendar from 'expo-calendar/legacy'
import { PALETTE } from '../lib/colori'

/** Una riunione di oggi, letta dal Calendario dell'iPhone. */
export interface Impegno {
  id: string
  titolo: string
  /** Inizio e fine in minuti dalla mezzanotte. */
  s: number
  e: number
  inizio: Date
  colore: number
  calendario: string
  luogo: string
  avviso: string
}

type Stato = 'sconosciuto' | 'concesso' | 'negato'

interface Valore {
  impegni: Impegno[]
  stato: Stato
  /** L'utente può scegliere di usare l'app senza Calendario. */
  attivo: boolean
  mostra: boolean
  collega: () => Promise<void>
  scollega: () => void
}

const Contesto = createContext<Valore>({
  impegni: [], stato: 'sconosciuto', attivo: false, mostra: false,
  collega: async () => {}, scollega: () => {},
})

const CHIAVE = 'slots-calendario'

function descriviAvviso(offset?: number) {
  if (offset === undefined) return 'Nessuno'
  const minuti = Math.round(-offset)
  if (minuti <= 0) return "All'inizio"
  if (minuti % 60 === 0) return minuti === 60 ? '1 ora prima' : `${minuti / 60} ore prima`
  return minuti === 1 ? '1 minuto prima' : `${minuti} minuti prima`
}

async function leggiOggi(): Promise<Impegno[]> {
  const inizio = new Date()
  inizio.setHours(0, 0, 0, 0)
  const fine = new Date(inizio)
  fine.setDate(fine.getDate() + 1)

  const calendari = (await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT))
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id))
  if (calendari.length === 0) return []
  const eventi = await Calendar.getEventsAsync(calendari.map((c) => c.id), inizio, fine)

  return eventi
    .filter((ev) => !ev.allDay)
    .map((ev) => {
      const s = new Date(ev.startDate)
      const e = new Date(ev.endDate)
      const indice = calendari.findIndex((c) => c.id === ev.calendarId)
      return {
        id: ev.id + '@' + s.getTime(),
        titolo: ev.title || 'Senza titolo',
        s: Math.max(0, (s.getTime() - inizio.getTime()) / 60000),
        e: Math.min(1440, (e.getTime() - inizio.getTime()) / 60000),
        inizio: s,
        colore: Math.max(0, indice) % PALETTE.length,
        calendario: calendari[indice]?.title ?? '—',
        luogo: ev.location || '—',
        avviso: descriviAvviso(ev.alarms?.[0]?.relativeOffset),
      }
    })
    .sort((a, b) => a.s - b.s)
}

export function CalendarioProvider({ children }: { children: ReactNode }) {
  const [stato, setStato] = useState<Stato>('sconosciuto')
  const [attivo, setAttivo] = useState(true)
  const [impegni, setImpegni] = useState<Impegno[]>([])

  const aggiorna = useCallback(async () => {
    try {
      const permesso = await Calendar.getCalendarPermissionsAsync()
      const nuovo: Stato = permesso.granted ? 'concesso' : permesso.canAskAgain ? 'sconosciuto' : 'negato'
      setStato(nuovo)
      setImpegni(nuovo === 'concesso' ? await leggiOggi() : [])
    } catch {
      setImpegni([])
    }
  }, [])

  useEffect(() => {
    AsyncStorage.getItem(CHIAVE).then((v) => v !== null && setAttivo(v === 'true')).catch(() => {})
    aggiorna()
    // Al ritorno nell'app rilegge permesso ed eventi; ogni 5 minuti li aggiorna.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && aggiorna())
    const timer = setInterval(aggiorna, 5 * 60 * 1000)
    return () => {
      sub.remove()
      clearInterval(timer)
    }
  }, [aggiorna])

  const salvaAttivo = (v: boolean) => {
    setAttivo(v)
    AsyncStorage.setItem(CHIAVE, String(v)).catch(() => {})
  }

  const collega = useCallback(async () => {
    salvaAttivo(true)
    if (stato === 'negato') {
      await Linking.openSettings()
      return
    }
    await Calendar.requestCalendarPermissionsAsync()
    await aggiorna()
  }, [stato, aggiorna])

  const valore: Valore = {
    impegni,
    stato,
    attivo,
    mostra: attivo && stato === 'concesso',
    collega,
    scollega: () => salvaAttivo(false),
  }
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>
}

export const useCalendario = () => useContext(Contesto)

/** Apre l'app Calendario sul momento indicato. */
export function apriCalendario(data: Date = new Date()) {
  const daRiferimento = (data.getTime() - Date.UTC(2001, 0, 1)) / 1000
  Linking.openURL('calshow:' + daRiferimento).catch(() => {})
}

/** Apre la riunione nel Calendario di iOS. */
export function apriRiunione(impegno: Impegno) {
  const id = impegno.id.split('@')[0]
  Calendar.openEventInCalendarAsync({ id, instanceStartDate: impegno.inizio }).catch(() => apriCalendario(impegno.inizio))
}
