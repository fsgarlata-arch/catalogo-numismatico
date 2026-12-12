import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { C } from '../lib/colori'

export type Sezione = 'oggi' | 'settimana'

/** Controllo segmentato in alto, come nel design. StandBy si apre a tutto schermo. */
export function Navigazione({ attiva }: { attiva: Sezione }) {
  const voci = [
    { id: 'oggi', etichetta: 'Oggi', vai: () => attiva !== 'oggi' && router.replace('/') },
    { id: 'settimana', etichetta: 'Settimana', vai: () => attiva !== 'settimana' && router.replace('/settimana') },
    { id: 'standby', etichetta: 'StandBy', vai: () => router.push('/standby') },
  ]
  return (
    <View style={s.gruppo} accessibilityRole="tablist">
      {voci.map((v) => {
        const corrente = v.id === attiva
        return (
          <Pressable
            key={v.id}
            onPress={v.vai}
            accessibilityRole="tab"
            accessibilityState={{ selected: corrente }}
            style={[s.voce, corrente && s.voceAttiva]}
          >
            <Text style={[s.testo, corrente && s.testoAttivo]}>{v.etichetta}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const s = StyleSheet.create({
  gruppo: {
    flexDirection: 'row',
    gap: 2,
    padding: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(118,118,128,0.14)',
    alignSelf: 'flex-start',
  },
  voce: { height: 40, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center' },
  voceAttiva: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 1.5,
    shadowOffset: { width: 0, height: 1 },
  },
  testo: { fontSize: 14, fontWeight: '500', color: '#3A3A3C' },
  testoAttivo: { fontWeight: '600', color: C.testo },
})
