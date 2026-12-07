import { ChevronLeft } from 'lucide-react'
import { ApriCalendario } from './ApriCalendario'
import type { Impegno } from '../dati/impegni'
import { ACCENTO } from '../lib/colori'
import { dataEstesa, hm, parole } from '../lib/tempo'

interface Props {
  ora: Date
  minuti: number
  impegno: Impegno
}

export function Riunione({ ora, minuti, impegno }: Props) {
  const { s: S, e: E } = impegno

  // Una barra per ogni mezz'ora della riunione, che si riempie col tempo.
  const segmenti: number[] = []
  for (let m = S; m < E; m += 30) segmenti.push(m)
  const pct = (a: number) => Math.max(0, Math.min(100, ((minuti - a) / Math.min(30, E - a)) * 100))

  let stato = 'In corso'
  let resto = 'restano ' + parole(Math.ceil(E - minuti))
  if (minuti < S) {
    stato = 'Inizia tra'
    resto = parole(Math.ceil(S - minuti))
  } else if (minuti >= E) {
    stato = 'Terminata'
    resto = ''
  }

  const dettagli = [
    ['Calendario', impegno.calendario],
    ['Luogo', impegno.luogo],
    ['Avviso', impegno.avviso],
  ]

  return (
    <div className="relative flex h-full flex-col gap-5 overflow-hidden px-5 pt-[max(24px,env(safe-area-inset-top))]">
      <a href="#/oggi" className="-ml-2 flex h-11 items-center gap-1 self-start px-2 text-[17px] no-underline" style={{ color: ACCENTO }}>
        <ChevronLeft size={26} strokeWidth={2.5} aria-hidden="true" className="-ml-1.5" />
        Giornata
      </a>

      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[32px] font-bold leading-9 tracking-[-0.02em]">{impegno.titolo}</h1>
        <div className="text-[17px] text-secondario tabular-nums">
          {dataEstesa(ora)} · {hm(S)} – {hm(E)}
        </div>
      </div>

      <section className="flex flex-col gap-3.5 rounded-[22px] bg-white p-[18px]">
        <div className="flex items-baseline justify-between">
          <div className="text-[15px] font-semibold text-secondario">Durata</div>
          <div className="text-[28px] font-semibold tracking-[-0.02em]">{parole(E - S)}</div>
        </div>
        <div className="flex gap-1.5">
          {segmenti.map((m) => (
            <div key={m} className="h-3 flex-1 overflow-hidden rounded-md bg-linea">
              <div className="h-3" style={{ background: ACCENTO, width: pct(m) + '%' }} />
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-secondario tabular-nums">
          {[...segmenti, E].map((m) => (
            <span key={m}>{hm(m)}</span>
          ))}
        </div>
        <div className="h-px bg-linea" />
        <div className="flex items-center justify-between">
          <div className="text-[17px] font-semibold">{stato}</div>
          <div className="text-[17px] text-secondario tabular-nums">{resto}</div>
        </div>
      </section>

      <section className="flex flex-col rounded-[22px] bg-white">
        {dettagli.map(([etichetta, valore], i) => (
          <div key={etichetta}>
            {i > 0 && <div className="ml-[18px] h-px bg-linea" />}
            <div className="flex items-center justify-between px-[18px] py-3.5 text-[17px]">
              <span>{etichetta}</span>
              <span className="text-secondario">{valore}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="absolute inset-x-0 bottom-0 box-border px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-3">
        <ApriCalendario />
      </div>
    </div>
  )
}
