import { useEffect, useRef, type ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { useRiduciMovimento } from '../lib/useRiduciMovimento'

interface Props {
  dimensione: number
  spessore: number
  frazione: number
  colore: string
  traccia: string
  pulsa?: boolean
  children?: ReactNode
}

/** Anello di avanzamento con il contenuto al centro; lampeggia negli ultimi 5 minuti. */
export function Anello({ dimensione, spessore, frazione, colore, traccia, pulsa, children }: Props) {
  const r = (dimensione - spessore) / 2
  const c = dimensione / 2
  const circonferenza = 2 * Math.PI * r
  const opacita = useLampeggio(!!pulsa, 0.25)

  return (
    <View style={{ width: dimensione, height: dimensione }}>
      <Svg width={dimensione} height={dimensione}>
        <Circle cx={c} cy={c} r={r} fill="none" stroke={traccia} strokeWidth={spessore} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacita }]}>
        <Svg width={dimensione} height={dimensione}>
          <Circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={colore}
            strokeWidth={spessore}
            strokeLinecap="round"
            strokeDasharray={`${circonferenza} ${circonferenza}`}
            strokeDashoffset={circonferenza * (1 - Math.max(0, Math.min(1, frazione)))}
            transform={`rotate(-90 ${c} ${c})`}
          />
        </Svg>
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  )
}

/** Valore animato che oscilla tra 1 e `minimo` ogni secondo, se attivo. */
export function useLampeggio(attivo: boolean, minimo: number) {
  const riduci = useRiduciMovimento()
  const valore = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (!attivo || riduci) {
      valore.setValue(1)
      return
    }
    const ciclo = Animated.loop(
      Animated.sequence([
        Animated.timing(valore, { toValue: minimo, duration: 500, useNativeDriver: true }),
        Animated.timing(valore, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    )
    ciclo.start()
    return () => ciclo.stop()
  }, [attivo, riduci, minimo, valore])
  return valore
}

/** Il numero del conto alla rovescia "batte" negli ultimi 5 minuti. */
export function Battito({ attivo, children }: { attivo: boolean; children: ReactNode }) {
  const riduci = useRiduciMovimento()
  const scala = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (!attivo || riduci) {
      scala.setValue(1)
      return
    }
    const ciclo = Animated.loop(
      Animated.sequence([
        Animated.timing(scala, { toValue: 1.1, duration: 500, useNativeDriver: true }),
        Animated.timing(scala, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    )
    ciclo.start()
    return () => ciclo.stop()
  }, [attivo, riduci, scala])
  return <Animated.View style={{ transform: [{ scale: scala }] }}>{children}</Animated.View>
}
