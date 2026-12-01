// Supabase Edge Function: prevora-webhook-evolution
// Deploy: supabase functions deploy prevora-webhook-evolution
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function sanitizeBrPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  return digits.startsWith('55') ? digits : `55${digits}`
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const url = new URL(req.url)
    const tenantId = url.searchParams.get('tenant')
    if (!tenantId) {
      return new Response(JSON.stringify({ error: 'Missing tenant parameter' }), { status: 400, headers: corsHeaders })
    }

    const payload = await req.json()
    const data = payload?.data
    if (!data || data?.key?.fromMe) {
      return new Response(JSON.stringify({ ignored: 'fromMe or empty' }), { status: 200, headers: corsHeaders })
    }

    const remoteJid: string = data?.key?.remoteJid || ''
    if (remoteJid.endsWith('@g.us') || remoteJid === 'status@broadcast') {
      return new Response(JSON.stringify({ ignored: 'group or status' }), { status: 200, headers: corsHeaders })
    }

    // NÓ 01: Resolver @lid via remoteJidAlt e sanitizar +55
    const resolvedJid = remoteJid.endsWith('@lid') && data?.key?.remoteJidAlt
      ? data.key.remoteJidAlt
      : remoteJid
    const phoneSanitized = sanitizeBrPhone(resolvedJid.split('@')[0])
    const incomingText =
      data?.message?.conversation ||
      data?.message?.extendedTextMessage?.text ||
      ''

    if (!incomingText) {
      return new Response(JSON.stringify({ ignored: 'no text' }), { status: 200, headers: corsHeaders })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Registrar mensagem recebida
    await supabase.from('whatsapp_messages').insert({
      office_id: tenantId,
      event_type: 'inbound_webhook',
      phone_sanitized: phoneSanitized,
      message_text: incomingText,
      status: 'received',
    })

    // NÓ 02: Carregar configurações, serviços e base de conhecimento
    const [{ data: settings }, { data: services }, { data: kb }] = await Promise.all([
      supabase.from('whatsapp_settings').select('*').eq('office_id', tenantId).single(),
      supabase.from('services_catalog').select('*').eq('office_id', tenantId).eq('active', true),
      supabase.from('knowledge_base').select('*').eq('office_id', tenantId),
    ])

    if (!settings?.flow_active || !settings?.agent_active) {
      return new Response(JSON.stringify({ status: 'flow_inactive' }), { status: 200, headers: corsHeaders })
    }

    // NÓ 03: Agente IA OpenAI (com chave configurada no ambiente ou no registro)
    const openAiKey = Deno.env.get('OPENAI_API_KEY') || settings.openai_api_key_encrypted
    let aiReply = 'Olá! Recebemos sua mensagem. Nossa equipe previdenciária retornará em breve.'

    if (openAiKey) {
      const servicesCtx = (services || []).map((s: any) => `- ${s.name}: R$ ${s.price} (${s.delivery_days})`).join('\n')
      const kbCtx = (kb || []).map((k: any) => `[${k.category}] ${k.title}: ${k.content}`).join('\n')

      const systemContent = [
        settings.system_prompt || 'Você é especialista em triagem previdenciária.',
        `Tom de voz: ${settings.tone_of_voice}`,
        settings.inject_services ? `Catálogo de Serviços e Honorários:\n${servicesCtx}` : '',
        `Base de Conhecimento:\n${kbCtx}`,
      ].filter(Boolean).join('\n\n')

      const oaRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openAiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: settings.openai_model || 'gpt-4o-mini',
          temperature: Number(settings.temperature ?? 0.4),
          messages: [
            { role: 'system', content: systemContent },
            { role: 'user', content: incomingText },
          ],
        }),
      })
      const oaJson = await oaRes.json()
      aiReply = oaJson?.choices?.[0]?.message?.content || aiReply
    }

    // NÓ 04 & NÓ 05: Gravar log de resposta
    await supabase.from('whatsapp_messages').insert({
      office_id: tenantId,
      event_type: 'ai_reply',
      phone_sanitized: phoneSanitized,
      message_text: aiReply,
      status: 'sent',
    })

    return new Response(JSON.stringify({ ok: true, phone: phoneSanitized, reply: aiReply }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders })
  }
})
