import { useEffect, useMemo, useState } from 'react'
import { Search, User, FileText, FolderKanban, CalendarClock, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { NavSection } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  onNavigate: (section: NavSection) => void
}

export function GlobalSearchModal({ open, onClose, onNavigate }: Props) {
  const { state } = useApp()
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { clients: state.clients.slice(0, 3), reqs: state.requirements.slice(0, 3), docs: state.documents.slice(0, 2) }

    return {
      clients: state.clients.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.cpf.includes(q) ||
          c.targetBenefit.toLowerCase().includes(q)
      ),
      reqs: state.requirements.filter(
        (r) =>
          r.clientName.toLowerCase().includes(q) ||
          r.protocolCode.toLowerCase().includes(q) ||
          r.benefitName.toLowerCase().includes(q)
      ),
      docs: state.documents.filter(
        (d) => d.fileName.toLowerCase().includes(q) || d.clientName.toLowerCase().includes(q)
      ),
    }
  }, [query, state.clients, state.requirements, state.documents])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl card-surface overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-color)]">
          <Search className="w-4 h-4 text-[var(--text-secondary)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar segurado, CPF, protocolo #PRV, benefício ou documento..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer">
            <X className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {results.clients.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Segurados
              </p>
              {results.clients.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onNavigate('segurados')
                    onClose()
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-[#1d5be6]" />
                    <div>
                      <p className="text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {c.cpf} · {c.targetBenefit}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)]">{c.whatsapp}</span>
                </button>
              ))}
            </div>
          )}

          {results.reqs.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Requerimentos INSS
              </p>
              {results.reqs.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    onNavigate('requerimentos')
                    onClose()
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FolderKanban className="w-4 h-4 text-amber-500" />
                    <div>
                      <p className="text-sm font-medium">
                        {r.protocolCode} — {r.clientName}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{r.benefitName}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#1d5be6]">{r.stage}</span>
                </button>
              ))}
            </div>
          )}

          {results.docs.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Documentos & Mídias
              </p>
              {results.docs.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    onNavigate('requerimentos')
                    onClose()
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium">{d.fileName}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {d.clientName} · {d.category}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)]">{d.status}</span>
                </button>
              ))}
            </div>
          )}

          {results.clients.length === 0 && results.reqs.length === 0 && results.docs.length === 0 && (
            <div className="py-8 text-center text-sm text-[var(--text-secondary)] flex flex-col items-center gap-2">
              <CalendarClock className="w-6 h-6 opacity-50" />
              Nenhum resultado encontrado para "{query}".
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 bg-[var(--bg-subtle)] border-t border-[var(--border-color)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>Dica: use Ctrl + K / Cmd + K a qualquer momento</span>
          <span>ESC para fechar</span>
        </div>
      </div>
    </div>
  )
}
