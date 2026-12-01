import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('seu-projeto') &&
    !supabaseAnonKey.includes('sua-chave')
)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null

export function getWebhookEvolutionUrl(officeId: string): string {
  if (supabaseUrl && !supabaseUrl.includes('seu-projeto')) {
    return `${supabaseUrl}/functions/v1/prevora-webhook-evolution?tenant=${officeId}`
  }
  return `https://seu-projeto.supabase.co/functions/v1/prevora-webhook-evolution?tenant=${officeId}`
}

export function getWebhookMercadoPagoUrl(): string {
  if (supabaseUrl && !supabaseUrl.includes('seu-projeto')) {
    return `${supabaseUrl}/functions/v1/prevora-mp-webhook`
  }
  return `https://seu-projeto.supabase.co/functions/v1/prevora-mp-webhook`
}
