import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** Rispetta l'impostazione "Riduci movimento" di iOS. */
export function useRiduciMovimento() {
  const [riduci, setRiduci] = useState(false)
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setRiduci).catch(() => {})
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setRiduci)
    return () => sub.remove()
  }, [])
  return riduci
}
