import { useEffect, useState } from 'react'
import { secondiDaMezzanotte } from './tempo'

/** L'ora corrente, aggiornata ogni secondo. */
export function useOra() {
  const [ora, setOra] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setOra(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const secondi = secondiDaMezzanotte(ora)
  return { ora, secondi, minuti: secondi / 60 }
}
