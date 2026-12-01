import { useState } from 'react'
import { Download } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatBRL } from '../utils/formatters'

export function RelatoriosPage() {
  const { state, notify } = useApp()
  const [chartTab, setChartTab] = useState<'entradas' | 'saldo'>('entradas')

  const totalPix = state.pixCharges
    .filter((p) => p.status === 'Aprovado')
    .reduce((acc, p) => acc + p.amount, 0)
  const totalReq = state.requirements.length
  const granted = state.requirements.filter((r) => r.stage === 'concedido').length
  const concessionRate = totalReq > 0 ? Math.round((granted / totalReq) * 100) : 0
  const totalRmi = state.requirements.reduce((acc, r) => acc + r.estimatedRmi, 0)
  const waConversions = state.requirements.filter((r) => r.originWhatsappIa).length

  const exportCsv = () => {
    const header = 'Protocolo,Segurado,Beneficio,Etapa,Honorarios,RMI_Estimada,NB\n'
    const rows = state.requirements
      .map(
        (r) =>
          `"${r.protocolCode}","${r.clientName}","${r.benefitName}","${r.stage}",${r.feesAmount},${r.estimatedRmi},"${r.nb || ''}"`
      )
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `carteira-prevora-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify('Carteira exportada em CSV!')
  }

  const months = [
    { label: 'Jun', v: 42 },
    { label: 'Jul', v: 46 },
    { label: 'Ago', v: 52 },
    { label: 'Set', v: 56 },
    { label: 'Out', v: 62 },
    { label: 'Nov', v: 74 },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Relatórios & Inteligência Previdenciária</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Indicadores de concessão INSS, faturamento PIX, carteira de RMI e conversão do WhatsApp IA.
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="px-4 py-2.5 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4" /> Exportar Carteira CSV
        </button>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#eef4ff] dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/40">
          <p className="text-[11px] font-medium text-blue-700 dark:text-blue-300">Honorários PIX Aprovados</p>
          <p className="text-xl font-extrabold mt-1">{formatBRL(totalPix)}</p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1">
            {state.clients.length} segurados ativos na base
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#ebfaf2] dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/40">
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">Taxa de Concessão</p>
          <p className="text-xl font-extrabold mt-1">{concessionRate}%</p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1">
            {granted} benefícios concedidos
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#fef6e7] dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/40">
          <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">RMI Mensal em Carteira</p>
          <p className="text-xl font-extrabold mt-1">{formatBRL(totalRmi)}</p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1">Potencial de retroativos & êxito</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#fdf0f3] dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-800/40">
          <p className="text-[11px] font-medium text-rose-700 dark:text-rose-300">Conversão WhatsApp IA</p>
          <p className="text-xl font-extrabold mt-1">{waConversions}</p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1">
            {state.whatsappMessages.filter((m) => m.status === 'sent').length} disparos entregues com Anti-Ban
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Evolução Financeira de Honorários & Custas</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Comparativo de entradas versus custos operacionais
              </p>
            </div>
            <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[11px]">
              <button
                onClick={() => setChartTab('entradas')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                  chartTab === 'entradas' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
                }`}
              >
                Entradas / Saídas
              </button>
              <button
                onClick={() => setChartTab('saldo')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                  chartTab === 'saldo' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
                }`}
              >
                Saldo Líquido
              </button>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-4 pt-4 px-2">
            {months.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center h-40">
                  <div
                    className="w-8 sm:w-10 rounded-t-xl bg-[#1d5be6] transition-all"
                    style={{ height: `${chartTab === 'entradas' ? m.v : m.v - 12}%` }}
                  />
                </div>
                <span className="text-xs text-[var(--text-secondary)]">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 space-y-4">
          <h2 className="text-sm font-bold">Requerimentos (6 meses)</h2>
          <div className="h-24 flex items-end justify-between gap-2">
            {months.map((m, i) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-lg ${i === months.length - 1 ? 'bg-[#1d5be6]' : 'bg-blue-200 dark:bg-blue-900'}`}
                  style={{ height: `${m.v}%` }}
                />
                <span className="text-[10px] text-[var(--text-secondary)]">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--border-color)] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Distribuição por Espécie INSS
            </p>
            {state.requirements.map((r) => (
              <div key={r.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate pr-2">{r.benefitName}</span>
                  <span className="font-semibold shrink-0">
                    1 ({totalReq > 0 ? Math.round((1 / totalReq) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div className="h-full bg-[#1d5be6] rounded-full w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
