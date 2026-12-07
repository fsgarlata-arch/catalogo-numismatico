import { useEffect, useRef, useState } from 'react'
import { CalendarOff } from 'lucide-react'
import { Navigazione } from './Navigazione'
import { Anello } from './Anello'
import { ApriCalendario } from './ApriCalendario'
import { IMPEGNI, PALETTE } from '../dati/impegni'
import type { OrarioGiorno } from '../dati/orari'
import { ACCENTO, coloreAnello, coloreTestoAnello } from '../lib/colori'
import { dataEstesa, hm, mezzora, mmss, parole } from '../lib/tempo'

const RIGA = 56 // altezza di una mezz'ora nella linea del tempo

interface Props {
  ora: Date
  secondi: number
  orario: OrarioGiorno
  calendario: boolean
  setCalendario: (v: boolean) => void
}

export function Oggi({ ora, secondi, orario, calendario, setCalendario }: Props) {
  const minuti = secondi / 60
  const { s: INIZIO, e: FINE } = orario
  const slot = mezzora(secondi)
  const colAnello = coloreAnello(slot.attenzione, slot.urgente)
  const colTesto = coloreTestoAnello(slot.attenzione, slot.urgente)

  const restaGiorno = Math.max(0, Math.ceil(FINE - minuti))
  const pctGiorno = Math.max(0, Math.min(100, ((minuti - INIZIO) / (FINE - INIZIO)) * 100))
  const meta = INIZIO + Math.round((FINE - INIZIO) / 60) * 30

  const impegni = calendario ? IMPEGNI.filter((d) => d.e > INIZIO && d.s < FINE) : []
  const inCorso = impegni.find((d) => minuti >= d.s && minuti < d.e)
  const prossimo = impegni.find((d) => d.s > minuti)
  const sottotitolo = !calendario
    ? 'Senza Calendario'
    : inCorso
      ? inCorso.titolo
      : prossimo
        ? 'Prossima: ' + prossimo.titolo
        : 'Nessun altro impegno'

  const righe: number[] = []
  for (let m = INIZIO; m < FINE; m += 30) righe.push(m)
  const altezza = righe.length * RIGA
  const topOra = ((minuti - INIZIO) / 30) * RIGA
  const oraVisibile = minuti >= INIZIO && minuti <= FINE

  // All'apertura la linea del tempo scorre fino all'ora corrente.
  const lineaRef = useRef<HTMLDivElement>(null)
  const [scrollIniziale] = useState(() => Math.max(0, topOra - 150))
  useEffect(() => {
    lineaRef.current?.scrollTo({ top: scrollIniziale })
  }, [scrollIniziale])

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="flex flex-none flex-col gap-3.5 px-5 pb-3.5 pt-[max(20px,env(safe-area-inset-top))]">
        <Navigazione attiva="oggi" />
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-[13px] font-semibold uppercase tracking-[0.04em] text-secondario">{dataEstesa(ora)}</div>
          <div className="truncate text-[13px] text-secondario">{sottotitolo}</div>
        </div>
        <div className="text-[64px] font-semibold leading-[64px] tracking-[-0.03em] tabular-nums">{hm(Math.floor(minuti))}</div>

        <section className="flex flex-col gap-3.5 rounded-[22px] bg-white px-[18px] py-4">
          <div className="flex items-center gap-4">
            <Anello dimensione={76} raggio={32} spessore={7} frazione={slot.frazione} colore={colAnello} traccia="#E5E5EA" pulsa={slot.urgente}>
              <span className="text-[17px] font-semibold tabular-nums" style={{ color: colTesto }}>
                <span className={slot.urgente ? 'anim-batti' : undefined}>{mmss(slot.restanti)}</span>
              </span>
            </Anello>
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="text-[17px] font-semibold">Mezz'ora in corso</div>
              <div className="text-sm text-secondario tabular-nums">
                {hm(slot.inizio)} – {hm(slot.inizio + 30)} · mancano {Math.ceil(slot.restanti / 60)} min
              </div>
            </div>
          </div>
          <div className="h-px bg-linea" />
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <div className="text-[15px] font-semibold">Fine giornata</div>
              <div className="text-[15px] tabular-nums">
                <span className="font-semibold">{parole(restaGiorno)}</span>{' '}
                <span className="text-secondario">alle {hm(FINE)}</span>
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded bg-linea">
              <div className="h-2 rounded" style={{ background: ACCENTO, width: pctGiorno + '%' }} />
            </div>
            <div className="flex justify-between text-xs text-secondario tabular-nums">
              <span>{hm(INIZIO)}</span>
              <span>{hm(meta)}</span>
              <span>{hm(FINE)}</span>
            </div>
          </div>
        </section>
      </div>

      <div ref={lineaRef} className="min-h-0 flex-1 overflow-y-auto pb-[110px] pt-1">
        <div className="relative" style={{ height: altezza }}>
          {righe.map((m) => {
            const intera = m % 60 === 0
            const corrente = minuti >= m && minuti < m + 30
            const passata = minuti >= m + 30
            return (
              <div
                key={m}
                className="relative box-border border-t"
                style={{
                  height: RIGA,
                  borderColor: intera ? '#D1D1D6' : '#E5E5EA',
                  background: corrente ? '#FFFFFF' : 'transparent',
                }}
              >
                <div
                  className="absolute left-0 top-[-9px] box-border w-[50px] bg-sfondo pr-1.5 text-right leading-4 tabular-nums"
                  style={{
                    fontSize: intera ? 12 : 11,
                    fontWeight: intera ? 600 : 400,
                    color: passata ? '#8E8E93' : '#6B6B70',
                  }}
                >
                  {hm(m)}
                </div>
              </div>
            )
          })}

          {impegni.map((d) => {
            const p = PALETTE[d.colore]
            const passato = minuti >= d.e
            const vivo = minuti >= d.s && minuti < d.e
            return (
              <a
                key={d.id}
                href={`#/riunione/${d.id}`}
                className="absolute left-[66px] right-4 box-border overflow-hidden rounded-xl px-3 py-2 no-underline"
                style={{
                  top: ((d.s - INIZIO) / 30) * RIGA + 2,
                  height: ((d.e - d.s) / 30) * RIGA - 4,
                  background: p.bg,
                  color: p.fg,
                  opacity: passato ? 0.55 : 1,
                  boxShadow: vivo ? `0 0 0 2px ${p.fg}` : undefined,
                }}
              >
                <div className="truncate text-[15px] font-semibold leading-[19px]">{d.titolo}</div>
                <div className="text-xs leading-4 tabular-nums">
                  {hm(d.s)} – {hm(d.e)} · {parole(d.e - d.s)}
                </div>
                {vivo && <div className="mt-1.5 text-xs font-semibold">In corso · restano {parole(Math.ceil(d.e - minuti))}</div>}
              </a>
            )
          })}

          {oraVisibile && (
            <div className="pointer-events-none absolute inset-x-0 flex h-4 items-center" style={{ top: topOra - 8 }}>
              <div className="box-border flex w-[50px] flex-none justify-end pr-1.5">
                <div className="rounded-lg bg-ora px-[5px] text-[11px] font-semibold leading-4 text-white tabular-nums">{hm(Math.floor(minuti))}</div>
              </div>
              <div className="h-0.5 flex-1 rounded-[1px] bg-ora" />
            </div>
          )}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 box-border flex min-h-24 items-center bg-[rgba(242,242,247,0.88)] px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        {calendario ? (
          <div className="flex flex-1 gap-2.5">
            <ApriCalendario className="flex-1" />
            <button
              type="button"
              onClick={() => setCalendario(false)}
              aria-label="Usa senza Calendario"
              className="flex size-13 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-white text-secondario"
            >
              <CalendarOff size={22} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-3">
            <div className="min-w-0 flex-1 text-[13px] leading-[17px] text-secondario">
              Solo mezz'ore e conti alla rovescia. Le riunioni non vengono lette.
            </div>
            <button
              type="button"
              onClick={() => setCalendario(true)}
              className="h-11 flex-none cursor-pointer rounded-full border-0 bg-white px-4 text-[15px] font-semibold text-link"
            >
              Collega Calendario
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
