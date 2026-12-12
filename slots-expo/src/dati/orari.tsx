import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { sovrapposizione } from '../lib/tempo'

/** Orario di un giorno lavorativo, in minuti dalla mezzanotte. */
export interface OrarioGiorno {
  s: number
  e: number
  pausa: boolean
}

export const PAUSA_INIZIO = 780 // 13:00
export const PAUSA_FINE = 840 // 14:00
const CHIAVE = 'slots-sched'

export const orariPredefiniti = (): OrarioGiorno[] => [0, 1, 2, 3, 4].map(() => ({ s: 480, e: 1140, pausa: true }))

/** Minuti lavorativi netti, pausa esclusa. */
export const netti = (x: OrarioGiorno) => x.e - x.s - (x.pausa ? sovrapposizione(x.s, x.e, PAUSA_INIZIO, PAUSA_FINE) : 0)

/** Minuti lavorativi già trascorsi fino al minuto m. */
export function svolti(x: OrarioGiorno, m: number) {
  const fino = Math.max(x.s, Math.min(m, x.e))
  return fino - x.s - (x.pausa ? sovrapposizione(x.s, fino, PAUSA_INIZIO, PAUSA_FINE) : 0)
}

/** Orario del giorno; nel weekend si usa quello del lunedì come riferimento. */
export const orarioDi = (orari: OrarioGiorno[], giorno: number) => orari[Math.min(giorno, 4)]

interface Valore {
  orari: OrarioGiorno[]
  salva: (o: OrarioGiorno[]) => void
}

const Contesto = createContext<Valore>({ orari: orariPredefiniti(), salva: () => {} })

/** Orari Lun–Ven, conservati sul telefono. */
export function OrariProvider({ children }: { children: ReactNode }) {
  const [orari, setOrari] = useState(orariPredefiniti)

  useEffect(() => {
    AsyncStorage.getItem(CHIAVE)
      .then((testo) => {
        const salvati = JSON.parse(testo || 'null')
        if (Array.isArray(salvati) && salvati.length === 5) setOrari(salvati)
      })
      .catch(() => {})
  }, [])

  const salva = useCallback((nuovi: OrarioGiorno[]) => {
    setOrari(nuovi)
    AsyncStorage.setItem(CHIAVE, JSON.stringify(nuovi)).catch(() => {})
  }, [])

  return <Contesto.Provider value={{ orari, salva }}>{children}</Contesto.Provider>
}

export const useOrari = () => useContext(Contesto)
