import React, { useMemo, useState } from 'react'
import { Search, UserPlus, MessageSquare, Mail, QrCode, Trash2, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatBrPhoneDisplay, isValidCPF, sanitizeBrPhone } from '../utils/formatters'
import type { InsuredClient, NavSection, WhatsappTab } from '../types'

interface Props {
  onNavigate: (section: NavSection) => void
  onSelectWaTab: (tab: WhatsappTab) => void
}

const BENEFIT_OPTIONS = [
  'Aposentadoria por Tempo de Contribuição',
  'Aposentadoria por Idade',
  'Auxílio por Incapacidade Temporária',
  'BPC / LOAS Idoso',
  'Planejamento Previdenciário',
  'Pensão por Morte',
]

export function SeguradosPage({ onNavigate, onSelectWaTab }: Props) {
  const { state, setState, notify } = useApp()
  const [search, setSearch] = useState('')
  const [speciesFilter, setSpeciesFilter] = useState('Todas')
  const [modalOpen, setModalOpen] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    city: '',
    cpf: '',
    nit: '',
    whatsapp: '',
    targetBenefit: BENEFIT_OPTIONS[0],
  })

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.clients.filter((c) => {
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.cpf.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.whatsapp.includes(q) ||
        c.whatsappSanitized.includes(q)
      const matchSpecies = speciesFilter === 'Todas' || c.targetBenefit === speciesFilter
      return matchQuery && matchSpecies
    })
  }, [state.clients, search, speciesFilter])

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.whatsapp.trim()) {
      notify('Preencha nome e WhatsApp do segurado.', 'error')
      return
    }
    if (form.cpf.replace(/\D/g, '').length === 11 && !isValidCPF(form.cpf)) {
      notify('CPF inválido pelo dígito verificador (módulo 11).', 'error')
      return
    }

    const sanitized = sanitizeBrPhone(form.whatsapp)
    const newClient: InsuredClient = {
      id: `cli-${Date.now()}`,
      name: form.name.trim(),
      email: form.email.trim() || 'sem-email@cliente.com.br',
      city: form.city.trim() || 'São Paulo',
      cpf: form.cpf.trim(),
      nit: form.nit.trim() || '000.00000.00-0',
      whatsapp: formatBrPhoneDisplay(form.whatsapp),
      whatsappSanitized: sanitized,
      targetBenefit: form.targetBenefit,
    }

    setState((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }))
    setModalOpen(false)
    setForm({
      name: '',
      email: '',
      city: '',
      cpf: '',
      nit: '',
      whatsapp: '',
      targetBenefit: BENEFIT_OPTIONS[0],
    })
    notify(`Segurado ${newClient.name} cadastrado! WhatsApp sanitizado: ${sanitized}`)
  }

  const handleDelete = (id: string, name: string) => {
    setState((prev) => ({ ...prev, clients: prev.clients.filter((c) => c.id !== id) }))
    notify(`Segurado ${name} removido.`, 'info')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Segurados</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Base de clientes com sanitização automática de telefones brasileiros (+55) e ações diretas.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Novo segurado
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card-surface p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, CPF, e-mail ou WhatsApp..."
            className="w-full pl-9 pr-3 py-2 text-xs input-surface"
          />
        </div>
        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="px-3 py-2 text-xs input-surface min-w-[210px]"
        >
          <option value="Todas">Todas as espécies ({state.clients.length})</option>
          {BENEFIT_OPTIONS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-color)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="py-3.5 px-5 font-semibold">Segurado</th>
                <th className="py-3.5 px-4 font-semibold">CPF / NIT</th>
                <th className="py-3.5 px-4 font-semibold">WhatsApp (+55)</th>
                <th className="py-3.5 px-4 font-semibold">Benefício Alvo</th>
                <th className="py-3.5 px-5 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)] text-xs">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-[var(--bg-subtle)]/70 transition">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-[var(--text-primary)]">{client.name}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {client.email} · {client.city}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px]">
                    <p className="font-medium">{client.cpf}</p>
                    <p className="text-[var(--text-secondary)]">NIT: {client.nit}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold">{client.whatsapp}</p>
                    <p className="text-[10px] font-mono text-[var(--text-secondary)]">
                      {client.whatsappSanitized}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">{client.targetBenefit}</td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          onNavigate('whatsapp')
                          onSelectWaTab('disparos')
                        }}
                        title="Enviar WhatsApp"
                        className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/50 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => notify(`E-mail preparado para ${client.email}`, 'info')}
                        title="Enviar E-mail"
                        className="p-2 rounded-lg bg-blue-50 text-[#1d5be6] hover:bg-blue-100 dark:bg-blue-950/50 cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onNavigate('honorarios')}
                        title="Gerar PIX Mercado Pago"
                        className="p-2 rounded-lg bg-teal-50 text-teal-600 hover:bg-teal-100 dark:bg-teal-950/50 cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id, client.name)}
                        title="Remover segurado"
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredClients.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[var(--text-secondary)]">
                    Nenhum segurado encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Segurado */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg card-surface p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Cadastrar Novo Segurado</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Nome Completo *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                  placeholder="Ex: João da Silva"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">CPF</label>
                  <input
                    value={form.cpf}
                    onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                    className="w-full px-3 py-2 input-surface"
                    placeholder="000.000.000-00"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">NIT / PIS</label>
                  <input
                    value={form.nit}
                    onChange={(e) => setForm({ ...form, nit: e.target.value })}
                    className="w-full px-3 py-2 input-surface"
                    placeholder="124.58901.22-8"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">WhatsApp (BR) *</label>
                  <input
                    required
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 input-surface"
                    placeholder="(11) 99999-1234"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Cidade</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 input-surface"
                    placeholder="São Paulo"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">E-mail</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                  placeholder="cliente@email.com.br"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Benefício Alvo</label>
                <select
                  value={form.targetBenefit}
                  onChange={(e) => setForm({ ...form, targetBenefit: e.target.value })}
                  className="w-full px-3 py-2 input-surface"
                >
                  {BENEFIT_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white font-semibold cursor-pointer"
                >
                  Salvar Segurado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
