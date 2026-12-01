import { useState } from 'react'
import { Plus, Calculator, ArrowUpRight, CalendarClock, Sparkles, CheckCircle2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatBRL } from '../utils/formatters'
import type { NavSection, RequerimentosTab } from '../types'

interface Props {
  onNavigate: (section: NavSection) => void
  onSelectReqTab: (tab: RequerimentosTab) => void
}

export function VisaoGeralPage({ onNavigate, onSelectReqTab }: Props) {
  const { state } = useApp()
  const [chartMode, setChartMode] = useState<'entradas' | 'saldo'>('entradas')

  const totalFees = state.requirements.reduce((acc, r) => acc + r.feesAmount, 0)
  const totalPix = state.pixCharges.filter((p) => p.status === 'Aprovado').reduce((acc, p) => acc + p.amount, 0)
  const totalRmi = state.requirements.reduce((acc, r) => acc + r.estimatedRmi, 0)
  const grantedCount = state.requirements.filter((r) => r.stage === 'concedido').length
  const portfolioProjected = state.demoMode ? 482900 : totalRmi * 12 + totalFees

  const monthlyBars = [
    { label: '01 Dez', in: 42, out: 18 },
    { label: '03 Dez', in: 38, out: 15 },
    { label: '05 Dez', in: 55, out: 20 },
    { label: '07 Dez', in: 48, out: 16 },
    { label: '09 Dez', in: 64, out: 22 },
    { label: '11 Dez', in: 52, out: 19 },
    { label: '13 Dez', in: 70, out: 24 },
    { label: '15 Dez', in: 44, out: 14 },
    { label: '17 Dez', in: 60, out: 21 },
    { label: '19 Dez', in: 76, out: 25 },
    { label: '21 Dez', in: 50, out: 17 },
    { label: '23 Dez', in: 68, out: 20 },
  ]

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Bom dia, {state.office.userName}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {state.clients.length} segurados ativos · {state.expertises.length} perícias INSS programadas nos próximos 30 dias
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('cnis')}
            className="px-3.5 py-2 rounded-xl card-surface hover:bg-[var(--bg-subtle)] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5 text-[#1d5be6]" />
            Analisar CNIS
          </button>
          <button
            onClick={() => onNavigate('requerimentos')}
            className="px-3.5 py-2 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo requerimento
          </button>
        </div>
      </div>

      {/* Top Grid: Portfolio + Próximos 30 dias */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 card-surface p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--text-secondary)]">
                Carteira ativa · {state.requirements.length} requerimentos em {state.clients.length} frentes
              </p>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="text-2xl font-extrabold tracking-tight">
                  {formatBRL(portfolioProjected)}
                </span>
                <span className="text-xs font-medium text-emerald-600">+14% em 30 dias</span>
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <button
                onClick={() => setChartMode('entradas')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                  chartMode === 'entradas'
                    ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Honorários & Custas
              </button>
              <button
                onClick={() => setChartMode('saldo')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                  chartMode === 'saldo'
                    ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Saldo Líquido
              </button>
            </div>
          </div>

          {/* Stacked Bar */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-[var(--bg-subtle)]">
              <div className="bg-[#1d5be6] h-full" style={{ width: '32%' }} />
              <div className="bg-emerald-500 h-full" style={{ width: '25%' }} />
              <div className="bg-amber-400 h-full" style={{ width: '18%' }} />
              <div className="bg-violet-500 h-full" style={{ width: '15%' }} />
              <div className="bg-slate-400 h-full" style={{ width: '10%' }} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#1d5be6]" /> Apos. Idade · R$ 154.900
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Tempo Contrib. · R$ 121.800
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Auxílio/Incap. · R$ 79.800
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-violet-500" /> BPC/LOAS · R$ 48.900
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400" /> CNIS · R$ 78.400
              </span>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="pt-2">
            <div className="h-36 flex items-end justify-between gap-2 px-1">
              {monthlyBars.map((b) => (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 group">
                  <div className="w-full flex items-end justify-center gap-0.5 h-28">
                    <div
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-[#1d5be6] transition-all group-hover:opacity-85"
                      style={{ height: `${chartMode === 'entradas' ? b.in : b.in - b.out + 20}%` }}
                    />
                    {chartMode === 'entradas' && (
                      <div
                        className="w-2 sm:w-2.5 rounded-t-md bg-slate-300 dark:bg-slate-600"
                        style={{ height: `${b.out}%` }}
                      />
                    )}
                  </div>
                  <span className="text-[9px] text-[var(--text-secondary)] hidden sm:block">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Próximos 30 dias */}
        <div className="card-surface p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold">Próximos 30 dias</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Perícias INSS e prazos administrativos
              </p>
            </div>
            <button
              onClick={() => {
                onNavigate('requerimentos')
                onSelectReqTab('pericias')
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[11px] font-medium flex items-center gap-1 hover:text-[#1d5be6] cursor-pointer"
            >
              Agenda <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/40">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Estimado no período
            </p>
            <p className="text-xl font-bold mt-0.5">{formatBRL(totalPix || 4225.6)}</p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              {state.expertises.length} perícias requerem conferência de laudos
            </p>
          </div>

          <div className="space-y-2.5">
            {state.expertises.slice(0, 3).map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{exp.clientName}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">
                    {exp.dateTimeLabel} · {exp.expertiseType}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    exp.status === 'Agendada'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {exp.status}
                </span>
              </div>
            ))}
            {state.expertises.length === 0 && (
              <p className="text-xs text-[var(--text-secondary)] text-center py-4">
                Nenhuma perícia agendada.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 4 Colored KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#eef4ff] dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/40">
          <p className="text-[11px] font-medium text-blue-700 dark:text-blue-300">Honorários recebidos · Mês</p>
          <p className="text-xl font-extrabold mt-1">{formatBRL(state.demoMode ? 28450 : totalPix)}</p>
          <p className="text-[11px] text-blue-600/80 dark:text-blue-400 mt-1">+24% vs mês anterior</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#ebfaf2] dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/40">
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">Benefícios concedidos · Ano</p>
          <p className="text-xl font-extrabold mt-1">
            {state.demoMode ? '14 concessões' : `${grantedCount} concessões`}
          </p>
          <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400 mt-1">84% êxito administrativo</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#fef6e7] dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/40">
          <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">RMI / Atrasados projetados</p>
          <p className="text-xl font-extrabold mt-1">{formatBRL(state.demoMode ? 142800 : totalRmi)}</p>
          <p className="text-[11px] text-amber-700/80 dark:text-amber-400 mt-1">78% da meta trimestral</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#fdf0f3] dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-800/40">
          <p className="text-[11px] font-medium text-rose-700 dark:text-rose-300">Disparos WhatsApp · Cota 24h</p>
          <p className="text-xl font-extrabold mt-1">
            {state.whatsappMessages.filter((m) => m.status === 'sent').length} / {state.whatsappSettings.maxPerDay}
          </p>
          <p className="text-[11px] text-rose-600/80 dark:text-rose-400 mt-1">
            Proteção Anti-Ban 7 camadas ativa
          </p>
        </div>
      </div>

      {/* Middle 3-column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Processos por espécie</h3>
            <button
              onClick={() => onNavigate('requerimentos')}
              className="text-[11px] text-[#1d5be6] hover:underline cursor-pointer"
            >
              Ver Kanban
            </button>
          </div>
          <div className="space-y-2.5">
            {state.requirements.slice(0, 5).map((r) => (
              <div key={r.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate pr-2">{r.benefitName}</span>
                  <span className="font-semibold">1</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div className="h-full bg-[#1d5be6] rounded-full w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Origem dos atendimentos</h3>
            <button
              onClick={() => onNavigate('whatsapp')}
              className="text-[11px] text-[#1d5be6] hover:underline cursor-pointer"
            >
              Fluxo IA
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-subtle)]">
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> WhatsApp IA (5 Nós)
              </span>
              <span className="font-bold">
                {state.requirements.filter((r) => r.originWhatsappIa).length} casos
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-subtle)]">
              <span className="flex items-center gap-2">
                <CalendarClock className="w-3.5 h-3.5 text-[#1d5be6]" /> Atendimento CNIS
              </span>
              <span className="font-bold">{state.cnisAnalyses.length} análises</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-subtle)]">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-violet-500" /> Portal & Indicações
              </span>
              <span className="font-bold">{state.clients.length} segurados</span>
            </div>
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Planos & Serviços</h3>
            <button
              onClick={() => onNavigate('honorarios')}
              className="text-[11px] text-[#1d5be6] hover:underline cursor-pointer"
            >
              Todos
            </button>
          </div>
          <div className="space-y-2">
            {state.servicesCatalog.slice(0, 4).map((srv) => (
              <div
                key={srv.id}
                className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--bg-subtle)]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{srv.name}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">{srv.deliveryDays}</p>
                </div>
                <span className="text-xs font-bold text-[#1d5be6] shrink-0">
                  {formatBRL(srv.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 2-column Row: Movimentações recentes & Atividade do escritório */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Movimentações recentes</h3>
            <button
              onClick={() => onNavigate('requerimentos')}
              className="text-[11px] text-[#1d5be6] hover:underline cursor-pointer"
            >
              Ver todas
            </button>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {state.requirements.slice(0, 5).map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{r.clientName}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">{r.benefitName}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold">{formatBRL(r.feesAmount)}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">{r.protocolCode}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Atividade do escritório</h3>
            <button
              onClick={() => onNavigate('whatsapp')}
              className="text-[11px] text-[#1d5be6] hover:underline cursor-pointer"
            >
              Ver histórico
            </button>
          </div>
          <div className="space-y-2.5">
            {state.whatsappMessages.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]"
              >
                <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] mb-1">
                  <span>{m.eventType}</span>
                  <span>{m.dateTime}</span>
                </div>
                <p className="text-xs line-clamp-2">{m.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
