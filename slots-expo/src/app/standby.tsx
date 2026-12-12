import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useKeepAwake } from 'expo-keep-awake'
import * as ScreenOrientation from 'expo-screen-orientation'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Svg, { Circle, Path } from 'react-native-svg'
import { Anello, Battito } from '../components/Anello'
import { Barra, t } from '../components/Comuni'
import { useCalendario } from '../dati/calendario'
import { orarioDi, useOrari } from '../dati/orari'
import { C } from '../lib/colori'
import { GIORNI, giornoEMese, giornoSettimana, hm, mezzora, mmss, parole } from '../lib/tempo'
import { useOra } from '../lib/useOra'
import { useRiduciMovimento } from '../lib/useRiduciMovimento'

const COLORI_GIORNO = ['#0A84FF', '#64D2FF', '#30D158', '#FFD60A', '#FF9F0A', '#BF5AF2', '#FF375F']

/** Vista da comodino: sfondo nero, orologio grande, anello della mezz'ora. */
export default function StandBy() {
  useKeepAwake() // lo schermo resta acceso finché StandBy è aperto
  const { ora, secondi, minuti } = useOra()
  const { orari } = useOrari()
  const cal = useCalendario()
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const orizzontale = width > height
  const [notte, setNotte] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem('slots-notte').then((v) => setNotte(v === 'true')).catch(() => {})
    // Qui si può girare il telefono; uscendo si torna in verticale.
    ScreenOrientation.unlockAsync().catch(() => {})
    return () => {
      if (!(Platform.OS === 'ios' && Platform.isPad)) ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {})
    }
  }, [])

  const cambiaNotte = () => {
    setNotte(!notte)
    AsyncStorage.setItem('slots-notte', String(!notte)).catch(() => {})
  }

  const g = giornoSettimana(ora)
  const weekend = g >= 5
  const orario = orarioDi(orari, g)
  const accento = notte ? '#FF453A' : C.accento
  const testo = notte ? '#FF453A' : '#FFFFFF'
  const tenue = notte ? '#D9453B' : C.terziario
  const slot = mezzora(secondi)
  const colSlot = slot.urgente ? '#FF453A' : slot.attenzione ? (notte ? '#FF8A80' : '#FFD60A') : accento

  const impegni = cal.mostra ? cal.impegni : []
  const inCorso = impegni.find((d) => minuti >= d.s && minuti < d.e)
  const prossimo = impegni.find((d) => d.s > minuti)
  let titolo = cal.mostra ? 'Nessun altro impegno' : 'Senza Calendario'
  let sotto = ''
  if (weekend) {
    titolo = 'Buon weekend'
    sotto = 'Si riparte lunedì alle ' + hm(orari[0].s)
  } else if (inCorso) {
    titolo = inCorso.titolo
    sotto = `${hm(inCorso.s)} – ${hm(inCorso.e)} · restano ${parole(Math.ceil(inCorso.e - minuti))}`
  } else if (prossimo) {
    titolo = prossimo.titolo
    sotto = `Alle ${hm(prossimo.s)} · tra ${parole(Math.ceil(prossimo.s - minuti))}`
  }

  return (
    <View
      style={[
        st.fondo,
        {
          flexDirection: orizzontale ? 'row' : 'column',
          paddingTop: Math.max(insets.top, 32),
          paddingBottom: Math.max(insets.bottom, 32),
          paddingLeft: Math.max(insets.left, 40),
          paddingRight: Math.max(insets.right, 40),
        },
      ]}
    >
      <StatusBar hidden />
      <View style={{ flex: 1, justifyContent: 'space-between', gap: 12 }}>
        <Text style={[st.data, { color: tenue }]}>
          <Text style={{ color: notte ? '#FF453A' : COLORI_GIORNO[g] }}>{GIORNI[g].toUpperCase()}</Text> {giornoEMese(ora).toUpperCase()}
        </Text>
        <Text style={[st.orologio, t.num, { color: testo }]} numberOfLines={1} adjustsFontSizeToFit>
          {hm(Math.floor(minuti))}
        </Text>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 24, fontWeight: '600', color: testo }} numberOfLines={1}>{titolo}</Text>
          <Text style={[{ fontSize: 17, color: tenue, minHeight: 22 }, t.num]}>{sotto}</Text>
        </View>
      </View>

      {weekend ? (
        <Luna notte={notte} />
      ) : (
        <View style={{ width: orizzontale ? 240 : '100%', marginLeft: orizzontale ? 40 : 0, marginTop: orizzontale ? 40 : 32, justifyContent: 'space-between', gap: 24 }}>
          <View style={{ alignItems: 'center', gap: 10 }}>
            <Anello dimensione={200} spessore={14} frazione={slot.frazione} colore={colSlot} traccia="#2C2C2E" pulsa={slot.urgente}>
              <Battito attivo={slot.urgente}>
                <Text style={[{ fontSize: 46, fontWeight: '600', color: slot.attenzione ? colSlot : testo }, t.num]}>{mmss(slot.restanti)}</Text>
              </Battito>
              <Text style={[{ fontSize: 13, color: tenue }, t.num]}>{hm(slot.inizio)} – {hm(slot.inizio + 30)}</Text>
            </Anello>
            <Text style={{ fontSize: 14, color: tenue }}>alla fine della mezz'ora</Text>
          </View>
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 15, color: tenue }}>Fine giornata</Text>
              <Text style={[{ fontSize: 15, fontWeight: '600', color: testo }, t.num]}>{parole(Math.max(0, Math.ceil(orario.e - minuti)))}</Text>
            </View>
            <Barra frazione={(minuti - orario.s) / (orario.e - orario.s)} colore={accento} traccia="#2C2C2E" />
          </View>
        </View>
      )}

      <View style={[st.comandi, { top: Math.max(insets.top, 10), right: Math.max(insets.right, 10) }]}>
        <Pressable onPress={cambiaNotte} accessibilityRole="button" accessibilityState={{ selected: notte }} style={st.notte}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: tenue }}>Notte</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Esci da StandBy" style={st.chiudi}>
          <Svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke={tenue} strokeWidth={2} strokeLinecap="round">
            <Path d="M3 3l10 10M13 3L3 13" />
          </Svg>
        </Pressable>
      </View>
    </View>
  )
}

