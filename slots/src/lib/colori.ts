export const ACCENTO = '#0A84FF'

/** Colore dell'anello: blu, poi arancio negli ultimi 10 minuti, rosso negli ultimi 5. */
export const coloreAnello = (attenzione: boolean, urgente: boolean) =>
  urgente ? '#FF3B30' : attenzione ? '#FF9F0A' : ACCENTO

/** Versioni più scure per il testo, così restano leggibili sul bianco. */
export const coloreTestoAnello = (attenzione: boolean, urgente: boolean) =>
  urgente ? '#D70015' : attenzione ? '#B25000' : '#1C1C1E'
