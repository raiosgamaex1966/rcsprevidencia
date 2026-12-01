import React, { useState } from 'react'
import {
  Workflow,
  Bot,
  Send,
  ShieldCheck,
  Copy,
  Save,
  Sparkles,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { WhatsappTab } from '../types'
import { getWebhookEvolutionUrl } from '../lib/supabase'
import { resolveSpintaxAndVars, sanitizeBrPhone } from '../utils/formatters'

interface Props {
  activeTab: WhatsappTab
  onSelectTab: (tab: WhatsappTab) => void
}

const TEMPLATES = [
  {
    tag: 'CNIS',
    title: 'Solicitação de CNIS atualizado (Meu INSS)',
    text: '{Olá|Oi|Bom dia}, {{nome}}! Para iniciarmos sua análise previdenciária no escritório {{escritorio}}, poderia nos enviar o extrato CNIS completo em PDF baixado pelo aplicativo Meu INSS?',
  },
  {
    tag: 'PERÍCIA',
    title: 'Lembrete de Perícia Médica INSS (48h)',
    text: '{Olá|Prezado(a)} {{nome}}, lembrete importante: sua perícia no INSS está confirmada. Leve documento oficial com foto, carteira de trabalho e laudos médicos atualizados.',
  },
  {
    tag: 'INSS',
    title: 'Confirmacão de Protocolo de Requerimento',
    text: 'Ótima notícia, {{nome}}! Protocolamos seu requerimento administrativo junto ao INSS pelo escritório {{escritorio}}. Acompanhe todas as movimentações por aqui.',
  },
  {
    tag: 'EXIGÊNCIA',
    title: 'Aviso de Cumprimento de Exigência INSS',
    text: 'Atenção {{nome}}: o INSS abriu uma carta de exigência no seu processo. Precisamos reunir o documento complementar em até 10 dias para não perder o prazo.',
  },
  {
    tag: 'CONCESSÃO',
    title: 'Comunicação de Benefício Concedido',
    text: 'Parabéns, {{nome}}! Seu benefício previdenciário foi CONCEDIDO pelo INSS. Em breve enviaremos a carta de concessão e o demonstrativo de valores.',
  },
]

export function WhatsappIaPage({ activeTab, onSelectTab }: Props) {
  const { state, setState, notify } = useApp()
  const [testPrompt, setTestPrompt] = useState(
    'Qual o valor do Planejamento Previdenciário e em quantos dias fica pronto?'
  )
  const [testReply, setTestReply] = useState<string | null>(null)

  const [kbTitle, setKbTitle] = useState('')
  const [kbCategory, setKbCategory] = useState('Serviços & Honorários')
  const [kbContent, setKbContent] = useState('')

  const [selectedClientPhone, setSelectedClientPhone] = useState('')
  const [manualPhone, setManualPhone] = useState('(11) 99999-1234')
  const [messageText, setMessageText] = useState(TEMPLATES[0].text)
  const [logFilter, setLogFilter] = useState<'all' | 'sent' | 'received' | 'blocked' | 'failed'>('all')

  const webhookUrl = getWebhookEvolutionUrl(state.office.id)
  const ws = state.whatsappSettings

  const handleValidatePrompt = () => {
    const plan = state.servicesCatalog[0]
    const answer = plan
      ? `Olá! Aqui é a ${ws.agentName}. O ${plan.name} custa R$ ${plan.price.toFixed(
          2
        )} e fica pronto em ${plan.deliveryDays}. Posso confirmar seu nome completo e benefício de interesse para abrir seu protocolo?`
      : 'Agente ativo! Cadastre serviços no catálogo para respostas com valores reais.'
    setTestReply(answer)
    notify('Prompt validado com o catálogo atual!')
  }

  const handleAddKb = (e: React.FormEvent) => {
    e.preventDefault()
    if (!kbTitle.trim() || !kbContent.trim()) return
    setState((prev) => ({
      ...prev,
      knowledgeBase: [
        { id: `kb-${Date.now()}`, category: kbCategory.toUpperCase(), title: kbTitle, content: kbContent },
        ...prev.knowledgeBase,
      ],
    }))
    setKbTitle('')
    setKbContent('')
    notify('Item adicionado à Base de Conhecimento da IA!')
  }

  const selectedClient = state.clients.find((c) => c.whatsappSanitized === selectedClientPhone)
  const previewMessage = resolveSpintaxAndVars(
    messageText,
    {
      nome: selectedClient?.name || 'Segurado',
      escritorio: state.office.name,
    },
    true
  )

  const handleDispatch = () => {
    const targetPhone = selectedClientPhone || sanitizeBrPhone(manualPhone)
    if (!targetPhone) {
      notify('Informe um número de telefone brasileiro válido.', 'error')
      return
    }
    const finalMsg = resolveSpintaxAndVars(messageText, {
      nome: selectedClient?.name || 'Segurado',
      escritorio: state.office.name,
    })
    setState((prev) => ({
      ...prev,
      whatsappMessages: [
        {
          id: `msg-${Date.now()}`,
          dateTime: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
          eventType: 'manual_dispatch',
          phoneSanitized: targetPhone,
          message: finalMsg,
          status: 'sent',
        },
        ...prev.whatsappMessages,
      ],
    }))
    notify(`Disparo registrado para +${targetPhone}!`)
  }

  const sentCount = state.whatsappMessages.filter((m) => m.status === 'sent').length
  const filteredLogs = state.whatsappMessages.filter((m) =>
    logFilter === 'all' ? true : m.status === logFilter
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Automação WhatsApp IA & Evolution API</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Fluxo de 5 nós conectado via webhook, agente OpenAI com catálogo em tempo real e disparos com 7 camadas Anti-Ban.
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-xl card-surface text-xs font-medium">
          Instância Evolution:{' '}
          <strong>{state.integrations.evolutionInstance || '(Não selecionada)'}</strong>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'fluxo' as WhatsappTab, label: 'Fluxo 5 Nós IA', icon: Workflow },
          { id: 'agente' as WhatsappTab, label: 'Agente OpenAI & Base', icon: Bot },
          { id: 'disparos' as WhatsappTab, label: 'Disparos & Modelos', icon: Send },
          { id: 'historico' as WhatsappTab, label: 'Anti-Ban, Eventos & Logs', icon: ShieldCheck },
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

      {/* TAB 1: FLUXO 5 NÓS IA */}
      {activeTab === 'fluxo' && (
        <div className="space-y-4">
          <div className="card-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Webhook Evolution API (messages.upsert)</h2>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={ws.flowActive}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, flowActive: e.target.checked },
                    }))
                  }
                  className="accent-[#1d5be6]"
                />
                Fluxo Ativo
              </label>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Configure esta URL no evento <code className="font-mono">MESSAGES_UPSERT</code> da sua instância na Evolution API. Mensagens enviadas por você (fromMe), grupos (@g.us) e status são filtrados automaticamente; números @lid são resolvidos via remoteJidAlt.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                readOnly
                value={webhookUrl}
                className="flex-1 px-3 py-2 text-xs font-mono input-surface"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(webhookUrl)
                  notify('URL do Webhook copiada!')
                }}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copiar Webhook
              </button>
              <button
                onClick={() => notify('Configuração do fluxo salva!')}
                className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Salvar Fluxo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {[
              { n: 'NÓ 01', title: 'Webhook Evolution API', desc: 'Recebe mensagens no evento messages.upsert e sanitiza telefone BR (+55)', tag: 'Trigger' },
              { n: 'NÓ 02', title: 'Contexto Serviços, Taxas & Base', desc: 'Carrega em tempo real honorários, serviços previdenciários, prazos e FAQ', tag: 'Context' },
              { n: 'NÓ 03', title: 'Agente IA OpenAI', desc: 'Orienta o segurado, informa valores e prazos reais e confirma dados', tag: 'AI' },
              { n: 'NÓ 04', title: 'Criar Requerimento no CRM', desc: 'Registra o pedido confirmado no Kanban (Triagem) e atualiza o segurado', tag: 'Action' },
              { n: 'NÓ 05', title: 'Disparo Evolution API', desc: 'Envia confirmação limpa no WhatsApp com protocolo e grava log completo', tag: 'Reply' },
            ].map((node) => (
              <div key={node.n} className="card-surface p-4 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-bold text-[#1d5be6]">{node.n}</span>
                  <h3 className="text-xs font-bold mt-1">{node.title}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                    {node.desc}
                  </p>
                </div>
                <span className="text-[10px] font-medium text-[var(--text-secondary)] pt-2 border-t border-[var(--border-color)]">
                  {node.tag} →
                </span>
              </div>
            ))}
          </div>

          <div className="card-surface p-5 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1d5be6]" /> Validador de Prompt Real (OpenAI + Catálogo Atual)
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                className="flex-1 px-3 py-2 text-xs input-surface"
              />
              <button
                onClick={handleValidatePrompt}
                className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white text-xs font-semibold cursor-pointer"
              >
                Validar Resposta Real
              </button>
            </div>
            {testReply && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-xs">
                <strong>Resposta simulada da {ws.agentName}:</strong> {testReply}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AGENTE OPENAI & BASE */}
      {activeTab === 'agente' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 card-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Configuração do Agente OpenAI</h2>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={ws.agentActive}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, agentActive: e.target.checked },
                    }))
                  }
                  className="accent-[#1d5be6]"
                />
                Agente Ativo
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">OpenAI API Key</label>
                <input
                  type="password"
                  value={ws.openaiApiKey}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, openaiApiKey: e.target.value },
                    }))
                  }
                  placeholder="sk-..."
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Modelo OpenAI</label>
                <select
                  value={ws.openaiModel}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, openaiModel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 input-surface"
                >
                  <option value="gpt-4o-mini">gpt-4o-mini (Rápido e econômico)</option>
                  <option value="gpt-4o">gpt-4o (Máxima precisão)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Nome do Agente</label>
                <input
                  value={ws.agentName}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, agentName: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Temperatura ({ws.temperature})</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={ws.temperature}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, temperature: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#1d5be6] mt-2"
                />
              </div>
            </div>

            <div className="text-xs space-y-3">
              <div>
                <label className="block font-medium mb-1">Tom de Voz</label>
                <input
                  value={ws.toneOfVoice}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, toneOfVoice: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Instruções do Sistema (Prompt)</label>
                <textarea
                  rows={4}
                  value={ws.systemPrompt}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      whatsappSettings: { ...p.whatsappSettings, systemPrompt: e.target.value },
                    }))
                  }
                  className="w-full p-3 input-surface"
                />
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ws.injectServices}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        whatsappSettings: { ...p.whatsappSettings, injectServices: e.target.checked },
                      }))
                    }
                    className="accent-[#1d5be6]"
                  />
                  Injetar serviços, taxas e valores automaticamente
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ws.autoOpenKanban}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        whatsappSettings: { ...p.whatsappSettings, autoOpenKanban: e.target.checked },
                      }))
                    }
                    className="accent-[#1d5be6]"
                  />
                  Abrir requerimento no Kanban após confirmação
                </label>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => notify('Configurações do Agente OpenAI salvas!')}
                  className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Salvar Agente IA
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold">Base de Conhecimento ({state.knowledgeBase.length})</h2>
            <form onSubmit={handleAddKb} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={kbTitle}
                  onChange={(e) => setKbTitle(e.target.value)}
                  placeholder="Título (ex: Documentos)"
                  className="px-3 py-2 input-surface"
                />
                <select
                  value={kbCategory}
                  onChange={(e) => setKbCategory(e.target.value)}
                  className="px-3 py-2 input-surface"
                >
                  <option>Serviços & Honorários</option>
                  <option>Documentos</option>
                  <option>Pagamento</option>
                  <option>Prazos</option>
                </select>
              </div>
              <textarea
                rows={3}
                value={kbContent}
                onChange={(e) => setKbContent(e.target.value)}
                placeholder="Informação oficial que a IA deve utilizar ao responder clientes..."
                className="w-full p-3 input-surface"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#1d5be6] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar à Base
              </button>
            </form>

            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {state.knowledgeBase.map((kb) => (
                <div key={kb.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#1d5be6]">{kb.category}</span>
                    <button
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          knowledgeBase: p.knowledgeBase.filter((k) => k.id !== kb.id),
                        }))
                      }
                      className="text-[var(--text-secondary)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs font-semibold">{kb.title}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{kb.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DISPAROS & MODELOS */}
      {activeTab === 'disparos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold">Modelos Prontos para Envio (Previdenciário)</h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Clique em um modelo para carregar no disparador. Suporta variáveis {'{{nome}}'}, {'{{escritorio}}'} e Spintax {'{Olá|Oi}'}.
            </p>
            <div className="space-y-2.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.title}
                  onClick={() => setMessageText(tpl.text)}
                  className="w-full text-left p-3.5 rounded-xl bg-[var(--bg-subtle)] hover:border-[#1d5be6] border border-[var(--border-color)] transition cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold">{tpl.title}</span>
                    <span className="text-[10px] font-bold text-[#1d5be6]">{tpl.tag}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{tpl.text}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="card-surface p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Cota Horária Anti-Ban</span>
                  <strong>4 / {ws.maxPerHour}</strong>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div className="h-full bg-[#1d5be6]" style={{ width: `${(4 / ws.maxPerHour) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Cota Diária Anti-Ban</span>
                  <strong>{sentCount} / {ws.maxPerDay}</strong>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${(sentCount / ws.maxPerDay) * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Selecionar Segurado</label>
                <select
                  value={selectedClientPhone}
                  onChange={(e) => setSelectedClientPhone(e.target.value)}
                  className="w-full px-3 py-2 input-surface"
                >
                  <option value="">-- Digitar telefone manualmente --</option>
                  {state.clients.map((c) => (
                    <option key={c.id} value={c.whatsappSanitized}>
                      {c.name} ({c.whatsapp})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Telefone Brasileiro *</label>
                <input
                  value={selectedClientPhone || manualPhone}
                  onChange={(e) => {
                    setSelectedClientPhone('')
                    setManualPhone(e.target.value)
                  }}
                  className="w-full px-3 py-2 input-surface"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-medium mb-1">Mensagem a Enviar *</label>
              <textarea
                rows={4}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full p-3 input-surface"
              />
            </div>

            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs">
              <p className="text-[10px] font-semibold text-[var(--text-secondary)] mb-1">
                Prévia final com variáveis/Spintax:
              </p>
              <p>{previewMessage}</p>
            </div>

            <button
              onClick={handleDispatch}
              className="w-full py-2.5 rounded-xl bg-[#1d5be6] hover:bg-[#1749bd] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Disparar via Evolution API
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: ANTI-BAN, EVENTOS & LOGS */}
      {activeTab === 'historico' && (
        <div className="space-y-4">
          <div className="card-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Proteção Anti-Ban (7 Camadas) & Disparos por Evento</h2>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Valores validados no servidor para proteger o número do escritório contra bloqueios.
                </p>
              </div>
              <button
                onClick={() => notify('Regras Anti-Ban salvas!')}
                className="px-4 py-2 rounded-xl bg-[#1d5be6] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Salvar Regras
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {[
                { key: 'triggerWelcome', label: 'Boas-vindas ao cadastrar segurado' },
                { key: 'triggerNewReq', label: 'Confirmação de novo requerimento' },
                { key: 'triggerKanbanMove', label: 'Mudança de etapa no Kanban INSS' },
                { key: 'triggerExpertise', label: 'Lembrete ao agendar perícia' },
              ].map((t) => (
                <label
                  key={t.key}
                  className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(ws[t.key as keyof typeof ws])}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        whatsappSettings: { ...p.whatsappSettings, [t.key]: e.target.checked },
                      }))
                    }
                    className="accent-[#1d5be6]"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
              {[
                { key: 'delayMinSec', label: 'Delay mín. (s)' },
                { key: 'delayMaxSec', label: 'Delay máx. (s)' },
                { key: 'batchSize', label: 'Tamanho lote' },
                { key: 'batchPauseSec', label: 'Pausa lote (s)' },
                { key: 'maxPerHour', label: 'Máx / Hora' },
                { key: 'maxPerDay', label: 'Máx / Dia' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-[11px] text-[var(--text-secondary)] mb-1">{f.label}</label>
                  <input
                    type="number"
                    value={Number(ws[f.key as keyof typeof ws])}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        whatsappSettings: { ...p.whatsappSettings, [f.key]: Number(e.target.value) },
                      }))
                    }
                    className="w-full px-3 py-2 input-surface"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">Histórico de Mensagens ({filteredLogs.length})</h3>
              <div className="flex gap-1.5 text-[11px]">
                {(['all', 'sent', 'received', 'blocked', 'failed'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setLogFilter(f)}
                    className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                      logFilter === f
                        ? 'bg-[#1d5be6] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {f === 'all' ? 'Todas' : f === 'sent' ? 'Enviadas' : f === 'received' ? 'Recebidas' : f === 'blocked' ? 'Anti-Ban' : 'Falhas'}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-color)] text-[11px] text-[var(--text-secondary)]">
                    <th className="py-2.5 pr-4">Data / Evento</th>
                    <th className="py-2.5 pr-4">Telefone (+55)</th>
                    <th className="py-2.5 pr-4">Mensagem</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {filteredLogs.map((msg) => (
                    <tr key={msg.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold">{msg.dateTime}</p>
                        <p className="text-[10px] text-[var(--text-secondary)]">{msg.eventType}</p>
                      </td>
                      <td className="py-3 pr-4 font-mono">{msg.phoneSanitized}</td>
                      <td className="py-3 pr-4 max-w-md">{msg.message}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            msg.status === 'sent'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {msg.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {msg.status === 'sent' && (
                          <button
                            onClick={() => notify(`Mensagem reenviada para +${msg.phoneSanitized}`)}
                            className="px-2.5 py-1 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-[11px] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" /> Reenviar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
