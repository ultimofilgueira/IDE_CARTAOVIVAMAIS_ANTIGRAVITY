// Declaração global para Deno (Edge Function)
declare const Deno: any;

// @ts-ignore - Deno imports
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
// @ts-ignore - Deno imports
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // @ts-ignore - Deno runtime
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const event = await req.json()
        console.log('Webhook recebido:', event)

        // Processar eventos do Asaas
        switch (event.event) {
            case 'PAYMENT_RECEIVED':
            case 'PAYMENT_CONFIRMED':
                // Pagamento confirmado - ativar assinatura
                await handlePaymentReceived(supabase, event)
                break

            case 'PAYMENT_OVERDUE':
                // Pagamento atrasado - desativar assinatura
                await handlePaymentOverdue(supabase, event)
                break

            case 'PAYMENT_CREATED':
                // Pagamento criado - criar fatura
                await handlePaymentCreated(supabase, event)
                break

            default:
                console.log('Evento não tratado:', event.event)
        }

        return new Response(
            JSON.stringify({ success: true }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            }
        )
    } catch (error) {
        console.error('Erro no webhook:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500
            }
        )
    }
})

async function handlePaymentReceived(supabase: any, event: any) {
    const customerId = event.payment.customer

    // Buscar usuário pelo asaas_customer_id
    const { data: users } = await supabase
        .from('users')
        .select('id')
        .eq('asaas_customer_id', customerId)
        .single()

    if (!users) {
        console.error('Usuário não encontrado para customer:', customerId)
        return
    }

    // Atualizar status para ACTIVE
    await supabase
        .from('users')
        .update({
            status: 'ACTIVE',
            updated_at: new Date().toISOString()
        })
        .eq('asaas_customer_id', customerId)

    // Criar/atualizar fatura
    await supabase
        .from('invoices')
        .upsert({
            user_id: users.id,
            amount: event.payment.value,
            status: 'PAID',
            asaas_payment_id: event.payment.id,
            description: event.payment.description || 'Pagamento Cartão Viva Mais',
            date: new Date(event.payment.paymentDate || event.payment.dueDate).toISOString()
        })

    console.log('✅ Pagamento confirmado para usuário:', users.id)
}

async function handlePaymentOverdue(supabase: any, event: any) {
    const customerId = event.payment.customer

    // Atualizar status para INACTIVE
    await supabase
        .from('users')
        .update({
            status: 'INACTIVE',
            updated_at: new Date().toISOString()
        })
        .eq('asaas_customer_id', customerId)

    console.log('⚠️ Pagamento atrasado para customer:', customerId)
}

async function handlePaymentCreated(supabase: any, event: any) {
    const customerId = event.payment.customer

    // Buscar usuário
    const { data: users } = await supabase
        .from('users')
        .select('id')
        .eq('asaas_customer_id', customerId)
        .single()

    if (!users) return

    // Criar fatura pendente
    await supabase
        .from('invoices')
        .insert({
            user_id: users.id,
            amount: event.payment.value,
            status: 'PENDING',
            asaas_payment_id: event.payment.id,
            description: event.payment.description || 'Pagamento Cartão Viva Mais',
            date: new Date(event.payment.dueDate).toISOString()
        })

    console.log('📄 Fatura criada para usuário:', users.id)
}
