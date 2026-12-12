import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Anello, Battito } from '../components/Anello'
import { Barra, IconaCalendario, PulsantePrincipale, Scheda, Separatore, t } from '../components/Comuni'
import { Navigazione } from '../components/Navigazione'
import { apriCalendario, useCalendario, type Impegno } from '../dati/calendario'
import { orarioDi, useOrari } from '../dati/orari'
import { C, PALETTE, coloreAnello, coloreTestoAnello } from '../lib/colori'
import { dataEstesa, giornoSettimana, hm, mezzora, mmss, parole } from '../lib/tempo'
import { useOra } from '../lib/useOra'

const RIGA = 56 // altezza di una mezz'ora nella linea del tempo

export default function Oggi() {
  const { ora, secondi, minuti } = useOra()
  const { orari } = useOrari()
  const cal = useCalendario()
  const insets = useSafeAreaInsets()
  const orario = orarioDi(orari, giornoSettimana(ora))
  const { s: INIZIO, e: FINE } = orario
  const slot = mezzora(secondi)

  const impegni = cal.mostra ? cal.impegni.filter((d) => d.e > INIZIO && d.s < FINE) : []
  const inCorso = impegni.find((d) => minuti >= d.s && minuti < d.e)
  const prossimo = impegni.find((d) => d.s > minuti)
  const sottotitolo = !cal.mostra
    ? 'Senza Calendario'
    : inCorso ? inCorso.titolo : prossimo ? 'Prossima: ' + prossimo.titolo : 'Nessun altro impegno'

  const restaGiorno = Math.max(0, Math.ceil(FINE - minuti))
  const meta = INIZIO + Math.round((FINE - INIZIO) / 60) * 30

  const righe: number[] = []
  for (let m = INIZIO; m < FINE; m += 30) righe.push(m)
  const topOra = ((minuti - INIZIO) / 30) * RIGA

  // All'apertura la linea del tempo scorre fino all'ora corrente.
  const scorri = useRef<ScrollViewInstance>(null)
  const [scrollIniziale] = useState(() => Math.max(0, topOra - 150))
  useEffect(() => {
    const id = setTimeout(() => scorri.current?.scrollTo({ y: scrollIniziale, animated: false }), 50)
    return () => clearTimeout(id)
  }, [scrollIniziale])

  return (
    <View style={{ flex: 1, backgroundColor: C.sfondo }}>
      <View style={[st.testa, { paddingTop: insets.top + 8 }]}>
        <Navigazione attiva="oggi" />
        <View style={st.rigaData}>
          <Text style={st.data}>{dataEstesa(ora).toUpperCase()}</Text>
          <Text style={st.sotto} numberOfLines={1}>{sottotitolo}</Text>
        </View>
        <Text style={[st.orologio, t.num]}>{hm(Math.floor(minuti))}</Text>

        <Scheda style={{ paddingHorizontal: 18, paddingVertical: 16, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Anello dimensione={76} spessore={7} frazione={slot.frazione} colore={coloreAnello(slot)} traccia={C.linea} pulsa={slot.urgente}>
              <Battito attivo={slot.urgente}>
                <Text style={[{ fontSize: 17, fontWeight: '600', color: coloreTestoAnello(slot) }, t.num]}>{mmss(slot.restanti)}</Text>
              </Battito>
            </Anello>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 17, fontWeight: '600', color: C.testo }}>Mezz'ora in corso</Text>
              <Text style={[{ fontSize: 14 }, t.secondario, t.num]}>
                {hm(slot.inizio)} – {hm(slot.inizio + 30)} · mancano {Math.ceil(slot.restanti / 60)} min
              </Text>
            </View>
          </View>
          <Separatore />
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: C.testo }}>Fine giornata</Text>
              <Text style={[{ fontSize: 15, color: C.testo }, t.num]}>
                <Text style={{ fontWeight: '600' }}>{parole(restaGiorno)}</Text>
                <Text style={t.secondario}> alle {hm(FINE)}</Text>
              </Text>
            </View>
            <Barra frazione={(minuti - INIZIO) / (FINE - INIZIO)} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {[INIZIO, meta, FINE].map((m) => (
                <Text key={m} style={[{ fontSize: 12 }, t.secondario, t.num]}>{hm(m)}</Text>
              ))}
            </View>
          </View>
        </Scheda>
      </View>

      <ScrollView ref={scorri} contentContainerStyle={{ paddingTop: 12, paddingBottom: 120 + insets.bottom }}>
        <View style={{ height: righe.length * RIGA }}>
          {righe.map((m) => (
            <RigaMezzora key={m} m={m} minuti={minuti} />
          ))}
          {impegni.map((d) => (
            <Blocco key={d.id} d={d} minuti={minuti} inizioGiorno={INIZIO} fineGiorno={FINE} />
          ))}
          {minuti >= INIZIO && minuti <= FINE && (
            <View pointerEvents="none" style={[st.lineaOra, { top: topOra - 8 }]}>
              <View style={{ width: 50, alignItems: 'flex-end', paddingRight: 6 }}>
                <Text style={[st.etichettaOra, t.num]}>{hm(Math.floor(minuti))}</Text>
              </View>
              <View style={{ flex: 1, height: 2, backgroundColor: C.ora, borderRadius: 1 }} />
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[st.barra, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        {cal.mostra ? (
          <>
            <PulsantePrincipale etichetta="Apri in Calendario" onPress={() => apriCalendario(ora)} />
            <Pressable onPress={cal.scollega} accessibilityRole="button" accessibilityLabel="Usa senza Calendario" style={st.tondo}>
              <IconaCalendario colore={C.secondario} dimensione={22} barrata />
            </Pressable>
          </>
        ) : (
          <>
            <Text style={[{ flex: 1, fontSize: 13, lineHeight: 17 }, t.secondario]}>
              {cal.attivo && cal.stato === 'negato'
                ? "Slots non può leggere il Calendario. Consenti l'accesso in Impostazioni."
                : "Solo mezz'ore e conti alla rovescia. Le riunioni non vengono lette."}
            </Text>
            <Pressable onPress={cal.collega} accessibilityRole="button" style={st.collega}>
              <Text style={{ color: C.link, fontSize: 15, fontWeight: '600' }}>Collega Calendario</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  )
}

function RigaMezzora({ m, minuti }: { m: number; minuti: number }) {
  const intera = m % 60 === 0
  const corrente = minuti >= m && minuti < m + 30
  const passata = minuti >= m + 30
  return (
    <View style={{ height: RIGA, borderTopWidth: 1, borderTopColor: intera ? C.lineaForte : C.linea, backgroundColor: corrente ? '#fff' : 'transparent' }}>
      <Text
        style={[
          st.etichettaRiga,
          t.num,
          { fontSize: intera ? 12 : 11, fontWeight: intera ? '600' : '400', color: passata ? C.terziario : C.secondario },
        ]}
      >
        {hm(m)}
      </Text>
    </View>
  )
}

function Blocco({ d, minuti, inizioGiorno, fineGiorno }: { d: Impegno; minuti: number; inizioGiorno: number; fineGiorno: number }) {
  const p = PALETTE[d.colore]
  const vivo = minuti >= d.s && minuti < d.e
  const da = Math.max(d.s, inizioGiorno)
  const a = Math.min(d.e, fineGiorno)
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/riunione/[id]', params: { id: d.id } })}
      accessibilityRole="button"
      style={[
        st.blocco,
        {
          top: ((da - inizioGiorno) / 30) * RIGA + 2,
          height: Math.max(24, ((a - da) / 30) * RIGA - 4),
          backgroundColor: p.bg,
          opacity: minuti >= d.e ? 0.55 : 1,
          borderWidth: vivo ? 2 : 0,
          borderColor: p.fg,
        },
      ]}
    >
      <Text style={{ fontSize: 15, fontWeight: '600', lineHeight: 19, color: p.fg }} numberOfLines={1}>{d.titolo}</Text>
      <Text style={[{ fontSize: 12, lineHeight: 16, color: p.fg }, t.num]}>
        {hm(d.s)} – {hm(d.e)} · {parole(d.e - d.s)}
      </Text>
      {vivo && (
        <Text style={{ marginTop: 6, fontSize: 12, fontWeight: '600', color: p.fg }}>In corso · restano {parole(Math.ceil(d.e - minuti))}</Text>
      )}
    </Pressable>
  )
}

const st = StyleSheet.create({
  testa: { paddingHorizontal: 20, paddingBottom: 14, gap: 14 },
  rigaData: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  data: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5, color: C.secondario },
  sotto: { flexShrink: 1, fontSize: 13, color: C.secondario },
  orologio: { fontSize: 64, lineHeight: 70, fontWeight: '600', letterSpacing: -1.9, color: C.testo },
  etichettaRiga: { position: 'absolute', left: 0, top: -9, width: 50, textAlign: 'right', paddingRight: 6, lineHeight: 16, backgroundColor: C.sfondo },
  blocco: { position: 'absolute', left: 66, right: 16, borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 12, paddingVertical: 8, overflow: 'hidden' },
  lineaOra: { position: 'absolute', left: 0, right: 0, height: 16, flexDirection: 'row', alignItems: 'center' },
  etichettaOra: { backgroundColor: C.ora, color: '#fff', fontSize: 11, fontWeight: '600', lineHeight: 16, paddingHorizontal: 5, borderRadius: 8, overflow: 'hidden' },
  barra: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingTop: 12,
    backgroundColor: 'rgba(242,242,247,0.94)',
  },
  tondo: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  collega: { height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: '#fff', justifyContent: 'center' },
})
