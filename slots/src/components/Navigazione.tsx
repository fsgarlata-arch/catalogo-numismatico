export type Sezione = 'oggi' | 'settimana' | 'standby'

const VOCI: { id: Sezione; etichetta: string }[] = [
  { id: 'oggi', etichetta: 'Oggi' },
  { id: 'settimana', etichetta: 'Settimana' },
  { id: 'standby', etichetta: 'StandBy' },
]

/** Controllo segmentato in alto, come nel design. */
export function Navigazione({ attiva }: { attiva: Sezione }) {
  return (
    <nav aria-label="Sezioni" className="flex gap-0.5 self-start rounded-xl bg-[rgba(118,118,128,0.14)] p-0.5">
      {VOCI.map((v) => {
        const corrente = v.id === attiva
        return (
          <a
            key={v.id}
            href={`#/${v.id}`}
            aria-current={corrente ? 'page' : undefined}
            className={
              'flex h-10 items-center rounded-[10px] px-3.5 text-sm no-underline ' +
              (corrente
                ? 'bg-white font-semibold text-testo shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                : 'font-medium text-[#3A3A3C]')
            }
          >
            {v.etichetta}
          </a>
        )
      })}
    </nav>
  )
}
