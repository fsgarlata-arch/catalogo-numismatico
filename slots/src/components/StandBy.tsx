import { X } from 'lucide-react'
import { Anello } from './Anello'
import { IMPEGNI } from '../dati/impegni'
import type { OrarioGiorno } from '../dati/orari'
import { ACCENTO } from '../lib/colori'
import { GIORNI, MESI, giornoSettimana, hm, mezzora, mmss, parole } from '../lib/tempo'

const COLORI_GIORNO = ['#0A84FF', '#64D2FF', '#30D158', '#FFD60A', '#FF9F0A', '#BF5AF2', '#FF375F']

interface Props {
  ora: Date
  secondi: number
  orario: OrarioGiorno
  calendario: boolean
  notte: boolean
  setNotte: (v: boolean) => void
}

/** Vista da comodino: sfondo nero, orologio grande, anello della mezz'ora. */
export function StandBy({ ora, secondi, orario, calendario, notte, setNotte }: Props) {
  const minuti = secondi / 60
  const g = giornoSettimana(ora)
  const weekend = g >= 5

  const accento = notte ? '#FF453A' : ACCENTO
  const testo = notte ? '#FF453A' : '#FFFFFF'
  const tenue = notte ? '#D9453B' : '#8E8E93'

  const slot = mezzora(secondi)
  const colSlot = slot.urgente ? '#FF453A' : slot.attenzione ? (notte ? '#FF8A80' : '#FFD60A') : accento

  let titolo = 'Nessun altro impegno'
  let sotto = ''
  const impegni = calendario ? IMPEGNI : []
  const inCorso = impegni.find((d) => minuti >= d.s && minuti < d.e)
  const prossimo = impegni.find((d) => d.s > minuti)
  if (weekend) {
    titolo = 'Buon weekend'
    sotto = 'Si riparte lunedì alle ' + hm(orario.s)
  } else if (inCorso) {
    titolo = inCorso.titolo
    sotto = `${hm(inCorso.s)} – ${hm(inCorso.e)} · restano ${parole(Math.ceil(inCorso.e - minuti))}`
  } else if (prossimo) {
    titolo = prossimo.titolo
    sotto = `Alle ${hm(prossimo.s)} · tra ${parole(Math.ceil(prossimo.s - minuti))}`
  } else if (!calendario) {
    titolo = 'Senza Calendario'
  }

  const restaGiorno = Math.max(0, Math.ceil(orario.e - minuti))
  const pctGiorno = Math.max(0, Math.min(100, ((minuti - orario.s) / (orario.e - orario.s)) * 100))

  return (
    <div
      className="relative box-border flex h-full flex-col gap-10 overflow-hidden bg-black px-10 py-8 landscape:flex-row"
      style={{ color: testo }}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-6">
        <div className="text-[15px] font-semibold uppercase tracking-[0.06em]" style={{ color: tenue }}>
          <span style={{ color: notte ? '#FF453A' : COLORI_GIORNO[g] }}>{GIORNI[g]}</span> {ora.getDate()} {MESI[ora.getMonth()]}
        </div>
        <div className="-ml-1.5 text-[clamp(96px,18vw,152px)] font-extralight leading-[0.92] tracking-[-0.04em] tabular-nums">
          {hm(Math.floor(minuti))}
        </div>
        <div className="flex flex-col gap-1">
          <div className="truncate text-2xl font-semibold">{titolo}</div>
          <div className="min-h-[1lh] text-[17px] tabular-nums" style={{ color: tenue }}>{sotto}</div>
        </div>
      </div>

      {weekend ? (
        <Luna notte={notte} />
      ) : (
        <div className="flex w-full flex-none flex-col items-stretch justify-between gap-6 landscape:w-60 landscape:pt-10">
          <div className="flex flex-col items-center gap-2.5">
            <Anello dimensione={200} raggio={88} spessore={14} frazione={slot.frazione} colore={colSlot} traccia="#2C2C2E" pulsa={slot.urgente}>
              <div className="text-[46px] font-semibold leading-[48px] tabular-nums" style={{ color: slot.attenzione ? colSlot : testo }}>
                <span className={slot.urgente ? 'anim-batti' : undefined}>{mmss(slot.restanti)}</span>
              </div>
              <div className="text-[13px] tabular-nums" style={{ color: tenue }}>
                {hm(slot.inizio)} – {hm(slot.inizio + 30)}
              </div>
            </Anello>
            <div className="text-sm" style={{ color: tenue }}>alla fine della mezz'ora</div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between text-[15px] tabular-nums">
              <span style={{ color: tenue }}>Fine giornata</span>
              <span className="font-semibold">{parole(restaGiorno)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded bg-[#2C2C2E]">
              <div className="h-2 rounded" style={{ background: accento, width: pctGiorno + '%' }} />
            </div>
          </div>
        </div>
      )}

      <div className="absolute right-2.5 top-2.5 flex gap-2">
        <button
          type="button"
          onClick={() => setNotte(!notte)}
          aria-pressed={notte}
          className="h-11 cursor-pointer rounded-full border-0 bg-white/8 px-4 text-sm font-semibold"
          style={{ color: tenue }}
        >
          Notte
        </button>
        <a
          href="#/oggi"
          aria-label="Esci da StandBy e torna a Oggi"
          className="flex size-11 items-center justify-center rounded-full bg-white/8"
          style={{ color: tenue }}
        >
          <X size={16} strokeWidth={2.5} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

/** Nel weekend: una luna che dondola tra le stelle, con delle Z che salgono. */
function Luna({ notte }: { notte: boolean }) {
  const luna = notte ? '#FF453A' : '#FFE7A3'
  const stella = notte ? '#B3261E' : '#FFFFFF'
  const zeta = notte ? '#D9453B' : '#9FB8FF'
  const stelle = [
    { x: 28, y: 40, r: 3, ritardo: 0 },
    { x: 214, y: 22, r: 2.5, ritardo: 1 },
    { x: 232, y: 150, r: 3, ritardo: 2 },
    { x: 12, y: 200, r: 2, ritardo: 1.5 },
    { x: 150, y: 280, r: 2.5, ritardo: 0.5 },
  ]
  return (
    <div className="relative mx-auto h-[326px] w-[260px] flex-none" role="img" aria-label="Una luna che dondola tra le stelle: è tempo di riposo">
      {stelle.map((s, i) => (
        <svg key={i} className="anim-brilla absolute" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" style={{ left: s.x, top: s.y, animationDelay: s.ritardo + 's' }}>
          <circle cx="5" cy="5" r={s.r} fill={stella} />
        </svg>
      ))}
      <div className="anim-fluttua absolute left-[60px] top-[90px] size-[140px]">
        <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r="60" fill={luna} />
          <circle cx="98" cy="52" r="54" fill="#000000" />
        </svg>
      </div>
      {[0, 1.5, 3].map((r) => (
        <div key={r} className="anim-zeta absolute left-[170px] top-[110px] text-[30px] font-bold" style={{ color: zeta, animationDelay: r + 's' }} aria-hidden="true">
          z
        </div>
      ))}
    </div>
  )
}
