import { useCallback, useState } from 'react'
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

export const orariPredefiniti = (): OrarioGiorno[] =>
  [0, 1, 2, 3, 4].map(() => ({ s: 480, e: 1140, pausa: true }))

function carica(): OrarioGiorno[] {
  try {
    const salvati = JSON.parse(localStorage.getItem(CHIAVE) || 'null')
    if (Array.isArray(salvati) && salvati.length === 5) {
      // Il design salvava il campo "lunch": lo accettiamo ancora.
      return salvati.map((x) => ({ s: x.s, e: x.e, pausa: x.pausa ?? x.lunch ?? true }))
    }
  } catch {
    // dati corrotti: si torna ai predefiniti
  }
  return orariPredefiniti()
}

/** Orari Lun–Ven, conservati sul dispositivo. */
export function useOrari() {
  const [orari, setOrari] = useState(carica)
  const salva = useCallback((nuovi: OrarioGiorno[]) => {
    setOrari(nuovi)
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(nuovi))
    } catch {
      // spazio esaurito o modalità privata: resta in memoria
    }
  }, [])
  return { orari, salva }
}

/** Minuti lavorativi netti, pausa esclusa. */
export const netti = (x: OrarioGiorno) =>
  x.e - x.s - (x.pausa ? sovrapposizione(x.s, x.e, PAUSA_INIZIO, PAUSA_FINE) : 0)

/** Minuti lavorativi già trascorsi fino al minuto m. */
export function svolti(x: OrarioGiorno, m: number) {
  const fino = Math.max(x.s, Math.min(m, x.e))
  return fino - x.s - (x.pausa ? sovrapposizione(x.s, fino, PAUSA_INIZIO, PAUSA_FINE) : 0)
}

/** Orario di oggi; nel weekend si usa quello del lunedì come riferimento. */
export const orarioDi = (orari: OrarioGiorno[], giorno: number) => orari[Math.min(giorno, 4)]