/** Nel weekend: una luna che dondola tra le stelle, con delle Z che salgono. */
function Luna({ notte }: { notte: boolean }) {
  const riduci = useRiduciMovimento()
  const tempo = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (riduci) return
    const ciclo = Animated.loop(Animated.timing(tempo, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true }))
    ciclo.start()
    return () => ciclo.stop()
  }, [riduci, tempo])

  // Un unico tempo che va da 0 a 1 in 9 secondi guida tutto: la luna dondola
  // ogni 6 s (1,5 volte per ciclo), le stelle brillano ogni 3 s, le z salgono ogni 4,5 s.
  const fluttua = tempo.interpolate({ inputRange: [0, 0.333, 0.667, 1], outputRange: [0, -10, 0, -10] })
  const ruota = tempo.interpolate({ inputRange: [0, 0.333, 0.667, 1], outputRange: ['-4deg', '4deg', '-4deg', '4deg'] })
  const stelle = [
    { x: 28, y: 40, r: 3 },
    { x: 214, y: 22, r: 2.5 },
    { x: 232, y: 150, r: 3 },
    { x: 12, y: 200, r: 2 },
    { x: 150, y: 280, r: 2.5 },
  ]
  const passi = [0, 1, 2, 3, 4, 5, 6].map((k) => k / 6)

  return (
    <View style={{ width: 260, height: 326, alignSelf: 'center' }} accessible accessibilityLabel="Una luna che dondola tra le stelle: è tempo di riposo">
      {stelle.map((s, i) => {
        // Le stelle pari e dispari brillano a turno.
        const opacita = tempo.interpolate({
          inputRange: passi,
          outputRange: passi.map((_, k) => ((k + i) % 2 === 0 ? 0.15 : 1)),
        })
        return (
          <Animated.View key={i} style={{ position: 'absolute', left: s.x, top: s.y, opacity: opacita }}>
            <Svg width={10} height={10}>
              <Circle cx={5} cy={5} r={s.r} fill={notte ? '#B3261E' : '#FFFFFF'} />
            </Svg>
          </Animated.View>
        )
      })}
      <Animated.View style={{ position: 'absolute', left: 60, top: 90, transform: [{ translateY: fluttua }, { rotate: ruota }] }}>
        <Svg width={140} height={140}>
          <Circle cx={70} cy={70} r={60} fill={notte ? '#FF453A' : '#FFE7A3'} />
          <Circle cx={98} cy={52} r={54} fill="#000000" />
        </Svg>
      </Animated.View>
      {[0, 1 / 3, 2 / 3].map((fase) => (
        <Zeta key={fase} tempo={tempo} fase={fase} colore={notte ? '#D9453B' : '#9FB8FF'} />
      ))}
    </View>
  )
}

/** Una "z" che sale e svanisce, sfasata delle altre. */
function Zeta({ tempo, fase, colore }: { tempo: Animated.Value; fase: number; colore: string }) {
  // Due salite per ciclo di 9 s (una ogni 4,5 s), sfasate di un terzo.
  const p = Animated.modulo(Animated.add(Animated.multiply(tempo, 2), fase * 2), 1)
  return (
    <Animated.Text
      accessibilityElementsHidden
      style={{
        position: 'absolute', left: 170, top: 110, fontSize: 30, fontWeight: '700', color: colore,
        opacity: p.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
        transform: [
          { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, 26] }) },
          { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) },
          { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.3] }) },
        ],
      }}
    >
      z
    </Animated.Text>
  )
}

const st = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#000' },
  data: { fontSize: 15, fontWeight: '600', letterSpacing: 0.9 },
  orologio: { fontSize: 152, fontWeight: '200', letterSpacing: -6, marginLeft: -6 },
  comandi: { position: 'absolute', flexDirection: 'row', gap: 8 },
  notte: { height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center' },
  chiudi: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
})
