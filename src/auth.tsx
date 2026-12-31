import { createContext, useContext, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './data'

type AuthContextValue = {
  session: Session | null
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => ReturnType<NonNullable<typeof supabase>['auth']['signInWithPassword']>
  signUp: (email: string, password: string, fullName: string) => ReturnType<NonNullable<typeof supabase>['auth']['signUp']>
  resetPassword: (email: string) => ReturnType<NonNullable<typeof supabase>['auth']['resetPasswordForEmail']>
  updatePassword: (password: string) => ReturnType<NonNullable<typeof supabase>['auth']['updateUser']>
  signOut: () => ReturnType<NonNullable<typeof supabase>['auth']['signOut']>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setLoading(false)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    loading,
    signIn: (email, password) => supabase!.auth.signInWithPassword({ email, password }),
    signUp: (email, password, fullName) => supabase!.auth.signUp({ email, password, options: { data: { full_name: fullName } } }),
    resetPassword: (email) => supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/settings` }),
    updatePassword: (password) => supabase!.auth.updateUser({ password }),
    signOut: () => supabase!.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
