import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { AppProvider, useApp } from './context/AppContext'
import type { ConfigTab, NavSection, RequerimentosTab, WhatsappTab } from './types'
import { Sidebar } from './components/Layout/Sidebar'
import { Topbar } from './components/Layout/Topbar'
import { GlobalSearchModal } from './components/GlobalSearchModal'
import { LoginView } from './components/LoginView'
import { VisaoGeralPage } from './pages/VisaoGeralPage'
import { SeguradosPage } from './pages/SeguradosPage'
import { CnisPage } from './pages/CnisPage'
import { RequerimentosPage } from './pages/RequerimentosPage'
import { WhatsappIaPage } from './pages/WhatsappIaPage'
import { HonorariosPixPage } from './pages/HonorariosPixPage'
import { RelatoriosPage } from './pages/RelatoriosPage'
import { ConfiguracoesPage } from './pages/ConfiguracoesPage'
import { GuiaPage } from './pages/GuiaPage'

const SECTION_HASH: Record<NavSection, string> = {
  'visao-geral': '#/home',
  segurados: '#/segurados',
  cnis: '#/cnis',
  requerimentos: '#/requerimentos',
  whatsapp: '#/whatsapp',
  honorarios: '#/honorarios',
  relatorios: '#/relatorios',
  configuracoes: '#/configuracoes',
  guia: '#/guia',
}

function AppContent() {
  const { state, toasts } = useApp()
  const [activeSection, setActiveSection] = useState<NavSection>('visao-geral')
  const [reqTab, setReqTab] = useState<RequerimentosTab>('kanban')
  const [waTab, setWaTab] = useState<WhatsappTab>('fluxo')
  const [configTab, setConfigTab] = useState<ConfigTab>('escritorio')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)

  const navigate = (section: NavSection) => {
    setActiveSection(section)
    window.location.hash = SECTION_HASH[section]
  }

  // Sync initial hash
  useEffect(() => {
    const hash = window.location.hash
    const matched = (Object.entries(SECTION_HASH) as [NavSection, string][]).find(([, h]) =>
      hash.startsWith(h)
    )
    if (matched) setActiveSection(matched[0])
  }, [])

  // Ctrl+K / Cmd+K global search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      } else if (e.key === 'Escape') {
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // GSAP page transition respecting user intensity preference
  useEffect(() => {
    if (!mainRef.current) return
    const intensity = state.office.gsapIntensity
    const duration = intensity === 'sutil' ? 0.14 : intensity === 'padrao' ? 0.28 : 0.48
    const y = intensity === 'sutil' ? 4 : intensity === 'padrao' ? 10 : 20

    gsap.fromTo(
      mainRef.current,
      { opacity: 0, y },
      { opacity: 1, y: 0, duration, ease: 'power2.out' }
    )
  }, [activeSection, reqTab, waTab, configTab, state.office.gsapIntensity])

  if (!state.isAuthenticated) {
    return (
      <>
        <LoginView />
        <ToastStack toasts={toasts} />
      </>
    )
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-app)] text-[var(--text-primary)] overflow-x-hidden">
      <Sidebar
        activeSection={activeSection}
        reqTab={reqTab}
        waTab={waTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={navigate}
        onSelectReqTab={setReqTab}
        onSelectWaTab={setWaTab}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          activeSection={activeSection}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickNew={() => {
            navigate('requerimentos')
            setReqTab('kanban')
          }}
        />

        <main ref={mainRef} className="flex-1 px-4 sm:px-6 pb-10 pt-2 max-w-[1440px] w-full mx-auto">
          {activeSection === 'visao-geral' && (
            <VisaoGeralPage onNavigate={navigate} onSelectReqTab={setReqTab} />
          )}
          {activeSection === 'segurados' && (
            <SeguradosPage onNavigate={navigate} onSelectWaTab={setWaTab} />
          )}
          {activeSection === 'cnis' && <CnisPage />}
          {activeSection === 'requerimentos' && (
            <RequerimentosPage
              activeTab={reqTab}
              onSelectTab={setReqTab}
              onNavigate={navigate}
            />
          )}
          {activeSection === 'whatsapp' && (
            <WhatsappIaPage activeTab={waTab} onSelectTab={setWaTab} />
          )}
          {activeSection === 'honorarios' && (
            <HonorariosPixPage onNavigate={navigate} onSelectConfigTab={setConfigTab} />
          )}
          {activeSection === 'relatorios' && <RelatoriosPage />}
          {activeSection === 'configuracoes' && (
            <ConfiguracoesPage activeTab={configTab} onSelectTab={setConfigTab} />
          )}
          {activeSection === 'guia' && <GuiaPage onNavigate={navigate} />}
        </main>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
      <ToastStack toasts={toasts} />
    </div>
  )
}

function ToastStack({
  toasts,
}: {
  toasts: { id: string; type: 'success' | 'error' | 'info'; text: string }[]
}) {
  if (toasts.length === 0) return null
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="card-surface px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs font-medium"
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
          {t.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-[#1d5be6] shrink-0" />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
