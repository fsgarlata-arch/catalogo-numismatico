// Un'app web non può leggere il Calendario di iOS: finché non c'è un
// collegamento vero, la giornata mostra queste riunioni d'esempio, le
// stesse del design. Si possono nascondere con "Usa senza Calendario".

export interface Impegno {
  id: string
  titolo: string
  s: number
  e: number
  colore: number
  calendario: string
  luogo: string
  avviso: string
}

export const IMPEGNI: Impegno[] = [
  { id: 'standup', titolo: 'Stand-up di team', s: 540, e: 570, colore: 0, calendario: 'Lavoro', luogo: 'Sala 2', avviso: '5 minuti prima' },
  { id: 'contratto', titolo: 'Revisione contratto', s: 630, e: 690, colore: 1, calendario: 'Lavoro', luogo: 'Videochiamata', avviso: '10 minuti prima' },
  { id: 'cliente', titolo: 'Call con il cliente', s: 780, e: 840, colore: 2, calendario: 'Lavoro', luogo: 'Videochiamata', avviso: '10 minuti prima' },
  { id: 'briefing', titolo: 'Briefing legale', s: 870, e: 900, colore: 3, calendario: 'Lavoro', luogo: 'Ufficio legale', avviso: '5 minuti prima' },
  { id: 'rischi', titolo: 'Comitato rischi', s: 960, e: 1050, colore: 0, calendario: 'Lavoro', luogo: 'Sala consiglio', avviso: '15 minuti prima' },
]

export const PALETTE = [
  { bg: '#E3EFFF', fg: '#0B4FA3' },
  { bg: '#E2F5E8', fg: '#17623A' },
  { bg: '#FFEFD9', fg: '#8A4B00' },
  { bg: '#EDE5FA', fg: '#553496' },
]
