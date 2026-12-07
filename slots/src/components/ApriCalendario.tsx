import { Calendar } from 'lucide-react'
import { ACCENTO } from '../lib/colori'

/** Pulsante principale: apre l'app Calendario (funziona su iPhone e iPad). */
export function ApriCalendario({ className = '' }: { className?: string }) {
  return (
    <a
      href="calshow://"
      style={{ background: ACCENTO }}
      className={`flex h-13 items-center justify-center gap-2 rounded-full text-[17px] font-semibold text-white no-underline ${className}`}
    >
      <Calendar size={20} strokeWidth={2} aria-hidden="true" />
      Apri in Calendario
    </a>
  )
}
