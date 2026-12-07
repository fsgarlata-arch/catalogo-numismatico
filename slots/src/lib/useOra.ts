import { useEffect, useState } from 'react'

/** L'ora corrente, aggiornata ogni secondo. */
export function useOra() {
  const [ora, setOra] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setOra(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const secondi = ora.getHours() * 3600 + ora.getMinutes() * 60 + ora.getSeconds()
  return { ora, secondi, minuti: secondi / 60 }
}
