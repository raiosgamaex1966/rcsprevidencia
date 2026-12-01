import { useState } from 'react'
import {
  LayoutGrid,
  Users,
  Calculator,
  FolderKanban,
  MessageSquareMore,
  CreditCard,
  BarChart3,
  Settings,
  BookOpen,
  Scale,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import type { NavSection, RequerimentosTab, WhatsappTab } from '../../types'
import { useApp } from '../../context/AppContext'

interface SidebarProps {
  activeSection: NavSection
  reqTab: RequerimentosTab
  waTab: WhatsappTab
  onNavigate: (section: NavSection) => void
  onSelectReqTab: (tab: RequerimentosTab) => void
  onSelectWaTab: (tab: WhatsappTab) => void
}

export function Sidebar({
  activeSection,
  reqTab,
  waTab,
  onNavigate,
  onSelectReqTab,
  onSelectWaTab,
}: SidebarProps) {
  const { state, switchToCleanOffice, switchToDemoMode } = useApp()
  const [collapsed, setCollapsed] = useState(false)
  const [reqOpen, setReqOpen] = useState(true)
  const [waOpen, setWaOpen] = useState(true)

  const pendingReqCount = state.requirements.filter((r) => r.stage !== 'concedido').length

  const itemClass = (isActive: boolean) =>
    `w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
      isActive
        ? 'bg-[#1d5be6] text-white shadow-sm'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
    }`

  const subItemClass = (isActive: boolean) =>
    `w-full text-left pl-9 pr-3 py-1.5 rounded-lg text-[12px] transition cursor-pointer ${
      isActive
        ? 'bg-[#1d5be6]/10 text-[#1d5be6] font-semibold'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
    }`

  return (
    <aside
      className={`${
        collapsed ? 'w-[74px]' : 'w-[248px]'
      } shrink-0 h-screen sticky top-0 bg-[var(--bg-card)] border-r border-[var(--border-color)] flex flex-col justify-between transition-all duration-200 select-none z-30`}
    >
      <div className="p-3.5 space-y-4 overflow-y-auto">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1d5be6] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Scale className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[14px] font-bold leading-tight truncate">RCS Previ</p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  {state.office.name}
                </p>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          <button
            onClick={() => onNavigate('visao-geral')}
            className={itemClass(activeSection === 'visao-geral')}
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Visão Geral</span>}
            </span>
          </button>

          <button
            onClick={() => onNavigate('segurados')}
            className={itemClass(activeSection === 'segurados')}
          >
            <span className="flex items-center gap-2.5">
              <Users className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Segurados</span>}
            </span>
          </button>

          <button
            onClick={() => onNavigate('cnis')}
            className={itemClass(activeSection === 'cnis')}
          >
            <span className="flex items-center gap-2.5">
              <Calculator className="w-4 h-4 shrink-0" />
              {!collapsed && <span>CNIS & Cálculos</span>}
            </span>
          </button>

          {/* Requerimentos Group */}
          <div className="space-y-0.5">
            <button
              onClick={() => {
                onNavigate('requerimentos')
                if (!collapsed) setReqOpen((o) => !o)
              }}
              className={itemClass(activeSection === 'requerimentos')}
            >
              <span className="flex items-center gap-2.5">
                <FolderKanban className="w-4 h-4 shrink-0" />
                {!collapsed && <span>Requerimentos</span>}
                {!collapsed && pendingReqCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                      activeSection === 'requerimentos'
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {pendingReqCount}
                  </span>
                )}
              </span>
              {!collapsed &&
                (reqOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)}
            </button>
            {!collapsed && reqOpen && (
              <div className="space-y-0.5 pt-0.5">
                <button
                  onClick={() => {
                    onNavigate('requerimentos')
                    onSelectReqTab('kanban')
                  }}
                  className={subItemClass(activeSection === 'requerimentos' && reqTab === 'kanban')}
                >
                  Kanban INSS
                </button>
                <button
                  onClick={() => {
                    onNavigate('requerimentos')
                    onSelectReqTab('pericias')
                  }}
                  className={subItemClass(activeSection === 'requerimentos' && reqTab === 'pericias')}
                >
                  Perícias & Prazos
                </button>
                <button
                  onClick={() => {
                    onNavigate('requerimentos')
                    onSelectReqTab('documentos')
                  }}
                  className={subItemClass(activeSection === 'requerimentos' && reqTab === 'documentos')}
                >
                  Documentos & Mídias
                </button>
              </div>
            )}
          </div>

          {/* WhatsApp IA Group */}
          <div className="space-y-0.5">
            <button
              onClick={() => {
                onNavigate('whatsapp')
                if (!collapsed) setWaOpen((o) => !o)
              }}
              className={itemClass(activeSection === 'whatsapp')}
            >
              <span className="flex items-center gap-2.5">
                <MessageSquareMore className="w-4 h-4 shrink-0" />
                {!collapsed && <span>WhatsApp IA</span>}
              </span>
              {!collapsed &&
                (waOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)}
            </button>
            {!collapsed && waOpen && (
              <div className="space-y-0.5 pt-0.5">
                <button
                  onClick={() => {
                    onNavigate('whatsapp')
                    onSelectWaTab('fluxo')
                  }}
                  className={subItemClass(activeSection === 'whatsapp' && waTab === 'fluxo')}
                >
                  Fluxo 5 Nós IA
                </button>
                <button
                  onClick={() => {
                    onNavigate('whatsapp')
                    onSelectWaTab('agente')
                  }}
                  className={subItemClass(activeSection === 'whatsapp' && waTab === 'agente')}
                >
                  Agente OpenAI & Base
                </button>
                <button
                  onClick={() => {
                    onNavigate('whatsapp')
                    onSelectWaTab('disparos')
                  }}
                  className={subItemClass(activeSection === 'whatsapp' && waTab === 'disparos')}
                >
                  Disparos & Anti-Ban
                </button>
                <button
                  onClick={() => {
                    onNavigate('whatsapp')
                    onSelectWaTab('historico')
                  }}
                  className={subItemClass(activeSection === 'whatsapp' && waTab === 'historico')}
                >
                  Eventos & Histórico
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('honorarios')}
            className={itemClass(activeSection === 'honorarios')}
          >
            <span className="flex items-center gap-2.5">
              <CreditCard className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Honorários & PIX</span>}
            </span>
          </button>

          <button
            onClick={() => onNavigate('relatorios')}
            className={itemClass(activeSection === 'relatorios')}
          >
            <span className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Relatórios</span>}
            </span>
          </button>

          <button
            onClick={() => onNavigate('configuracoes')}
            className={itemClass(activeSection === 'configuracoes')}
          >
            <span className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Configurações</span>}
            </span>
          </button>
        </nav>
      </div>

      {/* Footer */}
      <div className="p-3.5 border-t border-[var(--border-color)] space-y-2.5">
        <button
          onClick={() => onNavigate('guia')}
          className={itemClass(activeSection === 'guia')}
        >
          <span className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Guia de Uso</span>}
          </span>
        </button>

        {!collapsed && (
          <div className="p-3 rounded-xl bg-[#eef4ff] dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/40">
            <p className="text-[11px] font-semibold text-[#1d5be6] dark:text-blue-400">
              {state.demoMode ? 'Modo Demonstração' : 'Escritório Limpo'}
            </p>
            <button
              onClick={state.demoMode ? switchToCleanOffice : switchToDemoMode}
              className="text-[11px] text-[var(--text-secondary)] hover:text-[#1d5be6] underline mt-0.5 cursor-pointer"
            >
              {state.demoMode ? 'Criar escritório limpo' : 'Ativar modo demonstração'}
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
