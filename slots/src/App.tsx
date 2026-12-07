import { useEffect, useState } from 'react'
import { Oggi } from './components/Oggi'
import { Riunione } from './components/Riunione'
import { Settimana } from './components/Settimana'
import { StandBy } from './components/StandBy'
import { IMPEGNI } from './dati/impegni'
import { orarioDi, useOrari } from './dati/orari'
import { giornoSettimana } from './lib/tempo'
import { useOra } from './lib/useOra'

// Navigazione via hash (#/oggi, #/settimana, #/standby, #/riunione/<id>):
// nessuna dipendenza in più e funziona anche aprendo l'app dalla Home.
function useRotta() {
  const leggi = () => window.location.hash.replace(/^#\/?/, '') || 'oggi'
  const [rotta, setRotta] = useState(leggi)
  useEffect(() => {
    const aggiorna = () => setRotta(leggi())
    window.addEventListener('hashchange', aggiorna)
    return () => window.removeEventListener('hashchange', aggiorna)
  }, [])
  return rotta
}

function usePreferenza(chiave: string, iniziale: boolean) {
  const [valore, setValore] = useState(() => {
    const salvato = localStorage.getItem(chiave)
    return salvato === null ? iniziale : salvato === 'true'
  })
  const imposta = (v: boolean) => {
    setValore(v)
    localStorage.setItem(chiave, String(v))
  }
  return [valore, imposta] as const
}

export default function App() {
  const rotta = useRotta()
  const { ora, secondi, minuti } = useOra()
  const { orari, salva } = useOrari()
  const [calendario, setCalendario] = usePreferenza('slots-calendario', true)
  const [notte, setNotte] = usePreferenza('slots-notte', false)
  const orario = orarioDi(orari, giornoSettimana(ora))

  if (rotta === 'standby') {
    return <StandBy ora={ora} secondi={secondi} orario={orario} calendario={calendario} notte={notte} setNotte={setNotte} />
  }

  let vista
  const riunione = rotta.startsWith('riunione/') ? IMPEGNI.find((d) => d.id === rotta.slice(9)) : undefined
  if (riunione) {
    vista = <Riunione ora={ora} minuti={minuti} impegno={riunione} />
  } else if (rotta === 'settimana') {
    vista = <Settimana ora={ora} minuti={minuti} orari={orari} salva={salva} />
  } else {
    vista = <Oggi ora={ora} secondi={secondi} orario={orario} calendario={calendario} setCalendario={setCalendario} />
  }

  // Su schermi grandi la colonna resta larga come un iPhone, centrata.
  return <div className="mx-auto h-dvh max-w-[430px] bg-sfondo font-sans text-testo">{vista}</div>
}
