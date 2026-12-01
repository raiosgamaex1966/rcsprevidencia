import { Building2, Calculator, MessageSquareMore, QrCode, Mail, FolderKanban } from 'lucide-react'
import type { NavSection } from '../types'

export function GuiaPage({ onNavigate }: { onNavigate: (s: NavSection) => void }) {
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="card-surface p-6 space-y-2">
        <span className="px-2.5 py-1 rounded-full bg-[#eef4ff] text-[#1d5be6] text-[11px] font-bold">
          RCS Previ · Guia Interativo
        </span>
        <h1 className="text-2xl font-bold tracking-tight pt-1">
          Domine todo o fluxo do seu escritório previdenciário no RCS Previ
        </h1>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Este guia rápido apresenta cada módulo real da plataforma: desde o primeiro cadastro de segurado e análise de extrato CNIS até a automação WhatsApp IA de 5 nós (Evolution API + OpenAI), servidor SMTP próprio e recebimento de honorários via PIX oficial do Mercado Pago.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            icon: Building2,
            title: '1. Escritório Limpo & Demonstração',
            desc: 'Ao criar sua conta, seu ambiente nasce 100% limpo. Use o Modo Demonstração apenas para explorar exemplos.',
            action: () => onNavigate('visao-geral'),
            btn: 'Ir para Visão Geral',
          },
          {
            icon: Calculator,
            title: '2. CNIS & Regras EC 103/2019',
            desc: 'Importe vínculos, identifique pendências (PEXT, PREC-MENOR-MIN) e compare todas as regras de transição previdenciária.',
            action: () => onNavigate('cnis'),
            btn: 'Abrir CNIS & Cálculos',
          },
          {
            icon: MessageSquareMore,
            title: '3. WhatsApp IA (5 Nós) & Anti-Ban',
            desc: 'Fluxo de 5 nós conectado ao catálogo de honorários com sanitização +55 e 7 camadas de proteção.',
            action: () => onNavigate('whatsapp'),
            btn: 'Configurar WhatsApp IA',
          },
          {
            icon: QrCode,
            title: '4. PIX Mercado Pago Real',
            desc: 'QR Code oficial do Mercado Pago com validação Nome + Sobrenome, CPF módulo 11 e conciliação via webhook HMAC.',
            action: () => onNavigate('honorarios'),
            btn: 'Abrir Honorários & PIX',
          },
          {
            icon: Mail,
            title: '5. Servidor SMTP & Entrega de Relatórios',
            desc: 'Configure Host, Porta (587 TLS ou 465 SSL) e personalize o modelo HTML com preview isolado seguro.',
            action: () => onNavigate('configuracoes'),
            btn: 'Configurar SMTP',
          },
          {
            icon: FolderKanban,
            title: '6. Kanban INSS, Perícias & Cofre',
            desc: 'Acompanhe requerimentos, checklists de perícias e envie documentos para o cofre seguro no Supabase Storage.',
            action: () => onNavigate('requerimentos'),
            btn: 'Abrir Requerimentos',
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div key={card.title} className="card-surface p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#eef4ff] text-[#1d5be6] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold">{card.title}</h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
              </div>
              <button
                onClick={card.action}
                className="self-start text-xs font-semibold text-[#1d5be6] hover:underline cursor-pointer"
              >
                {card.btn} →
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
