import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { AppState, ThemeMode, GsapIntensity } from '../types'
import { DEMO_STATE, EMPTY_STATE } from '../data/demoData'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const STORAGE_KEY = 'rcs_previ_crm_state_v1'

interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info'
  text: string
}

interface AppContextValue {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  toasts: ToastMessage[]
  notify: (text: string, type?: 'success' | 'error' | 'info') => void
  toggleTheme: () => void
  setTheme: (theme: ThemeMode) => void
  setGsapIntensity: (intensity: GsapIntensity) => void
  switchToCleanOffice: () => void
  switchToDemoMode: () => void
  logout: () => void
  loginDemo: (email?: string, name?: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved) as AppState
      }
    } catch {
      // ignore parse errors
    }
    return DEMO_STATE
  })

  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    if (state.office.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [state.office.theme])

  // Sincronização opcional de sessão quando Supabase estiver configurado
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setState((prev) => ({ ...prev, isAuthenticated: true }))
      }
    })
  }, [])

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, type, text }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }, [])

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, office: { ...prev.office, theme } }))
  }, [])

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      office: { ...prev.office, theme: prev.office.theme === 'light' ? 'dark' : 'light' },
    }))
  }, [])

  const setGsapIntensity = useCallback((gsapIntensity: GsapIntensity) => {
    setState((prev) => ({ ...prev, office: { ...prev.office, gsapIntensity } }))
  }, [])

  const switchToCleanOffice = useCallback(() => {
    setState({ ...EMPTY_STATE, isAuthenticated: true, office: { ...EMPTY_STATE.office, theme: state.office.theme } })
    notify('Escritório limpo criado! Ambiente zerado pronto para seus dados reais.', 'info')
  }, [notify, state.office.theme])

  const switchToDemoMode = useCallback(() => {
    setState({ ...DEMO_STATE, isAuthenticated: true, office: { ...DEMO_STATE.office, theme: state.office.theme } })
    notify('Modo Demonstração ativado com dados previdenciários de exemplo.', 'info')
  }, [notify, state.office.theme])

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    setState((prev) => ({ ...prev, isAuthenticated: false }))
  }, [])

  const loginDemo = useCallback((email?: string, name?: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      office: {
        ...prev.office,
        email: email || prev.office.email,
        userName: name || prev.office.userName,
      },
    }))
  }, [])

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        toasts,
        notify,
        toggleTheme,
        setTheme,
        setGsapIntensity,
        switchToCleanOffice,
        switchToDemoMode,
        logout,
        loginDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
