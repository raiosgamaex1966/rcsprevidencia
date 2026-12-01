import { Search, Moon, Sun, Settings, HelpCircle, Bell, Plus, LogOut, Menu, Scale } from 'lucide-react'
import type { NavSection } from '../../types'
import { useApp } from '../../context/AppContext'

interface TopbarProps {
  activeSection: NavSection
  onNavigate: (section: NavSection) => void
  onOpenSearch: () => void
  onQuickNew: () => void
  onOpenMobileMenu: () => void
}

const TOP_TABS: { id: NavSection; label: string; badgeKey?: 'req' }[] = [
  { id: 'visao-geral', label: 'Visão Geral' },
  { id: 'segurados', label: 'Segurados' },
  { id: 'cnis', label: 'CNIS & Cálculos' },
  { id: 'requerimentos', label: 'Requerimentos', badgeKey: 'req' },
  { id: 'whatsapp', label: 'WhatsApp IA' },
  { id: 'honorarios', label: 'Honorários & PIX' },
]

export function Topbar({ activeSection, onNavigate, onOpenSearch, onQuickNew, onOpenMobileMenu }: TopbarProps) {
  const { state, toggleTheme, logout } = useApp()
  const pendingReqCount = state.requirements.filter((r) => r.stage !== 'concedido').length

  return (
    <header className="sticky top-0 z-20 px-4 sm:px-6 py-3 bg-[var(--bg-app)]/85 backdrop-blur-md flex items-center justify-between gap-2 sm:gap-4">
      {/* Mobile Menu + Brand */}
      <div className="flex lg:hidden items-center gap-2.5">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Abrir menu"
          className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1.5">
          <div className="w-7 h-7 rounded-lg bg-[#1d5be6] text-white flex items-center justify-center">
            <Scale className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">RCS Previ</span>
        </div>
      </div>
      {/* Center/Left Pill Nav */}
      <div className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] shadow-xs">
        {TOP_TABS.map((tab) => {
          const isActive = activeSection === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium flex items-center gap-1.5 transition cursor-pointer ${
                isActive
                  ? 'bg-[#1d5be6] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badgeKey === 'req' && pendingReqCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {pendingReqCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={onOpenSearch}
          title="Busca Global (Ctrl+K)"
          className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>

        <button
          onClick={toggleTheme}
          title="Alternar tema Claro/Escuro"
          className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
        >
          {state.office.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={() => onNavigate('configuracoes')}
          title="Configurações"
          className="hidden sm:flex w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>

        <button
          onClick={() => onNavigate('guia')}
          title="Guia de Uso"
          className="hidden sm:flex w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          onClick={() => onNavigate('requerimentos')}
          title="Notificações"
          className="relative w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1d5be6] text-white text-[9px] font-bold flex items-center justify-center">
            {Math.min(9, state.expertises.length)}
          </span>
        </button>

        <button
          onClick={onQuickNew}
          className="px-3.5 py-2 rounded-full bg-[#1d5be6] hover:bg-[#1749bd] text-white text-[12px] font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Novo</span>
        </button>

        <button
          onClick={logout}
          title="Sair / Tela de Login"
          className="w-9 h-9 rounded-full bg-[#eef4ff] text-[#1d5be6] border border-blue-200 font-bold text-xs flex items-center justify-center hover:bg-blue-100 transition cursor-pointer"
        >
          {state.office.userInitials}
        </button>
        <button
          onClick={logout}
          title="Sair"
          className="hidden xl:flex w-8 h-8 rounded-full text-[var(--text-secondary)] hover:text-rose-500 items-center justify-center cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  )
}
