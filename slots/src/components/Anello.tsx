interface Props {
  dimensione: number
  raggio: number
  spessore: number
  frazione: number
  colore: string
  traccia: string
  pulsa?: boolean
  children?: React.ReactNode
}

/** Anello di avanzamento con il contenuto al centro. */
export function Anello({ dimensione, raggio, spessore, frazione, colore, traccia, pulsa, children }: Props) {
  const c = dimensione / 2
  const circonferenza = 2 * Math.PI * raggio
  return (
    <div className="relative flex-none" style={{ width: dimensione, height: dimensione }}>
      <svg width={dimensione} height={dimensione} viewBox={`0 0 ${dimensione} ${dimensione}`} aria-hidden="true">
        <circle cx={c} cy={c} r={raggio} fill="none" stroke={traccia} strokeWidth={spessore} />
        <circle
          cx={c}
          cy={c}
          r={raggio}
          fill="none"
          className={pulsa ? 'anim-pulsa' : undefined}
          stroke={colore}
          strokeWidth={spessore}
          strokeLinecap="round"
          strokeDasharray={circonferenza}
          strokeDashoffset={circonferenza * (1 - frazione)}
          transform={`rotate(-90 ${c} ${c})`}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}
