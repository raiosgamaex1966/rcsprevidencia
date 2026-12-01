import type { CnisLink, CnisPendingIssue } from '../types'

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  })
}

/**
 * Sanitiza telefone brasileiro para padrão Evolution API (+55 sem símbolos)
 * Ex: (11) 98412-3390 -> 5511984123390
 */
export function sanitizeBrPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  return digits.startsWith('55') ? digits : `55${digits}`
}

export function formatBrPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^55/, '')
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return raw
}

/**
 * Validação de CPF com dígitos verificadores (módulo 11)
 */
export function isValidCPF(cpfRaw: string): boolean {
  const cpf = cpfRaw.replace(/\D/g, '')
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false

  let sum = 0
  for (let i = 0; i < 9; i++) sum += parseInt(cpf.charAt(i)) * (10 - i)
  let rev = 11 - (sum % 11)
  if (rev === 10 || rev === 11) rev = 0
  if (rev !== parseInt(cpf.charAt(9))) return false

  sum = 0
  for (let i = 0; i < 10; i++) sum += parseInt(cpf.charAt(i)) * (11 - i)
  rev = 11 - (sum % 11)
  if (rev === 10 || rev === 11) rev = 0
  return rev === parseInt(cpf.charAt(10))
}

/**
 * Resolve variáveis {{nome}}, {{escritorio}} e Spintax {Olá|Oi|Bom dia}
 */
export function resolveSpintaxAndVars(
  template: string,
  vars: Record<string, string>,
  useFirstVariant = false
): string {
  let result = template
  Object.entries(vars).forEach(([key, value]) => {
    result = result.replaceAll(`{{${key}}}`, value)
  })
  result = result.replace(/\{([^{}]+)\}/g, (_, options: string) => {
    const parts = options.split('|')
    if (useFirstVariant) return parts[parts.length - 1] || parts[0]
    return parts[Math.floor(Math.random() * parts.length)]
  })
  return result
}

const INDICATOR_DESCRIPTIONS: Record<string, string> = {
  PEXT: 'indicador PEXT (vínculo extemporâneo exige prova documental)',
  'PREC-MENOR-MIN': 'indicador PREC-MENOR-MIN (recolhimento abaixo do mínimo — requer complementação DARF)',
  'PREM-EXT': 'indicador PREM-EXT (remuneração extemporânea sujeita a comprovação)',
  IEAN: 'indicador IEAN (exposição a agente nocivo — verificar PPP/LTCAT)',
}

function parseBrDate(dateStr: string): Date | null {
  const parts = dateStr.trim().split('/')
  if (parts.length !== 3) return null
  const [d, m, y] = parts.map(Number)
  if (!d || !m || !y) return null
  return new Date(y, m - 1, d)
}

function diffMonths(start: Date, end: Date): number {
  const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1
  return Math.max(1, months)
}

/**
 * Analisa texto bruto de vínculos CNIS no formato:
 * EMPREGADOR ; DD/MM/AAAA ; DD/MM/AAAA ; R$ 4.850,00 ; INDICADOR
 */
export function parseCnisText(rawText: string): {
  links: CnisLink[]
  pendingIssues: CnisPendingIssue[]
  totalMonths: number
  averageSalary: number
} {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  const links: CnisLink[] = []
  const pendingIssues: CnisPendingIssue[] = []
  let totalMonths = 0
  let salarySum = 0

  for (const line of lines) {
    const parts = line.split(';').map((p) => p.trim())
    if (parts.length < 4) continue

    const employer = parts[0]
    const startDate = parts[1]
    const endDate = parts[2]
    const salaryStr = parts[3].replace(/[R$\s.]/g, '').replace(',', '.')
    const salary = parseFloat(salaryStr) || 0
    const indicator = parts[4] || ''

    const d1 = parseBrDate(startDate)
    const d2 = parseBrDate(endDate)
    const months = d1 && d2 ? diffMonths(d1, d2) : 12
    const yrs = Math.floor(months / 12)
    const remM = months % 12
    const durationLabel = `${yrs}a ${remM}m`

    totalMonths += months
    salarySum += salary

    links.push({
      employer,
      startDate,
      endDate,
      durationLabel,
      salary,
      indicator: indicator || undefined,
    })

    if (indicator && (indicator === 'PEXT' || indicator === 'PREC-MENOR-MIN' || indicator === 'PREM-EXT')) {
      pendingIssues.push({
        employer,
        indicator,
        description: INDICATOR_DESCRIPTIONS[indicator] || `indicador ${indicator}`,
      })
    }
  }

  const averageSalary = links.length > 0 ? salarySum / links.length : 0
  return { links, pendingIssues, totalMonths, averageSalary }
}

export interface RuleSimulation {
  name: string
  subtitle: string
  rmi: number
  eligible: boolean
  note: string
}

