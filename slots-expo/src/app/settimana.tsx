import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, Line, Path, Pattern, Rect } from 'react-native-svg'
import { Barra, Scheda, t } from '../components/Comuni'
import { Navigazione } from '../components/Navigazione'
import { netti, svolti, useOrari } from '../dati/orari'
import { C } from '../lib/colori'
import { GIORNI_BREVI, giornoEMese, giornoSettimana, hm, parole } from '../lib/tempo'
import { useOra } from '../lib/useOra'

export default function Settimana() {
  const { ora, minuti } = useOra()
  const { orari } = useOrari()
  const insets = useSafeAreaInsets()
  const g = giornoSettimana(ora)
  const weekend = g >= 5

  const nets = orari.map(netti)
  const maxNet = Math.max(...nets, 1)
  // Nel weekend la settimana lavorativa è già tutta trascorsa.
  const svoltoOggi = weekend ? 0 : svolti(orari[g], minuti)
  const restaOggi = weekend ? 0 : Math.max(0, Math.ceil(nets[g] - svoltoOggi))
  const giorniRimasti = weekend ? 0 : 4 - g
  const totale = nets.reduce((a, b) => a + b, 0)
  let trascorso = weekend ? totale : svoltoOggi
  if (!weekend) for (let i = 0; i < g; i++) trascorso += nets[i]
  const nettoRimasto = Math.max(0, Math.ceil(totale - trascorso))
  const pct = totale ? Math.round((trascorso / totale) * 100) : 0

  const date = GIORNI_BREVI.map((_, i) => {
    const d = new Date(ora)
    d.setDate(ora.getDate() - g + i)
    return d
  })
  const fineVen = orari[4].e
  const versoVenerdi = weekend ? 0 : Math.max(0, Math.ceil((4 - g) * 1440 + fineVen - minuti))
  const gg = Math.floor(versoVenerdi / 1440)
  const testoVenerdi = weekend ? 'Weekend' : (gg > 0 ? gg + ' g ' : '') + parole(versoVenerdi % 1440)
  const sottotitolo = weekend
    ? 'Buon weekend: si riparte lunedì'
    : giorniRimasti === 0 ? `Ultimo giorno: restano ${parole(restaOggi)} di lavoro` : `più ${parole(restaOggi)} di lavoro oggi`

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: insets.bottom + 28, gap: 18 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Navigazione attiva="settimana" />
        <Pressable onPress={() => router.push('/orari')} accessibilityRole="button" style={st.orari}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={C.link} strokeWidth={2} strokeLinecap="round">
            <Circle cx="12" cy="12" r="9" />
            <Path d="M12 7v5l3 2" />
          </Svg>
          <Text style={{ color: C.link, fontSize: 15, fontWeight: '600' }}>Orari</Text>
        </Pressable>
      </View>

      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
          <Text style={[st.grande, t.num]}>{giorniRimasti}</Text>
          <Text style={st.etichettaGrande}>{giorniRimasti === 1 ? 'giorno lavorativo' : 'giorni lavorativi'}</Text>
        </View>
        <Text style={[{ fontSize: 17 }, t.secondario, t.num]}>{sottotitolo}</Text>
      </View>

      <Scheda style={{ paddingTop: 18, paddingHorizontal: 16, paddingBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          {date.map((d, i) => {
            const lavoro = i < 5
            const oggi = i === g
            let frazione = 0
            if (lavoro) frazione = weekend || i < g ? 1 : oggi ? (nets[i] ? svoltoOggi / nets[i] : 1) : 0
            const ALTEZZA = 170
            // La parte tratteggiata in alto: le ore in meno rispetto al giorno più lungo.
            const libera = lavoro ? ALTEZZA * (1 - nets[i] / maxNet) : 0
            const piena = (ALTEZZA - libera) * frazione
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6, marginLeft: i === 5 ? 8 : 0 }}>
                <View
                  style={{
                    width: '100%', height: ALTEZZA, borderRadius: 14, borderCurve: 'continuous', overflow: 'hidden',
                    backgroundColor: lavoro ? C.linea : '#DCEBFF', justifyContent: 'space-between',
                    borderWidth: oggi ? 2 : 0, borderColor: C.accento,
                  }}
                >
                  <View>
                    {libera > 0 && (
                      <>
                        <Tratteggio altezza={Math.max(0, libera - 2)} />
                        <View style={{ height: 2, backgroundColor: '#fff' }} />
                      </>
                    )}
                  </View>
                  <View style={{ height: piena, backgroundColor: C.accento }} />
                </View>
                <Text style={{ fontSize: 13, lineHeight: 16, fontWeight: oggi ? '700' : '500', color: oggi ? C.testo : C.secondario }}>{GIORNI_BREVI[i]}</Text>
                <Text style={[{ fontSize: 15, lineHeight: 18, fontWeight: '600', color: lavoro ? C.testo : C.secondario }, t.num]}>{d.getDate()}</Text>
              </View>
            )
          })}
        </View>
      </Scheda>

      <Scheda style={{ padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[{ fontSize: 15, fontWeight: '600' }, t.secondario]}>Ore lavorative rimaste</Text>
          <Text style={[{ fontSize: 13 }, t.secondario]}>su {parole(totale)} settimanali, pausa esclusa</Text>
        </View>
        <Text style={[st.ore, t.num]} numberOfLines={1}>{parole(nettoRimasto)}</Text>
      </Scheda>

      <Scheda style={{ padding: 18, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          <Text style={{ flexShrink: 1, fontSize: 15, fontWeight: '600', color: C.testo }}>Venerdì {giornoEMese(date[4])}, {hm(fineVen)}</Text>
          <Text style={[{ fontSize: 15, fontWeight: '600', color: C.testo }, t.num]}>{testoVenerdi}</Text>
        </View>
        <Barra frazione={pct / 100} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[{ fontSize: 13 }, t.secondario]}>Settimana lavorativa</Text>
          <Text style={[{ fontSize: 13 }, t.secondario, t.num]}>{pct}% trascorso</Text>
        </View>
      </Scheda>
    </ScrollView>
  )
}

/** Righe diagonali grigie, come nel design. */
function Tratteggio({ altezza }: { altezza: number }) {
  return (
    <Svg width="100%" height={altezza}>
      <Defs>
        <Pattern id="tratteggio" width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <Rect width={6} height={6} fill={C.linea} />
          <Line x1={0} y1={0} x2={0} y2={6} stroke="#C7C7CC" strokeWidth={3} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#tratteggio)" />
    </Svg>
  )
}

const st = StyleSheet.create({
  orari: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: '#fff' },
  grande: { fontSize: 176, lineHeight: 176, fontWeight: '700', letterSpacing: -8.8, color: C.accento, marginBottom: -24 },
  etichettaGrande: { fontSize: 24, lineHeight: 28, fontWeight: '600', color: C.testo, maxWidth: 140, marginBottom: 6 },
  ore: { flexShrink: 0, fontSize: 34, lineHeight: 38, fontWeight: '700', letterSpacing: -0.7, color: C.accento },
})
