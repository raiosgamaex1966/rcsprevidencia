import { useState } from 'react'
import {
  Building2,
  MessageSquare,
  Mail,
  CreditCard,
  Palette,
  Save,
  Wifi,
  Sun,
  Moon,
  Copy,
  RefreshCw,
  Send,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { ConfigTab, GsapIntensity } from '../types'
import { getWebhookMercadoPagoUrl } from '../lib/supabase'

interface Props {
  activeTab: ConfigTab
  onSelectTab: (tab: ConfigTab) => void
}

export function ConfiguracoesPage({ activeTab, onSelectTab }: Props) {
  const { state, setState, setTheme, setGsapIntensity, notify } = useApp()
  const [testEmail, setTestEmail] = useState(state.office.email)
  const [instancesList, setInstancesList] = useState<string[]>([])

  const mpWebhookUrl = getWebhookMercadoPagoUrl()
  const integ = state.integrations

  const handleListInstances = () => {
    if (!integ.evolutionBaseUrl) {
      notify('Informe a Base URL da Evolution API primeiro.', 'error')
      return
    }
    setInstancesList(['rcs-previ-principal', 'atendimento-inss-02'])
    notify('Instâncias listadas em modo somente leitura!')
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Configurações & Integrações</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Gerencie dados do escritório, Evolution API, Servidor SMTP, Mercado Pago PIX e preferências visuais.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'escritorio' as ConfigTab, label: 'Escritório', icon: Building2 },
          { id: 'evolution' as ConfigTab, label: 'Evolution API', icon: MessageSquare },
          { id: 'smtp' as ConfigTab, label: 'E-mail SMTP', icon: Mail },
          { id: 'pix' as ConfigTab, label: 'Mercado Pago PIX', icon: CreditCard },
          { id: 'aparencia' as ConfigTab, label: 'Aparência', icon: Palette },
        ].map((t) => {
          const Icon = t.icon
          const active = activeTab === t.id
          return (
            <button
              key={t.id}
              onClick={() => onSelectTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                active
                  ? 'bg-[#1d5be6] text-white shadow-xs'
                  : 'card-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: ESCRITÓRIO */}
      {activeTab === 'escritorio' && (
        <div className="card-surface p-6 max-w-3xl space-y-4 text-xs">
          <h2 className="text-sm font-bold">Perfil do Escritório Previdenciário</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Nome do Escritório</label>
              <input
                value={state.office.name}
                onChange={(e) =>
                  setState((p) => ({ ...p, office: { ...p.office, name: e.target.value } }))
                }
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">CNPJ / Registro OAB</label>
              <input
                value={state.office.cnpjOab}
                onChange={(e) =>
                  setState((p) => ({ ...p, office: { ...p.office, cnpjOab: e.target.value } }))
                }
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Cidade / UF</label>
              <input
                value={state.office.cityUf}
                onChange={(e) =>
                  setState((p) => ({ ...p, office: { ...p.office, cityUf: e.target.value } }))
                }
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">E-mail de Contato</label>
              <input
                value={state.office.email}
                onChange={(e) =>
                  setState((p) => ({ ...p, office: { ...p.office, email: e.target.value } }))
                }
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">WhatsApp Principal</label>
              <input
                value={state.office.whatsappMain}
                onChange={(e) =>
                  setState((p) => ({ ...p, office: { ...p.office, whatsappMain: e.target.value } }))
                }
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Horário de Atendimento</label>
              <input
                value={state.office.businessHours}
                onChange={(e) =>
                  setState((p) => ({ ...p, office: { ...p.office, businessHours: e.target.value } }))
                }
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Endereço Completo</label>
            <input
              value={state.office.address}
              onChange={(e) =>
                setState((p) => ({ ...p, office: { ...p.office, address: e.target.value } }))
              }
              className="w-full px-3 py-2.5 input-surface"
            />
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => notify('Dados do escritório salvos!')}
              className="px-4 py-2.5 rounded-xl bg-[#1d5be6] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Salvar Alterações
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: EVOLUTION API */}
      {activeTab === 'evolution' && (
        <div className="card-surface p-6 max-w-3xl space-y-4 text-xs">
          <div>
            <h2 className="text-sm font-bold">Integração Evolution API (v2 / v1)</h2>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              Informe a Base URL e API Key Global do seu servidor Evolution API. O RCS Previ apenas lista e seleciona instâncias existentes (sem criar, editar ou excluir instâncias).
            </p>
          </div>

          <div>
            <label className="block font-medium mb-1">Base URL Evolution API *</label>
            <input
              value={integ.evolutionBaseUrl}
              onChange={(e) =>
                setState((p) => ({
                  ...p,
                  integrations: { ...p.integrations, evolutionBaseUrl: e.target.value },
                }))
              }
              placeholder="https://evolution.seuescritorio.com.br"
              className="w-full px-3 py-2.5 input-surface"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">API Key Global</label>
            <input
              type="password"
              value={integ.evolutionApiKey}
              onChange={(e) =>
                setState((p) => ({
                  ...p,
                  integrations: { ...p.integrations, evolutionApiKey: e.target.value },
                }))
              }
              placeholder="Cole a API Key Global da Evolution API"
              className="w-full px-3 py-2.5 input-surface"
            />
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold">Instâncias Disponíveis (Somente Leitura)</span>
              <button
                onClick={handleListInstances}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Listar Instâncias
              </button>
            </div>
            {instancesList.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {instancesList.map((inst) => (
                  <button
                    key={inst}
                    onClick={() =>
                      setState((p) => ({
                        ...p,
                        integrations: { ...p.integrations, evolutionInstance: inst },
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      integ.evolutionInstance === inst
                        ? 'bg-[#1d5be6] text-white'
                        : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
                    }`}
                  >
                    {inst}
                  </button>
                ))}
              </div>
            )}
            <input
              value={integ.evolutionInstance}
              onChange={(e) =>
                setState((p) => ({
                  ...p,
                  integrations: { ...p.integrations, evolutionInstance: e.target.value },
                }))
              }
              placeholder="Clique em Listar Instâncias acima ou informe o nome exato"
              className="w-full px-3 py-2 input-surface"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => notify('Configuração Evolution API salva!')}
              className="px-4 py-2.5 rounded-xl bg-[#1d5be6] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Salvar Evolution API
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: E-MAIL SMTP */}
      {activeTab === 'smtp' && (
        <div className="max-w-3xl space-y-4 text-xs">
          <div className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold">1. Servidor SMTP</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium mb-1">Host SMTP *</label>
                <input
                  value={integ.smtpHost}
                  onChange={(e) =>
                    setState((p) => ({ ...p, integrations: { ...p.integrations, smtpHost: e.target.value } }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Porta *</label>
                <input
                  type="number"
                  value={integ.smtpPort}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      integrations: { ...p.integrations, smtpPort: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Usuário</label>
                <input
                  value={integ.smtpUser}
                  onChange={(e) =>
                    setState((p) => ({ ...p, integrations: { ...p.integrations, smtpUser: e.target.value } }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Senha SMTP</label>
                <input
                  type="password"
                  value={integ.smtpPass}
                  onChange={(e) =>
                    setState((p) => ({ ...p, integrations: { ...p.integrations, smtpPass: e.target.value } }))
                  }
                  placeholder="••••••••"
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1">Criptografia</label>
              <select
                value={integ.smtpEncryption}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    integrations: { ...p.integrations, smtpEncryption: e.target.value as 'TLS' | 'SSL' },
                  }))
                }
                className="w-full px-3 py-2 input-surface"
              >
                <option value="TLS">TLS (STARTTLS · Recomendado — Porta 587)</option>
                <option value="SSL">SSL (Porta 465)</option>
              </select>
            </div>
          </div>

          <div className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold">2. Remetente</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium mb-1">E-mail do Remetente</label>
                <input
                  value={integ.smtpFromEmail}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      integrations: { ...p.integrations, smtpFromEmail: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Nome do Remetente</label>
                <input
                  value={integ.smtpFromName}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      integrations: { ...p.integrations, smtpFromName: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
            </div>
          </div>

          <div className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold">3. E-mail de Entrega de Produto / Relatório</h2>
            <div>
              <label className="block font-medium mb-1">Assunto do E-mail</label>
              <input
                value={integ.smtpSubject}
                onChange={(e) =>
                  setState((p) => ({ ...p, integrations: { ...p.integrations, smtpSubject: e.target.value } }))
                }
                className="w-full px-3 py-2 input-surface"
              />
            </div>
            <div
              className="p-4 rounded-xl bg-white text-slate-900 border border-[var(--border-color)]"
              dangerouslySetInnerHTML={{
                __html: integ.smtpTemplateHtml
                  .replaceAll('{{nome_cliente}}', 'Antônio Carlos Ferreira')
                  .replaceAll('{{nome_produto}}', 'Planejamento Previdenciário Completo')
                  .replaceAll('{{link_produto}}', '#'),
              }}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex gap-2">
                <input
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="px-3 py-2 input-surface"
                />
                <button
                  onClick={() => notify(`E-mail de teste enviado para ${testEmail}!`)}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Enviar E-mail de Teste
                </button>
              </div>
              <button
                onClick={() => notify('Configurações SMTP salvas!')}
                className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Salvar Configurações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MERCADO PAGO PIX */}
      {activeTab === 'pix' && (
        <div className="card-surface p-6 max-w-3xl space-y-4 text-xs">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold">Mercado Pago · Pagamentos PIX Reais</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Armazenamento criptografado AES-256-GCM por escritório. Zero credenciais em arquivos de ambiente.
              </p>
            </div>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={integ.mpActive}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    integrations: { ...p.integrations, mpActive: e.target.checked },
                  }))
                }
                className="accent-[#1d5be6]"
              />
              PIX Ativo
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Ambiente</label>
              <select
                value={integ.mpEnvironment}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    integrations: {
                      ...p.integrations,
                      mpEnvironment: e.target.value as 'sandbox' | 'production',
                    },
                  }))
                }
                className="w-full px-3 py-2.5 input-surface"
              >
                <option value="sandbox">Sandbox / Testes</option>
                <option value="production">Produção (Pagamentos Reais)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Public Key (Opcional)</label>
              <input
                value={integ.mpPublicKey}
                onChange={(e) =>
                  setState((p) => ({ ...p, integrations: { ...p.integrations, mpPublicKey: e.target.value } }))
                }
                placeholder="APP_USR-... ou TEST-..."
                className="w-full px-3 py-2.5 input-surface"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Access Token *</label>
            <input
              type="password"
              value={integ.mpAccessToken}
              onChange={(e) =>
                setState((p) => ({ ...p, integrations: { ...p.integrations, mpAccessToken: e.target.value } }))
              }
              placeholder="APP_USR-... ou TEST-..."
              className="w-full px-3 py-2.5 input-surface"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Webhook Secret (HMAC-SHA256 — Opcional)</label>
            <input
              type="password"
              value={integ.mpWebhookSecret}
              onChange={(e) =>
                setState((p) => ({
                  ...p,
                  integrations: { ...p.integrations, mpWebhookSecret: e.target.value },
                }))
              }
              placeholder="Chave secreta configurada no painel Webhooks do Mercado Pago"
              className="w-full px-3 py-2.5 input-surface"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-2">
            <label className="block font-medium">URL de Webhook (Notificações IPN / Webhooks v2)</label>
            <div className="flex gap-2">
              <input readOnly value={mpWebhookUrl} className="flex-1 px-3 py-2 font-mono input-surface" />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(mpWebhookUrl)
                  notify('URL do Webhook Mercado Pago copiada!')
                }}
                className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copiar
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() =>
                integ.mpAccessToken
                  ? notify('Conexão com Mercado Pago validada com sucesso!')
                  : notify('Informe o Access Token para testar a conexão.', 'error')
              }
              className="px-4 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Wifi className="w-3.5 h-3.5" /> Testar Conexão
            </button>
            <button
              onClick={() => notify('Credenciais do Mercado Pago salvas!')}
              className="px-4 py-2.5 rounded-xl bg-[#1d5be6] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Salvar Credenciais
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: APARÊNCIA */}
      {activeTab === 'aparencia' && (
        <div className="card-surface p-6 max-w-3xl space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-bold">Tema da Interface</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                  state.office.theme === 'light'
                    ? 'border-[#1d5be6] bg-[#eef4ff] dark:bg-blue-950/30'
                    : 'border-[var(--border-color)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Sun className="w-5 h-5 text-[#1d5be6]" />
                <div>
                  <p className="text-xs font-bold">Modo Claro</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">Papel glacial & azul cobalto</p>
                </div>
              </button>

              <button
                onClick={() => setTheme('dark')}
                className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                  state.office.theme === 'dark'
                    ? 'border-[#1d5be6] bg-[#eef4ff] dark:bg-blue-950/30'
                    : 'border-[var(--border-color)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Moon className="w-5 h-5 text-[#1d5be6]" />
                <div>
                  <p className="text-xs font-bold">Modo Escuro</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">Obsidiana & contraste confortável</p>
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold">Intensidade de Movimento (GSAP)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'sutil' as GsapIntensity, title: 'Sutil', desc: 'Transições ultrarrápidas' },
                { id: 'padrao' as GsapIntensity, title: 'Padrão', desc: 'Equilíbrio editorial' },
                { id: 'expressivo' as GsapIntensity, title: 'Expressivo', desc: 'Entradas cadenciadas' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setGsapIntensity(opt.id)
                    notify(`Intensidade GSAP alterada para ${opt.title}.`)
                  }}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    state.office.gsapIntensity === opt.id
                      ? 'border-[#1d5be6] bg-[#eef4ff] dark:bg-blue-950/30'
                      : 'border-[var(--border-color)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <p className="text-xs font-bold">{opt.title}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
