import { netti, orariPredefiniti, type OrarioGiorno } from '../dati/orari'
import { ACCENTO } from '../lib/colori'
import { GIORNI, hm, parole } from '../lib/tempo'

interface Props {
  orari: OrarioGiorno[]
  salva: (o: OrarioGiorno[]) => void
  onChiudi: () => void
}

function Passo({ etichetta, onClick, children }: { etichetta: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={etichetta}
      className="size-11 cursor-pointer rounded-full border-0 bg-sfondo text-[22px] text-testo"
    >
      {children}
    </button>
  )
}

/** Foglio modale per impostare gli orari di ogni giorno lavorativo. */
export function FoglioOrari({ orari, salva, onChiudi }: Props) {
  const totale = orari.reduce((a, x) => a + netti(x), 0)
  const aggiorna = (i: number, modifica: Partial<OrarioGiorno>) =>
    salva(orari.map((x, j) => (j === i ? { ...x, ...modifica } : x)))

  return (
    <div className="fixed inset-0 z-10 mx-auto flex max-w-[430px] flex-col justify-end bg-black/25" onClick={onChiudi}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titolo-orari"
        onClick={(e) => e.stopPropagation()}
        className="box-border flex h-[calc(100%-64px)] flex-col rounded-t-[14px] bg-sfondo"
      >
        <div className="flex flex-none items-center justify-between py-2 pl-5 pr-2">
          <div id="titolo-orari" className="text-[17px] font-semibold">Orari della settimana</div>
          <button type="button" onClick={onChiudi} className="h-11 cursor-pointer border-0 bg-transparent px-3 text-[17px] font-semibold text-link">
            Fine
          </button>
        </div>
        <div className="mx-4 mb-3 mt-1 flex flex-none items-baseline justify-between rounded-[14px] bg-white px-4 py-3.5">
          <div className="text-[15px] text-secondario">Totale settimanale</div>
          <div className="text-2xl font-bold tabular-nums" style={{ color: ACCENTO }}>{parole(totale)}</div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-8">
          {orari.map((x, i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-[14px] bg-white px-3.5 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-[17px] font-semibold">{GIORNI[i]}</span>
                  <span className="text-[15px] text-secondario tabular-nums">{parole(netti(x))}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={x.pausa}
                  onClick={() => aggiorna(i, { pausa: !x.pausa })}
                  className="flex h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0"
                >
                  <span className="text-[13px] text-secondario">Pausa 13–14</span>
                  <span
                    className="box-border flex h-[31px] w-[51px] rounded-2xl p-0.5 transition-colors"
                    style={{ justifyContent: x.pausa ? 'flex-end' : 'flex-start', background: x.pausa ? '#34C759' : '#E5E5EA' }}
                  >
                    <span className="size-[27px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)]" />
                  </span>
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  <Passo etichetta="Inizio prima" onClick={() => aggiorna(i, { s: Math.max(0, x.s - 30) })}>−</Passo>
                  <span className="w-[60px] text-center text-[17px] font-semibold tabular-nums">{hm(x.s)}</span>
                  <Passo etichetta="Inizio dopo" onClick={() => aggiorna(i, { s: Math.min(x.e - 30, x.s + 30) })}>+</Passo>
                </div>
                <span className="text-[15px] text-secondario">–</span>
                <div className="flex items-center gap-0.5">
                  <Passo etichetta="Fine prima" onClick={() => aggiorna(i, { e: Math.max(x.s + 30, x.e - 30) })}>−</Passo>
                  <span className="w-[60px] text-center text-[17px] font-semibold tabular-nums">{hm(x.e)}</span>
                  <Passo etichetta="Fine dopo" onClick={() => aggiorna(i, { e: Math.min(1440, x.e + 30) })}>+</Passo>
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => salva(orariPredefiniti())}
            className="h-11 cursor-pointer rounded-[14px] border-0 bg-white text-[15px] font-semibold text-[#D70015]"
          >
            Ripristina 08:00 – 19:00
          </button>
        </div>
      </div>
    </div>
  )
}
