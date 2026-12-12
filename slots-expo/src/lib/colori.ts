import type { Mezzora } from './tempo'

/** La palette in stile iOS del design. */
export const C = {
  accento: '#0A84FF',
  sfondo: '#F2F2F7',
  testo: '#1C1C1E',
  secondario: '#6B6B70',
  terziario: '#8E8E93',
  linea: '#E5E5EA',
  lineaForte: '#D1D1D6',
  link: '#0A5FCC',
  ora: '#FF3B30',
}

/** Sfondo e testo dei blocchi delle riunioni. */
export const PALETTE = [
  { bg: '#E3EFFF', fg: '#0B4FA3' },
  { bg: '#E2F5E8', fg: '#17623A' },
  { bg: '#FFEFD9', fg: '#8A4B00' },
  { bg: '#EDE5FA', fg: '#553496' },
]

/** Blu, poi arancio negli ultimi 10 minuti, rosso negli ultimi 5. */
export const coloreAnello = (m: Mezzora) => (m.urgente ? '#FF3B30' : m.attenzione ? '#FF9F0A' : C.accento)

/** Versioni più scure per il testo, leggibili sul bianco. */
export const coloreTestoAnello = (m: Mezzora) => (m.urgente ? '#D70015' : m.attenzione ? '#B25000' : C.testo)
