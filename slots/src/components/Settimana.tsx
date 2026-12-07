import { useState } from 'react'
import { Clock } from 'lucide-react'
import { Navigazione } from './Navigazione'
import { FoglioOrari } from './FoglioOrari'
import { netti, svolti, type OrarioGiorno } from '../dati/orari'
import { ACCENTO } from '../lib/colori'
import { GIORNI_BREVI, MESI, giornoSettimana, hm, parole } from '../lib/tempo'

interface Props {
  ora: Date
  minuti: number
  orari: OrarioGiorno[]
  salva: (o: OrarioGiorno[]) => void
}

export function Settimana({ ora, minuti, orari, salva }: Props) {
  const [mostraOrari, setMostraOrari] = useState(false)
  const g = giornoSettimana(ora)
  const weekend = g >= 5

  const nets = orari.map(netti)
  const maxNet = Math.max(...nets, 1)
  // Nel weekend la settimana lavorativa è già tutta trascorsa.
  const svoltoOggi = weekend ? 0 : svolti(orari[g], minuti)
  const restaOggi = weekend ? 0 : Math.max(0, Math.ceil(nets[g] - svoltoOggi))
  const giorniRimasti = weekend ? 0 : 4 - g

  const totale = nets.reduce((a, b) => a + b, 0)
  let trascorso = weekend ? totale : svoltoOggi
  if (!weekend) for (let i = 0; i < g; i++) trascorso += nets[i]
  const nettoRimasto = Math.max(0, Math.ceil(totale - trascorso))
  const pctSettimana = totale ? Math.round((trascorso / totale) * 100) : 0

  // Date dei sette giorni di questa settimana, a partire da lunedì.
  const lunedi = new Date(ora)
  lunedi.setDate(ora.getDate() - g)
  const date = GIORNI_BREVI.map((_, i) => {
    const d = new Date(lunedi)
    d.setDate(lunedi.getDate() + i)
    return d
  })
  const venerdi = date[4]
  const fineVen = orari[4].e
  const versoVenerdi = weekend ? 0 : Math.max(0, Math.ceil((4 - g) * 1440 + fineVen - minuti))
  const gg = Math.floor(versoVenerdi / 1440)
  const testoVenerdi = weekend ? 'Weekend' : (gg > 0 ? gg + ' g ' : '') + parole(versoVenerdi % 1440)

  const sottotitolo = weekend
    ? 'Buon weekend: si riparte lunedì'
    : giorniRimasti === 0
      ? 'Ultimo giorno: restano ' + parole(restaOggi) + ' di lavoro'
      : 'più ' + parole(restaOggi) + ' di lavoro oggi'

  return (
    <div className="relative flex h-full flex-col gap-[18px] overflow-y-auto px-5 pb-7 pt-[max(20px,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between gap-2">
        <Navigazione attiva="settimana" />
        <button
          type="button"
          onClick={() => setMostraOrari(true)}
          className="flex h-11 flex-none cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white px-3.5 text-[15px] font-semibold text-link"
        >
          <Clock size={18} aria-hidden="true" />
          Orari
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline gap-3">
          <div className="text-[176px] font-bold leading-[150px] tracking-[-0.05em] tabular-nums" style={{ color: ACCENTO }}>
            {giorniRimasti}
          </div>
          <div className="max-w-[120px] text-2xl font-semibold leading-7 tracking-[-0.01em]">
            {giorniRimasti === 1 ? 'giorno lavorativo' : 'giorni lavorativi'}
          </div>
        </div>
        <div className="text-[17px] text-secondario tabular-nums">{sottotitolo}</div>
      </div>

      <section className="flex flex-col gap-3 rounded-[22px] bg-white px-4 pb-3.5 pt-[18px]">
        <div className="flex items-end gap-2">
          {date.map((d, i) => {
            const lavoro = i < 5
            const oggi = i === g
            let frazione = 0
            if (lavoro) frazione = weekend || i < g ? 1 : oggi ? (nets[i] ? svoltoOggi / nets[i] : 1) : 0
            const libero = lavoro ? (1 - nets[i] / maxNet) * 100 : 0
            return (
              <div key={i} className={'flex min-w-0 flex-1 flex-col items-center gap-1.5 ' + (i === 5 ? 'ml-2' : '')}>
                <div
                  className="flex h-[170px] w-full flex-col justify-end overflow-hidden rounded-[14px]"
                  style={{
                    background: lavoro ? '#E5E5EA' : '#DCEBFF',
                    boxShadow: oggi ? `0 0 0 2px ${ACCENTO}` : undefined,
                  }}
                >
                  <div
                    className="box-border w-full flex-none"
                    style={{
                      height: libero + '%',
                      background: 'repeating-linear-gradient(135deg,#E5E5EA 0 4px,#C7C7CC 4px 6px)',
                      borderBottom: libero > 0 ? '2px solid #FFFFFF' : undefined,
                    }}
                  />
                  <div className="flex min-h-0 flex-1 flex-col justify-end">
                    <div className="w-full flex-none" style={{ background: ACCENTO, height: frazione * 100 + '%' }} />
                  </div>
                </div>
                <div className="text-[13px] leading-4" style={{ fontWeight: oggi ? 700 : 500, color: oggi ? '#1C1C1E' : '#6B6B70' }}>
                  {GIORNI_BREVI[i]}
                </div>
                <div className="text-[15px] font-semibold leading-[18px] tabular-nums" style={{ color: lavoro ? '#1C1C1E' : '#6B6B70' }}>
                  {d.getDate()}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="flex items-center justify-between gap-3 rounded-[22px] bg-white p-[18px]">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="text-[15px] font-semibold text-secondario">Ore lavorative rimaste</div>
          <div className="text-[13px] text-secondario">su {parole(totale)} settimanali, pausa esclusa</div>
        </div>
        <div className="whitespace-nowrap text-[34px] font-bold leading-[38px] tracking-[-0.02em] tabular-nums" style={{ color: ACCENTO }}>
          {parole(nettoRimasto)}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-[22px] bg-white p-[18px]">
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-[15px] font-semibold">
            Venerdì {venerdi.getDate()} {MESI[venerdi.getMonth()]}, {hm(fineVen)}
          </div>
          <div className="whitespace-nowrap text-[15px] font-semibold tabular-nums">{testoVenerdi}</div>
        </div>
        <div className="h-2 overflow-hidden rounded bg-linea">
          <div className="h-2 rounded" style={{ background: ACCENTO, width: pctSettimana + '%' }} />
        </div>
        <div className="flex justify-between text-[13px] text-secondario tabular-nums">
          <span>Settimana lavorativa</span>
          <span>{pctSettimana}% trascorso</span>
        </div>
      </section>

      {mostraOrari && <FoglioOrari orari={orari} salva={salva} onChiudi={() => setMostraOrari(false)} />}
    </div>
  )
}