/**
 * Simulador de Regras de Transição EC 103/2019
 */
export function simulateEc103Rules(params: {
  sex: 'Masculino' | 'Feminino'
  birthDate: string
  averageSalary: number
  contribYears: number
  contribMonths: number
  carenciaMonths: number
}): { rules: RuleSimulation[]; bestRule: RuleSimulation } {
  const { sex, birthDate, averageSalary, contribYears, contribMonths } = params
  const totalYears = contribYears + contribMonths / 12

  const birth = new Date(birthDate)
  const today = new Date()
  const age = isNaN(birth.getTime())
    ? 60
    : today.getFullYear() - birth.getFullYear() - (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0)

  const minContribForCoef = sex === 'Masculino' ? 20 : 15
  const extraYears = Math.max(0, Math.floor(totalYears - minContribForCoef))
  const coef = Math.min(1.0, 0.6 + extraYears * 0.02)
  const rmiCoef = averageSalary * coef

  // 1. Regra de Pontos (EC 103/2019) - 2026: 103 H / 93 M
  const targetPoints = sex === 'Masculino' ? 103 : 93
  const currentPoints = Math.round(age + totalYears)
  const missingPoints = Math.max(0, targetPoints - currentPoints)

  // 2. Idade Mínima Progressiva - 2026: 64.5 H / 59.5 M
  const targetAgeProg = sex === 'Masculino' ? 64.5 : 59.5
  const minContribProg = sex === 'Masculino' ? 35 : 30

  // 3. Pedágio 50%
  const rmiPedagio50 = averageSalary * 0.98225 // fator previdenciário ilustrativo

  // 4. Pedágio 100%
  const targetAgePed100 = sex === 'Masculino' ? 60 : 57

  // 5. Aposentadoria por Idade Urbana
  const targetAgeUrbana = sex === 'Masculino' ? 65 : 62

  const rules: RuleSimulation[] = [
    {
      name: 'Regra de Pontos (EC 103/2019)',
      subtitle: `Atual ${currentPoints}/${targetPoints} pts · ${missingPoints === 0 ? 'Elegível' : `Faltam ${missingPoints} pts`}`,
      rmi: rmiCoef,
      eligible: missingPoints === 0 && totalYears >= minContribProg,
      note: missingPoints === 0 ? 'Cumprida' : `Faltam ${Math.ceil(missingPoints / 2)}a`,
    },
    {
      name: 'Idade Mínima Progressiva',
      subtitle: age >= targetAgeProg ? 'Idade mínima atingida' : `Faltam ${(targetAgeProg - age).toFixed(0)}a (idade mín. ${targetAgeProg} anos)`,
      rmi: rmiCoef,
      eligible: age >= targetAgeProg && totalYears >= minContribProg,
      note: age >= targetAgeProg ? 'Cumprida' : `Falta ${(targetAgeProg - age).toFixed(0)}a`,
    },
    {
      name: 'Pedágio 50% (sem idade mínima)',
      subtitle: totalYears >= minContribProg ? 'Faltam 0a 0m considerando pedágio' : `Faltam ${Math.max(0, minContribProg - totalYears).toFixed(0)}a`,
      rmi: rmiPedagio50,
      eligible: totalYears >= minContribProg,
      note: totalYears >= minContribProg ? 'Elegível' : 'Em andamento',
    },
    {
      name: 'Pedágio 100% (100% da média)',
      subtitle: age >= targetAgePed100 && totalYears >= minContribProg ? 'Elegível para 100% da média' : 'Faltam anos para atingir 100% da média',
      rmi: averageSalary,
      eligible: age >= targetAgePed100 && totalYears >= minContribProg,
      note: age >= targetAgePed100 ? 'Elegível' : `Falta ${Math.max(1, targetAgePed100 - age)} anos`,
    },
    {
      name: 'Aposentadoria por Idade Urbana',
      subtitle: age >= targetAgeUrbana ? 'Idade mínima atingida' : `Faltam ${Math.max(1, targetAgeUrbana - age)}a 0m (idade mínima ${targetAgeUrbana} anos)`,
      rmi: averageSalary * Math.min(1, 0.6 + Math.max(0, Math.floor(totalYears - minContribForCoef)) * 0.02) * 0.955,
      eligible: age >= targetAgeUrbana && params.carenciaMonths >= 180,
      note: age >= targetAgeUrbana ? 'Elegível' : `Faltam ${Math.max(1, targetAgeUrbana - age)}a`,
    },
  ]

  const eligibleRules = rules.filter((r) => r.eligible)
  const bestRule =
    eligibleRules.length > 0
      ? eligibleRules.reduce((a, b) => (a.rmi >= b.rmi ? a : b))
      : rules[rules.length - 1]

  return { rules, bestRule }
}
