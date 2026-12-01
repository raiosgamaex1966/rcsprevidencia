export type ThemeMode = 'light' | 'dark'
export type GsapIntensity = 'sutil' | 'padrao' | 'expressivo'

export type NavSection =
  | 'visao-geral'
  | 'segurados'
  | 'cnis'
  | 'requerimentos'
  | 'whatsapp'
  | 'honorarios'
  | 'relatorios'
  | 'configuracoes'
  | 'guia'

export type RequerimentosTab = 'kanban' | 'pericias' | 'documentos'
export type WhatsappTab = 'fluxo' | 'agente' | 'disparos' | 'historico'
export type ConfigTab = 'escritorio' | 'evolution' | 'smtp' | 'pix' | 'aparencia'

export type KanbanStage =
  | 'triagem'
  | 'analise_cnis'
  | 'protocolado'
  | 'pericia_exigencia'
  | 'concedido'

export interface OfficeProfile {
  id: string
  name: string
  cnpjOab: string
  cityUf: string
  email: string
  whatsappMain: string
  businessHours: string
  address: string
  theme: ThemeMode
  gsapIntensity: GsapIntensity
  userName: string
  userInitials: string
}

export interface InsuredClient {
  id: string
  name: string
  email: string
  city: string
  cpf: string
  nit: string
  whatsapp: string
  whatsappSanitized: string
  targetBenefit: string
}

export interface CnisLink {
  employer: string
  startDate: string
  endDate: string
  durationLabel: string
  salary: number
  indicator?: string
}

export interface CnisPendingIssue {
  employer: string
  indicator: string
  description: string
}

export interface CnisAnalysis {
  id: string
  clientId?: string
  clientName: string
  rawText: string
  links: CnisLink[]
  pendingIssues: CnisPendingIssue[]
  totalYears: number
  totalMonths: number
  linksCount: number
  averageSalary: number
  bestRule: string
  projectedRmi: number
  createdAt: string
}

export interface RequirementItem {
  id: string
  protocolCode: string
  clientId?: string
  clientName: string
  benefitName: string
  stage: KanbanStage
  feesAmount: number
  estimatedRmi: number
  nb?: string
  originWhatsappIa?: boolean
  createdAt: string
}

export interface ExpertiseItem {
  id: string
  clientName: string
  expertiseType: string
  dateTimeLabel: string
  locationAps: string
  status: 'Agendada' | 'Laudo Pendente' | 'Concluída'
  checklist: string[]
  notes: string
}

export interface DocumentItem {
  id: string
  fileName: string
  fileSizeKb: number
  uploadedAt: string
  clientName: string
  category: string
  status: 'Aprovado' | 'Pendente'
}

export interface KnowledgeItem {
  id: string
  category: string
  title: string
  content: string
}

export interface WhatsappSettings {
  flowActive: boolean
  agentActive: boolean
  openaiApiKey: string
  openaiModel: string
  agentName: string
  temperature: number
  toneOfVoice: string
  systemPrompt: string
  injectServices: boolean
  autoOpenKanban: boolean
  triggerWelcome: boolean
  triggerNewReq: boolean
  triggerKanbanMove: boolean
  triggerExpertise: boolean
  delayMinSec: number
  delayMaxSec: number
  batchSize: number
  batchPauseSec: number
  maxPerHour: number
  maxPerDay: number
  quietHours: boolean
  simulateTyping: boolean
  spintaxVariation: boolean
}

export interface WhatsappMessageLog {
  id: string
  dateTime: string
  eventType: string
  phoneSanitized: string
  message: string
  status: 'sent' | 'received' | 'blocked' | 'failed'
}

export interface ServiceCatalogItem {
  id: string
  name: string
  description: string
  price: number
  deliveryDays: string
  active: boolean
}

export interface PixCharge {
  id: string
  description: string
  mpId: string
  dateLabel: string
  payerName: string
  payerEmail: string
  payerCpf: string
  amount: number
  status: 'Aprovado' | 'Aguardando' | 'Cancelado'
  qrCode?: string
}

export interface IntegrationsConfig {
  evolutionBaseUrl: string
  evolutionApiKey: string
  evolutionInstance: string
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPass: string
  smtpEncryption: 'TLS' | 'SSL'
  smtpFromEmail: string
  smtpFromName: string
  smtpSubject: string
  smtpTemplateHtml: string
  mpActive: boolean
  mpEnvironment: 'sandbox' | 'production'
  mpPublicKey: string
  mpAccessToken: string
  mpWebhookSecret: string
}

export interface AppState {
  isAuthenticated: boolean
  demoMode: boolean
  office: OfficeProfile
  clients: InsuredClient[]
  cnisAnalyses: CnisAnalysis[]
  requirements: RequirementItem[]
  expertises: ExpertiseItem[]
  documents: DocumentItem[]
  whatsappSettings: WhatsappSettings
  knowledgeBase: KnowledgeItem[]
  whatsappMessages: WhatsappMessageLog[]
  servicesCatalog: ServiceCatalogItem[]
  pixCharges: PixCharge[]
  integrations: IntegrationsConfig
}
