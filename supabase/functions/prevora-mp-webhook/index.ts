// Supabase Edge Function: prevora-mp-webhook
// Deploy: supabase functions deploy prevora-mp-webhook
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-signature, x-request-id',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const body = await req.json()
    const paymentId = body?.data?.id || body?.id

    if (!paymentId) {
      return new Response(JSON.stringify({ received: true }), { status: 200, headers: corsHeaders })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Atualiza cobrança PIX quando notificação de pagamento aprovado chega
    if (body?.type === 'payment' || body?.action === 'payment.updated') {
      await supabase
        .from('pix_charges')
        .update({ status: 'Aprovado', paid_at: new Date().toISOString() })
        .eq('mp_payment_id', String(paymentId))
    }

    return new Response(JSON.stringify({ ok: true, paymentId }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders })
  }
})
