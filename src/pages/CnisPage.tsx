import React, { useMemo, useState } from 'react'
import { Upload, Save, Play, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { DEFAULT_CNIS_SAMPLE } from '../data/demoData'
import { formatBRL, parseCnisText, simulateEc103Rules } from '../utils/formatters'

export function CnisPage() {
  const { state, setState, notify } = useApp()
  const [selectedClientName, setSelectedClientName] = useState(
    state.clients[0]?.name || 'Segurado Avulso'
  )
  const [rawText, setRawText] = useState(DEFAULT_CNIS_SAMPLE)
  const [analyzed, setAnalyzed] = useState(() => parseCnisText(DEFAULT_CNIS_SAMPLE))

  const [sex, setSex] = useState<'Masculino' | 'Feminino'>('Masculino')
  const [birthDate, setBirthDate] = useState('1963-05-15')
  const [averageSalary, setAverageSalary] = useState(5400)
  const [contribYears, setContribYears] = useState(31)
  const [contribMonths, setContribMonths] = useState(6)
  const [carenciaMonths, setCarenciaMonths] = useState(378)

  const simulation = useMemo(
    () =>
      simulateEc103Rules({
        sex,
        birthDate,
        averageSalary,
        contribYears,
        contribMonths,
        carenciaMonths,
      }),
    [sex, birthDate, averageSalary, contribYears, contribMonths, carenciaMonths]
  )

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setRawText(text)
    notify(`Arquivo "${file.name}" carregado. Clique em Analisar CNIS.`, 'info')
  }

  const handleAnalyze = () => {
    const res = parseCnisText(rawText)
    setAnalyzed(res)
    if (res.links.length > 0) {
      const yrs = Math.floor(res.totalMonths / 12)
      const rem = res.totalMonths % 12
      setContribYears(yrs)
      setContribMonths(rem)
      setCarenciaMonths(res.totalMonths)
      if (res.averageSalary > 0) setAverageSalary(Math.round(res.averageSalary))
    }
    notify(`CNIS analisado: ${res.links.length} vínculos e ${res.pendingIssues.length} pendências encontradas.`)
  }

  const handleSavePlanning = () => {
    const yrs = Math.floor(analyzed.totalMonths / 12)
    const rem = analyzed.totalMonths % 12
    setState((prev) => ({
      ...prev,
      cnisAnalyses: [
        {
          id: `cnis-${Date.now()}`,
          clientName: selectedClientName,
          rawText,
          links: analyzed.links,
          pendingIssues: analyzed.pendingIssues,
          totalYears: yrs,
          totalMonths: rem,
          linksCount: analyzed.links.length,
          averageSalary: analyzed.averageSalary,
          bestRule: simulation.bestRule.name,
          projectedRmi: simulation.bestRule.rmi,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.cnisAnalyses,
      ],
    }))
    notify('Planejamento Previdenciário salvo no histórico!')
  }

  const totalY = Math.floor(analyzed.totalMonths / 12)
  const totalM = analyzed.totalMonths % 12

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CNIS & Planejamento Previdenciário</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Importe extratos CNIS, audite indicadores PEXT/PREC-MENOR-MIN e simule todas as regras da EC 103/2019.
          </p>
        </div>
        <button
          onClick={handleSavePlanning}
          className="px-4 py-2.5 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Salvar planejamento
        </button>
      </div>

      {/* 2-Column Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 1. Importação e Auditoria de CNIS */}
        <div className="card-surface p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold">1. Importação e Auditoria de CNIS</h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Envie arquivo PDF/TXT/CSV (salvo no Bucket Supabase) ou cole os vínculos do Meu INSS.
            </p>
          </div>

          <label className="w-full py-2.5 px-4 rounded-xl border border-dashed border-[var(--border-color)] hover:border-[#1d5be6] bg-[var(--bg-subtle)] flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition">
            <Upload className="w-4 h-4 text-[#1d5be6]" />
            <span>Importar arquivo CNIS</span>
            <input type="file" accept=".txt,.csv,.pdf" className="hidden" onChange={handleFileUpload} />
          </label>

          <div className="flex flex-col sm:flex-row gap-2.5 items-end">
            <div className="flex-1 w-full">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                Segurado vinculado
              </label>
              <select
                value={selectedClientName}
                onChange={(e) => setSelectedClientName(e.target.value)}
                className="w-full px-3 py-2 text-xs input-surface"
              >
                {state.clients.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="Segurado Avulso">Segurado Avulso</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setRawText(DEFAULT_CNIS_SAMPLE)}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-xs font-medium shrink-0 cursor-pointer"
            >
              Carregar formato de exemplo
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
              Vínculos e remunerações (Empregador ; Início ; Fim ; Salário ; Indicador)
            </label>
            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full p-3 text-[11px] font-mono input-surface"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-[10px] text-[var(--text-secondary)]">
                Detecta PEXT, PREC-MENOR-MIN, PREM-EXT, IEAN
              </span>
              <button
                type="button"
                onClick={handleAnalyze}
                className="px-3.5 py-2 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Analisar CNIS
              </button>
            </div>
          </div>

          {/* Summary KPIs */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <p className="text-[10px] text-[var(--text-secondary)]">Tempo apurado</p>
              <p className="text-sm font-bold mt-0.5">
                {totalY}a {totalM}m
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <p className="text-[10px] text-[var(--text-secondary)]">Vínculos</p>
              <p className="text-sm font-bold mt-0.5">{analyzed.links.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
              <p className="text-[10px] text-[var(--text-secondary)]">Média salarial</p>
              <p className="text-sm font-bold mt-0.5">{formatBRL(analyzed.averageSalary)}</p>
            </div>
          </div>

          {/* Parsed Links */}
          <div className="space-y-2">
            {analyzed.links.map((link, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs"
              >
                <div>
                  <p className="font-semibold">{link.employer}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">
                    {link.startDate} — {link.endDate} · {link.durationLabel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatBRL(link.salary)}</p>
                  {link.indicator && (
                    <span className="text-[10px] font-mono text-amber-600 font-semibold">
                      {link.indicator}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pending Issues Alert */}
          {analyzed.pendingIssues.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-1.5">
              <p className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Pendências identificadas no CNIS ({analyzed.pendingIssues.length})
              </p>
              {analyzed.pendingIssues.map((p, i) => (
                <p key={i} className="text-[11px] text-amber-800/90 dark:text-amber-200/80">
                  • <strong>{p.employer}</strong>: {p.description}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* 2. Simulador de Aposentadoria (EC 103/2019) */}
        <div className="card-surface p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold">2. Simulador de Aposentadoria (EC 103/2019)</h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Compara automaticamente todas as regras de transição e projeta a Renda Mensal Inicial (RMI).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Sexo</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'Masculino' | 'Feminino')}
                className="w-full px-2.5 py-2 input-surface"
              >
                <option value="Masculino">Masculino</option>
                <option value="Feminino">Feminino</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Nascimento</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-2.5 py-2 input-surface"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Média Salarial (R$)</label>
              <input
                type="number"
                value={averageSalary}
                onChange={(e) => setAverageSalary(Number(e.target.value))}
                className="w-full px-2.5 py-2 input-surface"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Anos Contrib.</label>
              <input
                type="number"
                value={contribYears}
                onChange={(e) => setContribYears(Number(e.target.value))}
                className="w-full px-2.5 py-2 input-surface"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Meses Contrib.</label>
              <input
                type="number"
                value={contribMonths}
                onChange={(e) => setContribMonths(Number(e.target.value))}
                className="w-full px-2.5 py-2 input-surface"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Carência (meses)</label>
              <input
                type="number"
                value={carenciaMonths}
                onChange={(e) => setCarenciaMonths(Number(e.target.value))}
                className="w-full px-2.5 py-2 input-surface"
              />
            </div>
          </div>

          {/* Best Rule Highlight */}
          <div className="p-4 rounded-2xl bg-[#dcfce7] dark:bg-emerald-950/40 border border-emerald-300/70 dark:border-emerald-800/50 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Melhor regra projetada
              </p>
              <p className="text-base font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">
                {simulation.bestRule.name}
              </p>
              <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                {simulation.bestRule.subtitle}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] text-emerald-800 dark:text-emerald-300">RMI Estimada</p>
              <p className="text-xl font-extrabold text-emerald-950 dark:text-emerald-100">
                {formatBRL(simulation.bestRule.rmi)}
              </p>
            </div>
          </div>

          {/* All Rules List */}
          <div className="space-y-2">
            {simulation.rules.map((rule) => (
              <div
                key={rule.name}
                className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)]"
              >
                <div>
                  <p className="text-xs font-semibold">{rule.name}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{rule.subtitle}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold">{formatBRL(rule.rmi)}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">{rule.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Histórico de Análises */}
      <div className="card-surface p-5 space-y-3">
        <h3 className="text-sm font-bold">Histórico de Análises CNIS & Planejamentos</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-color)] text-[11px] text-[var(--text-secondary)]">
                <th className="py-2.5 pr-4">Segurado</th>
                <th className="py-2.5 pr-4">Tempo Total</th>
                <th className="py-2.5 pr-4">Melhor Regra</th>
                <th className="py-2.5 pr-4">Pendências</th>
                <th className="py-2.5 text-right">RMI Projetada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {state.cnisAnalyses.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 font-semibold">{item.clientName}</td>
                  <td className="py-3 pr-4">
                    {item.totalYears}a {item.totalMonths}m
                  </td>
                  <td className="py-3 pr-4">{item.bestRule}</td>
                  <td className="py-3 pr-4">{item.pendingIssues.length}</td>
                  <td className="py-3 text-right font-bold text-emerald-600">
                    {formatBRL(item.projectedRmi)}
                  </td>
                </tr>
              ))}
              {state.cnisAnalyses.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[var(--text-secondary)]">
                    Nenhum planejamento salvo ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
