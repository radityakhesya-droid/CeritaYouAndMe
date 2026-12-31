import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'

type Preferences = { reduceMotion: boolean; systemReduced: boolean; setReduceMotion: (value: boolean) => void }
const PreferencesContext = createContext<Preferences>({ reduceMotion: false, systemReduced: false, setReduceMotion: () => {} })

export function MotionPreferencesProvider({ children }: { children: ReactNode }) {
  const systemReduced = Boolean(useReducedMotion())
  const [reduceMotion, setReduceMotion] = useState(() => {
    try { return localStorage.getItem('cerita-reduce-motion') === 'true' } catch { return false }
  })
  const effective = systemReduced || reduceMotion
  useEffect(() => {
    try { localStorage.setItem('cerita-reduce-motion', String(reduceMotion)) } catch { /* Browser storage may be unavailable. */ }
    document.documentElement.dataset.motion = effective ? 'reduced' : 'full'
    return () => { delete document.documentElement.dataset.motion }
  }, [reduceMotion, effective])
  return <PreferencesContext.Provider value={{ reduceMotion, systemReduced, setReduceMotion }}>
    <MotionConfig reducedMotion={effective ? 'always' : 'user'}>{children}</MotionConfig>
  </PreferencesContext.Provider>
}
export const useMotionPreferences = () => useContext(PreferencesContext)
export function useAppReducedMotion() {
  const { reduceMotion, systemReduced } = useMotionPreferences()
  return reduceMotion || systemReduced
}
