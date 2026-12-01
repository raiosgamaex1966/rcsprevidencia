-- =============================================================================
-- PREVORA / RCS PREVIDÊNCIA - Schema Inicial Supabase (PostgreSQL + RLS)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Escritórios (Tenants)
CREATE TABLE IF NOT EXISTS offices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Mendes & Cavalcanti Previdenciário',
  cnpj_oab TEXT DEFAULT 'OAB/SP 41.298 · CNPJ 38.412.900/0001-74',
  city_uf TEXT DEFAULT 'São Paulo — SP',
  email TEXT DEFAULT 'contato@mendescavalcanti.adv.br',
  whatsapp_main TEXT DEFAULT '(11) 99420-8810',
  business_hours TEXT DEFAULT 'Seg a Sex · 08h30 às 18h30',
  address TEXT DEFAULT 'Av. Paulista, 1374 · Conj. 1102 — Bela Vista, São Paulo/SP',
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  gsap_intensity TEXT NOT NULL DEFAULT 'padrao' CHECK (gsap_intensity IN ('sutil', 'padrao', 'expressivo')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Segurados (Clientes)
CREATE TABLE IF NOT EXISTS insured_clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  city TEXT,
  cpf TEXT NOT NULL,
  nit TEXT,
  whatsapp TEXT NOT NULL,
  whatsapp_sanitized TEXT NOT NULL,
  target_benefit TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Análises CNIS & Planejamento Previdenciário
CREATE TABLE IF NOT EXISTS cnis_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  client_id UUID REFERENCES insured_clients(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  raw_text TEXT,
  links_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  pending_issues_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_months INTEGER NOT NULL DEFAULT 0,
  links_count INTEGER NOT NULL DEFAULT 0,
  average_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
  best_rule TEXT,
  projected_rmi NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Requerimentos (Kanban INSS)
CREATE TABLE IF NOT EXISTS requirements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  client_id UUID REFERENCES insured_clients(id) ON DELETE SET NULL,
  protocol_code TEXT NOT NULL,
  client_name TEXT NOT NULL,
  benefit_name TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'triagem' CHECK (stage IN ('triagem', 'analise_cnis', 'protocolado', 'pericia_exigencia', 'concedido')),
  fees_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  estimated_rmi NUMERIC(12,2) NOT NULL DEFAULT 0,
  nb TEXT,
  origin_whatsapp_ia BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Perícias & Prazos
CREATE TABLE IF NOT EXISTS expertises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  client_id UUID REFERENCES insured_clients(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  expertise_type TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  location_aps TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Agendada' CHECK (status IN ('Agendada', 'Laudo Pendente', 'Concluída')),
  checklist_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Documentos & Mídias (Cofre)
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  client_id UUID REFERENCES insured_clients(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_kb NUMERIC(10,1) NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pendente', 'Aprovado')),
  storage_path TEXT,
  uploaded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Configurações WhatsApp IA & Anti-Ban
CREATE TABLE IF NOT EXISTS whatsapp_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID UNIQUE NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  flow_active BOOLEAN NOT NULL DEFAULT TRUE,
  agent_active BOOLEAN NOT NULL DEFAULT TRUE,
  openai_api_key_encrypted TEXT,
  openai_model TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  agent_name TEXT NOT NULL DEFAULT 'Clara · Especialista Previdenciária',
  temperature NUMERIC(3,2) NOT NULL DEFAULT 0.4,
  tone_of_voice TEXT DEFAULT 'Acolhedora, clara, objetiva e jurídica sem jargão excessivo',
  system_prompt TEXT,
  inject_services BOOLEAN NOT NULL DEFAULT TRUE,
  auto_open_kanban BOOLEAN NOT NULL DEFAULT TRUE,
  trigger_welcome BOOLEAN NOT NULL DEFAULT FALSE,
  trigger_new_req BOOLEAN NOT NULL DEFAULT TRUE,
  trigger_kanban_move BOOLEAN NOT NULL DEFAULT TRUE,
  trigger_expertise BOOLEAN NOT NULL DEFAULT TRUE,
  delay_min_sec INTEGER NOT NULL DEFAULT 8,
  delay_max_sec INTEGER NOT NULL DEFAULT 18,
  batch_size INTEGER NOT NULL DEFAULT 10,
  batch_pause_sec INTEGER NOT NULL DEFAULT 45,
  max_per_hour INTEGER NOT NULL DEFAULT 35,
  max_per_day INTEGER NOT NULL DEFAULT 120,
  quiet_hours BOOLEAN NOT NULL DEFAULT TRUE,
  simulate_typing BOOLEAN NOT NULL DEFAULT TRUE,
  spintax_variation BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Base de Conhecimento (FAQ / IA)
CREATE TABLE IF NOT EXISTS knowledge_base (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Histórico de Mensagens WhatsApp
CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  phone_sanitized TEXT NOT NULL,
  message_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'received', 'blocked', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Catálogo de Serviços & Valores
CREATE TABLE IF NOT EXISTS services_catalog (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  delivery_days TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Cobranças PIX (Mercado Pago)
CREATE TABLE IF NOT EXISTS pix_charges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  requirement_id UUID REFERENCES requirements(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  mp_payment_id TEXT,
  payer_name TEXT NOT NULL,
  payer_email TEXT NOT NULL,
  payer_cpf TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Aguardando' CHECK (status IN ('Aguardando', 'Aprovado', 'Cancelado')),
  qr_code TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Integrações (Evolution API, SMTP, Mercado Pago) - Credenciais criptografadas via Edge Function
CREATE TABLE IF NOT EXISTS office_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID UNIQUE NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  evolution_base_url TEXT,
  evolution_api_key_encrypted TEXT,
  evolution_instance TEXT,
  smtp_host TEXT,
  smtp_port INTEGER DEFAULT 587,
  smtp_user TEXT,
  smtp_pass_encrypted TEXT,
  smtp_encryption TEXT DEFAULT 'TLS',
  smtp_from_email TEXT,
  smtp_from_name TEXT,
  smtp_template_subject TEXT DEFAULT 'Acesso ao seu Planejamento Previdenciário',
  smtp_template_html TEXT,
  mp_active BOOLEAN NOT NULL DEFAULT FALSE,
  mp_environment TEXT DEFAULT 'sandbox' CHECK (mp_environment IN ('sandbox', 'production')),
  mp_public_key TEXT,
  mp_access_token_encrypted TEXT,
  mp_webhook_secret_encrypted TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
ALTER TABLE offices ENABLE ROW LEVEL SECURITY;
ALTER TABLE insured_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE cnis_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE expertises ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE services_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE pix_charges ENABLE ROW LEVEL SECURITY;
ALTER TABLE office_integrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own offices" ON offices
  FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Users manage own insured_clients" ON insured_clients
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own cnis_analyses" ON cnis_analyses
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own requirements" ON requirements
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own expertises" ON expertises
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own documents" ON documents
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own whatsapp_settings" ON whatsapp_settings
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own knowledge_base" ON knowledge_base
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own whatsapp_messages" ON whatsapp_messages
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own services_catalog" ON services_catalog
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own pix_charges" ON pix_charges
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

CREATE POLICY "Users manage own office_integrations" ON office_integrations
  FOR ALL USING (office_id IN (SELECT id FROM offices WHERE owner_id = auth.uid()));

-- Bucket para Cofre de Documentos (Supabase Storage)
INSERT INTO storage.buckets (id, name, public)
VALUES ('prevora-vault', 'prevora-vault', false)
ON CONFLICT (id) DO NOTHING;
