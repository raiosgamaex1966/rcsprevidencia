import React, { useState } from 'react'
import { Scale, Lock, Mail, ArrowRight, Sparkles, Building2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export function LoginView() {
  const { loginDemo, switchToCleanOffice, switchToDemoMode, notify } = useApp()
  const [email, setEmail] = useState('contato@mendescavalcanti.adv.br')
  const [password, setPassword] = useState('••••••••')
  const [loading, setLoading] = useState(false)
  const [isRegister, setIsRegister] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = isRegister
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password })
        if (error) {
          notify(error.message, 'error')
          return
        }
        loginDemo(email)
        notify(isRegister ? 'Conta criada! Verifique seu e-mail.' : 'Login realizado com sucesso!')
      } else {
        loginDemo(email)
        notify('Acesso liberado! (Modo local ativo — conecte o Supabase quando desejar)')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-app)]">
      <div className="w-full max-w-md card-surface p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#1d5be6] text-white flex items-center justify-center shadow-sm">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">RCS Previ</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              CRM Previdenciário · INSS + WhatsApp IA + PIX Real
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            {isRegister ? 'Criar conta do escritório' : 'Acessar painel previdenciário'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {isSupabaseConfigured
              ? 'Conectado ao seu projeto Supabase.'
              : 'Ambiente pronto para uso local ou com Supabase.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              E-mail do Escritório
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm input-surface"
                placeholder="contato@escritorio.adv.br"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm input-surface"
                placeholder="Sua senha"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? 'Entrando...' : isRegister ? 'Criar Escritório' : 'Entrar no CRM'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-[var(--border-color)] space-y-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] text-center">
            Acesso rápido
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={switchToDemoMode}
              className="py-2 px-3 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#1d5be6]" />
              Modo Demonstração
            </button>
            <button
              type="button"
              onClick={switchToCleanOffice}
              className="py-2 px-3 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              Escritório Limpo
            </button>
          </div>
          <button
            type="button"
            onClick={() => setIsRegister((v) => !v)}
            className="w-full text-center text-xs text-[#1d5be6] hover:underline pt-1 cursor-pointer"
          >
            {isRegister ? 'Já tenho conta · Fazer login' : 'Não tem conta? Criar novo escritório'}
          </button>
        </div>
      </div>
    </div>
  )
}
