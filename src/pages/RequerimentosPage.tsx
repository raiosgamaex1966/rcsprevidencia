import React, { useState } from 'react'
import {
  FolderKanban,
  Stethoscope,
  FileText,
  Plus,
  ArrowRight,
  CreditCard,
  Calendar,
  MapPin,
  CheckCircle2,
  Upload,
  Download,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { KanbanStage, NavSection, RequerimentosTab } from '../types'
import { formatBRL } from '../utils/formatters'

interface Props {
  activeTab: RequerimentosTab
  onSelectTab: (tab: RequerimentosTab) => void
  onNavigate: (section: NavSection) => void
}

const STAGES: { id: KanbanStage; label: string; dot: string }[] = [
  { id: 'triagem', label: 'TRIAGEM / NOVO', dot: 'bg-blue-500' },
  { id: 'analise_cnis', label: 'ANÁLISE CNIS', dot: 'bg-amber-400' },
  { id: 'protocolado', label: 'PROTOCOLADO INSS', dot: 'bg-indigo-500' },
  { id: 'pericia_exigencia', label: 'PERÍCIA / EXIGÊNCIA', dot: 'bg-rose-500' },
  { id: 'concedido', label: 'CONCEDIDO', dot: 'bg-emerald-500' },
]

export function RequerimentosPage({ activeTab, onSelectTab, onNavigate }: Props) {
  const { state, setState, notify } = useApp()
  const [notifyWa, setNotifyWa] = useState(true)
  const [newReqOpen, setNewReqOpen] = useState(false)
  const [newExpOpen, setNewExpOpen] = useState(false)

  const [reqForm, setReqForm] = useState({
    clientName: state.clients[0]?.name || '',
    benefitName: 'Aposentadoria por Idade Urbana',
    feesAmount: 1850,
    estimatedRmi: 3420,
    nb: '',
  })

  const [expForm, setExpForm] = useState({
    clientName: state.clients[0]?.name || '',
    expertiseType: 'Perícia Médica INSS',
    dateTimeLabel: '18/12/2026, 09:30',
    locationAps: 'APS Centro — São Paulo',
    notes: 'Levar exames originais e laudos atualizados.',
  })

  const [docClient, setDocClient] = useState(state.clients[0]?.name || 'Segurado Geral / Avulso')
  const [docCategory, setDocCategory] = useState('CNIS Completo (PDF/TXT)')

  const grantedCount = state.requirements.filter((r) => r.stage === 'concedido').length
  const waOriginCount = state.requirements.filter((r) => r.originWhatsappIa).length
  const totalCarteira = state.requirements.reduce((acc, r) => acc + r.feesAmount, 0)

  const advanceStage = (reqId: string) => {
    const order: KanbanStage[] = ['triagem', 'analise_cnis', 'protocolado', 'pericia_exigencia', 'concedido']
    setState((prev) => {
      const updated = prev.requirements.map((r) => {
        if (r.id !== reqId) return r
        const idx = order.indexOf(r.stage)
        const nextStage = order[Math.min(order.length - 1, idx + 1)]
        if (notifyWa) {
          notify(`Etapa avançada para "${nextStage}". Aviso automático enfileirado no WhatsApp!`)
        } else {
          notify(`Requerimento ${r.protocolCode} avançado para ${nextStage}.`)
        }
        return { ...r, stage: nextStage }
      })
      return { ...prev, requirements: updated }
    })
  }

  const handleCreateReq = (e: React.FormEvent) => {
    e.preventDefault()
    const code = `PRV-${Math.floor(4830 + Math.random() * 900)}`
    setState((prev) => ({
      ...prev,
      requirements: [
        {
          id: `req-${Date.now()}`,
          protocolCode: code,
          clientName: reqForm.clientName || 'Segurado Novo',
          benefitName: reqForm.benefitName,
          stage: 'triagem',
          feesAmount: Number(reqForm.feesAmount) || 0,
          estimatedRmi: Number(reqForm.estimatedRmi) || 0,
          nb: reqForm.nb || undefined,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.requirements,
      ],
    }))
    setNewReqOpen(false)
    notify(`Requerimento ${code} criado em Triagem!`)
  }

  const handleCreateExp = (e: React.FormEvent) => {
    e.preventDefault()
    setState((prev) => ({
      ...prev,
      expertises: [
        {
          id: `exp-${Date.now()}`,
          clientName: expForm.clientName || 'Segurado',
          expertiseType: expForm.expertiseType,
          dateTimeLabel: expForm.dateTimeLabel,
          locationAps: expForm.locationAps,
          status: 'Agendada',
          checklist: ['RG e CPF originais', 'Laudos médicos atualizados', 'Comprovante de agendamento'],
          notes: expForm.notes,
        },
        ...prev.expertises,
      ],
    }))
    setNewExpOpen(false)
    notify('Perícia agendada! Lembrete automático configurado.')
  }

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setState((prev) => ({
      ...prev,
      documents: [
        {
          id: `doc-${Date.now()}`,
          fileName: file.name,
          fileSizeKb: Math.max(1, Math.round((file.size / 1024) * 10) / 10),
          uploadedAt: new Date().toLocaleDateString('pt-BR'),
          clientName: docClient,
          category: docCategory,
          status: 'Pendente',
        },
        ...prev.documents,
      ],
    }))
    notify(`Arquivo "${file.name}" enviado ao Cofre!`)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Requerimentos, Perícias & Documentos INSS</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Acompanhe cada etapa administrativa do protocolo até a concessão, com alertas automáticos via WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="px-3 py-2 rounded-xl card-surface text-xs font-medium flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={notifyWa}
              onChange={(e) => setNotifyWa(e.target.checked)}
              className="accent-[#1d5be6]"
            />
            <span>Avisar segurado no WhatsApp</span>
          </label>
          {activeTab === 'pericias' ? (
            <button
              onClick={() => setNewExpOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Agendar Perícia
            </button>
          ) : (
            <button
              onClick={() => setNewReqOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Novo Requerimento
            </button>
          )}
        </div>
      </div>

      {/* Sub-tabs + Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectTab('kanban')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'kanban'
                ? 'bg-[#1d5be6] text-white shadow-xs'
                : 'card-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            Kanban INSS ({state.requirements.length})
          </button>
          <button
            onClick={() => onSelectTab('pericias')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'pericias'
                ? 'bg-[#1d5be6] text-white shadow-xs'
                : 'card-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Perícias & Prazos ({state.expertises.length})
          </button>
          <button
            onClick={() => onSelectTab('documentos')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'documentos'
                ? 'bg-[#1d5be6] text-white shadow-xs'
                : 'card-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Documentos & Mídias ({state.documents.length})
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span>
            Concedidos: <strong className="text-[var(--text-primary)]">{grantedCount}</strong>
          </span>
          <span>
            Originados WhatsApp IA: <strong className="text-[var(--text-primary)]">{waOriginCount}</strong>
          </span>
          <span>
            Carteira: <strong className="text-[var(--text-primary)]">{formatBRL(totalCarteira)}</strong>
          </span>
        </div>
      </div>

      {/* TAB 1: KANBAN INSS */}
      {activeTab === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 items-start">
          {STAGES.map((stage) => {
            const items = state.requirements.filter((r) => r.stage === stage.id)
            return (
              <div key={stage.id} className="space-y-2.5">
                <div className="card-surface px-3.5 py-2.5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[11px] font-bold tracking-wide">
                    <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                    {stage.label}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {items.length}
                  </span>
                </div>

                {items.map((req) => (
                  <div key={req.id} className="card-surface p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-semibold text-[#1d5be6]">
                        {req.protocolCode}
                      </span>
                      {req.originWhatsappIa && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
                          WhatsApp IA
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-bold">{req.clientName}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {req.benefitName}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[var(--border-color)] text-[11px]">
                      <div>
                        <p className="text-[10px] text-[var(--text-secondary)]">Honorários</p>
                        <p className="font-bold">{formatBRL(req.feesAmount)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--text-secondary)]">RMI Estimada</p>
                        <p className="font-bold">{formatBRL(req.estimatedRmi)}</p>
                      </div>
                    </div>

                    {req.nb && (
                      <p className="text-[10px] font-mono text-[var(--text-secondary)]">
                        NB: {req.nb}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        onClick={() => onNavigate('honorarios')}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <CreditCard className="w-3 h-3" /> PIX
                      </button>
                      {stage.id !== 'concedido' && (
                        <button
                          onClick={() => advanceStage(req.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1d5be6] hover:bg-[#1749bd] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          Avançar <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}

      {/* TAB 2: PERÍCIAS & PRAZOS */}
      {activeTab === 'pericias' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.expertises.map((exp) => (
            <div key={exp.id} className="card-surface p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold">{exp.clientName}</h3>
                  <p className="text-xs text-[#1d5be6] font-medium mt-0.5">{exp.expertiseType}</p>
                </div>
                <select
                  value={exp.status}
                  onChange={(e) => {
                    const status = e.target.value as 'Agendada' | 'Laudo Pendente' | 'Concluída'
                    setState((prev) => ({
                      ...prev,
                      expertises: prev.expertises.map((item) =>
                        item.id === exp.id ? { ...item, status } : item
                      ),
                    }))
                    notify(`Status atualizado para ${status}.`)
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold input-surface"
                >
                  <option value="Agendada">Agendada</option>
                  <option value="Laudo Pendente">Laudo Pendente</option>
                  <option value="Concluída">Concluída</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#1d5be6]" /> {exp.dateTimeLabel}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1d5be6]" /> {exp.locationAps}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Checklist obrigatório do segurado
                </p>
                {exp.checklist.map((item, i) => (
                  <p key={i} className="text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </p>
                ))}
              </div>

              <p className="text-[11px] text-[var(--text-secondary)]">{exp.notes}</p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: DOCUMENTOS & MÍDIAS */}
      {activeTab === 'documentos' && (
        <div className="space-y-4">
          <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                Vincular ao Segurado
              </label>
              <select
                value={docClient}
                onChange={(e) => setDocClient(e.target.value)}
                className="w-full px-3 py-2 text-xs input-surface"
              >
                <option value="Segurado Geral / Avulso">Segurado Geral / Avulso</option>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                Tipo de Documento Previdenciário
              </label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs input-surface"
              >
                <option value="CNIS Completo (PDF/TXT)">CNIS Completo (PDF/TXT)</option>
                <option value="Laudo Médico / Exame">Laudo Médico / Exame</option>
                <option value="PPP / LTCAT Especial">PPP / LTCAT Especial</option>
                <option value="Procuração & Contrato">Procuração & Contrato</option>
              </select>
            </div>
            <label className="py-2.5 px-4 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs">
              <Upload className="w-4 h-4" />
              <span>Enviar Arquivo ao Cofre</span>
              <input type="file" className="hidden" onChange={handleDocUpload} />
            </label>
          </div>

          <div className="card-surface overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="py-3 px-5">Arquivo</th>
                  <th className="py-3 px-4">Segurado</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {state.documents.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold">{doc.fileName}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {doc.fileSizeKb} KB · {doc.uploadedAt}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">{doc.clientName}</td>
                    <td className="py-3.5 px-4 text-[#1d5be6] font-medium">{doc.category}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          doc.status === 'Aprovado'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setState((prev) => ({
                              ...prev,
                              documents: prev.documents.map((d) =>
                                d.id === doc.id ? { ...d, status: 'Aprovado' } : d
                              ),
                            }))
                            notify(`Documento "${doc.fileName}" aprovado!`)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold cursor-pointer"
                        >
                          Aprovar
                        </button>
                        <button
                          onClick={() => notify(`Download de "${doc.fileName}" iniciado.`, 'info')}
                          className="p-1.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Novo Requerimento */}
      {newReqOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setNewReqOpen(false)}
        >
          <div className="w-full max-w-md card-surface p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Novo Requerimento INSS</h2>
              <button onClick={() => setNewReqOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateReq} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Segurado</label>
                <select
                  value={reqForm.clientName}
                  onChange={(e) => setReqForm({ ...reqForm, clientName: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                >
                  {state.clients.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Espécie / Benefício</label>
                <input
                  required
                  value={reqForm.benefitName}
                  onChange={(e) => setReqForm({ ...reqForm, benefitName: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Honorários (R$)</label>
                  <input
                    type="number"
                    value={reqForm.feesAmount}
                    onChange={(e) => setReqForm({ ...reqForm, feesAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 input-surface"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">RMI Estimada (R$)</label>
                  <input
                    type="number"
                    value={reqForm.estimatedRmi}
                    onChange={(e) => setReqForm({ ...reqForm, estimatedRmi: Number(e.target.value) })}
                    className="w-full px-3 py-2 input-surface"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewReqOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white font-semibold cursor-pointer"
                >
                  Criar Requerimento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Agendar Perícia */}
      {newExpOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setNewExpOpen(false)}
        >
          <div className="w-full max-w-md card-surface p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Agendar Perícia / Avaliação</h2>
              <button onClick={() => setNewExpOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateExp} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Segurado</label>
                <select
                  value={expForm.clientName}
                  onChange={(e) => setExpForm({ ...expForm, clientName: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                >
                  {state.clients.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Tipo de Perícia</label>
                <input
                  required
                  value={expForm.expertiseType}
                  onChange={(e) => setExpForm({ ...expForm, expertiseType: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Data e Hora</label>
                  <input
                    required
                    value={expForm.dateTimeLabel}
                    onChange={(e) => setExpForm({ ...expForm, dateTimeLabel: e.target.value })}
                    className="w-full px-3 py-2 input-surface"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Local / APS</label>
                  <input
                    required
                    value={expForm.locationAps}
                    onChange={(e) => setExpForm({ ...expForm, locationAps: e.target.value })}
                    className="w-full px-3 py-2 input-surface"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewExpOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white font-semibold cursor-pointer"
                >
                  Agendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
