import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { C } from '../lib/colori'

/** Riquadro bianco arrotondato usato in tutte le schermate. */
export function Scheda({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.scheda, style]}>{children}</View>
}

/** Barra di avanzamento sottile. */
export function Barra({ frazione, colore = C.accento, traccia = C.linea, altezza = 8 }: {
  frazione: number; colore?: string; traccia?: string; altezza?: number
}) {
  const pct = Math.max(0, Math.min(1, frazione)) * 100
  return (
    <View style={{ height: altezza, borderRadius: altezza / 2, backgroundColor: traccia, overflow: 'hidden' }}>
      <View style={{ height: altezza, borderRadius: altezza / 2, backgroundColor: colore, width: `${pct}%` }} />
    </View>
  )
}

export function Separatore({ rientro = 0 }: { rientro?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth * 2, backgroundColor: C.linea, marginLeft: rientro }} />
}

/** Icona del calendario, disegnata come nel design. */
export function IconaCalendario({ colore, dimensione = 20, barrata = false }: { colore: string; dimensione?: number; barrata?: boolean }) {
  return (
    <Svg width={dimensione} height={dimensione} viewBox="0 0 24 24" fill="none" stroke={colore} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Rect x="3.5" y="5" width="17" height="15" rx="3" />
      <Path d={barrata ? 'M3.5 10h17M8 3v4M16 3v4M3 3l18 18' : 'M3.5 10h17M8 3v4M16 3v4'} />
    </Svg>
  )
}

/** Pulsante principale blu. */
export function PulsantePrincipale({ etichetta, onPress, style }: { etichetta: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.principale, pressed && { opacity: 0.8 }, style]}>
      <IconaCalendario colore="#fff" />
      <Text style={s.principaleTesto}>{etichetta}</Text>
    </Pressable>
  )
}

export const s = StyleSheet.create({
  scheda: { backgroundColor: '#fff', borderRadius: 22, borderCurve: 'continuous' },
  principale: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.accento,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  principaleTesto: { color: '#fff', fontSize: 17, fontWeight: '600' },
})

/** Stili di testo ricorrenti. */
export const t = StyleSheet.create({
  num: { fontVariant: ['tabular-nums'] },
  secondario: { color: C.secondario },
})
