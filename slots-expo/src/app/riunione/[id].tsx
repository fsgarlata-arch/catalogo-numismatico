import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { Barra, PulsantePrincipale, Scheda, Separatore, t } from '../../components/Comuni'
import { apriRiunione, useCalendario } from '../../dati/calendario'
import { C } from '../../lib/colori'
import { dataEstesa, hm, parole } from '../../lib/tempo'
import { useOra } from '../../lib/useOra'

export default function Riunione() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { impegni } = useCalendario()
  const { minuti } = useOra()
  const insets = useSafeAreaInsets()
  const impegno = impegni.find((d) => d.id === id)

  const indietro = (
    <Pressable onPress={() => router.back()} accessibilityRole="button" style={st.indietro} hitSlop={8}>
      <Svg width={12} height={20} viewBox="0 0 12 20" fill="none" stroke={C.accento} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M10 2L2 10l8 8" />
      </Svg>
      <Text style={{ fontSize: 17, color: C.accento }}>Giornata</Text>
    </Pressable>
  )

  if (!impegno) {
    return (
      <View style={{ flex: 1, paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        {indietro}
        <Text style={[{ fontSize: 17, marginTop: 20 }, t.secondario]}>Questa riunione non è più nel Calendario.</Text>
      </View>
    )
  }

  const { s, e } = impegno
  // Una barra per ogni mezz'ora della riunione, che si riempie col tempo.
  const segmenti: number[] = []
  for (let m = s; m < e; m += 30) segmenti.push(m)
  let stato = 'In corso'
  let resto = 'restano ' + parole(Math.ceil(e - minuti))
  if (minuti < s) {
    stato = 'Inizia tra'
    resto = parole(Math.ceil(s - minuti))
  } else if (minuti >= e) {
    stato = 'Terminata'
    resto = ''
  }
  const dettagli: [string, string][] = [
    ['Calendario', impegno.calendario],
    ['Luogo', impegno.luogo],
    ['Avviso', impegno.avviso],
  ]

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 120, gap: 20 }}>
        {indietro}
        <View style={{ gap: 6 }}>
          <Text style={st.titolo}>{impegno.titolo}</Text>
          <Text style={[{ fontSize: 17 }, t.secondario, t.num]}>
            {dataEstesa(impegno.inizio)} · {hm(s)} – {hm(e)}
          </Text>
        </View>

        <Scheda style={{ padding: 18, gap: 14 }}>
          <View style={st.riga}>
            <Text style={[{ fontSize: 15, fontWeight: '600' }, t.secondario]}>Durata</Text>
            <Text style={{ fontSize: 28, fontWeight: '600', letterSpacing: -0.5, color: C.testo }}>{parole(e - s)}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {segmenti.map((a) => (
              <View key={a} style={{ flex: 1 }}>
                <Barra frazione={(minuti - a) / Math.min(30, e - a)} altezza={12} />
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {[...segmenti, e].map((m) => (
              <Text key={m} style={[{ fontSize: 12 }, t.secondario, t.num]}>{hm(m)}</Text>
            ))}
          </View>
          <Separatore />
          <View style={st.riga}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: C.testo }}>{stato}</Text>
            <Text style={[{ fontSize: 17 }, t.secondario, t.num]}>{resto}</Text>
          </View>
        </Scheda>

        <Scheda>
          {dettagli.map(([etichetta, valore], i) => (
            <View key={etichetta}>
              {i > 0 && <Separatore rientro={18} />}
              <View style={st.dettaglio}>
                <Text style={{ fontSize: 17, color: C.testo }}>{etichetta}</Text>
                <Text style={[{ fontSize: 17, flexShrink: 1, marginLeft: 12 }, t.secondario]} numberOfLines={1}>{valore}</Text>
              </View>
            </View>
          ))}
        </Scheda>
      </ScrollView>

      <View style={[st.fondo, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <PulsantePrincipale etichetta="Apri in Calendario" onPress={() => apriRiunione(impegno)} />
      </View>
    </View>
  )
}

const st = StyleSheet.create({
  indietro: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, alignSelf: 'flex-start' },
  titolo: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.6, color: C.testo },
  riga: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  dettaglio: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14 },
  fondo: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', paddingHorizontal: 20, paddingTop: 12 },
})
