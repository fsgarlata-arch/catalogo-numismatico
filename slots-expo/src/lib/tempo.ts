// Funzioni di formattazione condivise da tutte le viste. I tempi sono
// espressi in minuti dalla mezzanotte, come nel design.

export const pad = (n: number) => (n < 10 ? '0' : '') + n

/** 630 → "10:30" */
export const hm = (m: number) => pad(Math.floor(m / 60)) + ':' + pad(Math.floor(m % 60))

/** 90 → "1 h 30 min", 20 → "20 min" */
export function parole(m: number) {
  const h = Math.floor(m / 60)
  const r = Math.round(m % 60)
  if (h === 0) return r + ' min'
  return r === 0 ? h + ' h' : h + ' h ' + r + ' min'
}

/** Secondi → "mm:ss" */
export const mmss = (s: number) => pad(Math.floor(s / 60)) + ':' + pad(Math.floor(s % 60))

export const sovrapposizione = (a1: number, a2: number, b1: number, b2: number) =>
  Math.max(0, Math.min(a2, b2) - Math.max(a1, b1))

export const GIORNI = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica']
export const GIORNI_BREVI = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
export const MESI = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
]

/** Lunedì = 0 … Domenica = 6 */
export const giornoSettimana = (d: Date) => (d.getDay() + 6) % 7

export const dataEstesa = (d: Date) => `${GIORNI[giornoSettimana(d)]} ${d.getDate()} ${MESI[d.getMonth()]}`

export type Mezzora = ReturnType<typeof mezzora>

/** Stato della mezz'ora in corso, usato dall'anello in Oggi e in StandBy. */
export function mezzora(secondi: number) {
  const minuti = secondi / 60
  const inizio = Math.floor(minuti / 30) * 30
  const restanti = Math.max(0, (inizio + 30) * 60 - secondi)
  return {
    inizio,
    restanti,
    frazione: restanti / 1800,
    attenzione: restanti <= 600,
    urgente: restanti < 300,
  }
}

export const secondiDaMezzanotte = (d: Date) => d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()

export const giornoEMese = (d: Date) => `${d.getDate()} ${MESI[d.getMonth()]}`
