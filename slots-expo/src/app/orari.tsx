import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native'
import { router } from 'expo-router'
import { t } from '../components/Comuni'
import { netti, orariPredefiniti, useOrari, type OrarioGiorno } from '../dati/orari'
import { C } from '../lib/colori'
import { GIORNI, hm, parole } from '../lib/tempo'

/** Foglio per impostare gli orari di ogni giorno lavorativo. */
export default function Orari() {
  const { orari, salva } = useOrari()
  const totale = orari.reduce((a, x) => a + netti(x), 0)
  const aggiorna = (i: number, modifica: Partial<OrarioGiorno>) => salva(orari.map((x, j) => (j === i ? { ...x, ...modifica } : x)))

  return (
    <View style={{ flex: 1, backgroundColor: C.sfondo }}>
      <View style={st.testa}>
        <Text style={{ fontSize: 17, fontWeight: '600', color: C.testo }}>Orari della settimana</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ height: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
          <Text style={{ color: C.link, fontSize: 17, fontWeight: '600' }}>Fine</Text>
        </Pressable>
      </View>
      <View style={st.totale}>
        <Text style={[{ fontSize: 15 }, t.secondario]}>Totale settimanale</Text>
        <Text style={[{ fontSize: 24, fontWeight: '700', color: C.accento }, t.num]}>{parole(totale)}</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 10 }}>
        {orari.map((x, i) => (
          <View key={i} style={st.giorno}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <Text style={{ fontSize: 17, fontWeight: '600', color: C.testo }}>{GIORNI[i]}</Text>
                <Text style={[{ fontSize: 15 }, t.secondario, t.num]}>{parole(netti(x))}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[{ fontSize: 13 }, t.secondario]}>Pausa 13–14</Text>
                <Switch value={x.pausa} onValueChange={(v) => aggiorna(i, { pausa: v })} trackColor={{ true: '#34C759' }} accessibilityLabel={`Pausa 13–14 il ${GIORNI[i]}`} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Passi valore={x.s} etichetta="Inizio" meno={() => aggiorna(i, { s: Math.max(0, x.s - 30) })} piu={() => aggiorna(i, { s: Math.min(x.e - 30, x.s + 30) })} />
              <Text style={[{ fontSize: 15 }, t.secondario]}>–</Text>
              <Passi valore={x.e} etichetta="Fine" meno={() => aggiorna(i, { e: Math.max(x.s + 30, x.e - 30) })} piu={() => aggiorna(i, { e: Math.min(1440, x.e + 30) })} />
            </View>
          </View>
        ))}
        <Pressable onPress={() => salva(orariPredefiniti())} accessibilityRole="button" style={st.ripristina}>
          <Text style={{ color: '#D70015', fontSize: 15, fontWeight: '600' }}>Ripristina 08:00 – 19:00</Text>
        </Pressable>
      </ScrollView>
    </View>
  )
}

function Passi({ valore, etichetta, meno, piu }: { valore: number; etichetta: string; meno: () => void; piu: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Pressable onPress={meno} accessibilityRole="button" accessibilityLabel={`${etichetta} prima`} style={st.passo}>
        <Text style={st.segno}>−</Text>
      </Pressable>
      <Text style={[{ width: 60, textAlign: 'center', fontSize: 17, fontWeight: '600', color: C.testo }, t.num]}>{hm(valore)}</Text>
      <Pressable onPress={piu} accessibilityRole="button" accessibilityLabel={`${etichetta} dopo`} style={st.passo}>
        <Text style={st.segno}>+</Text>
      </Pressable>
    </View>
  )
}

const st = StyleSheet.create({
  testa: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 20, paddingRight: 8, paddingTop: 12, paddingBottom: 4 },
  totale: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between',
    marginHorizontal: 16, marginTop: 4, marginBottom: 12, paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: '#fff', borderRadius: 14,
  },
  giorno: { backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  passo: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.sfondo, alignItems: 'center', justifyContent: 'center' },
  segno: { fontSize: 22, color: C.testo },
  ripristina: { height: 44, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
})
