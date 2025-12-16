import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase - Projeto: CARTAO VIVA MAIS
const supabaseUrl = 'https://jtpipbsrloqwrgpdaboj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp0cGlwYnNybG9xd3JncGRhYm9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTU0OTIsImV4cCI6MjA4MTQ3MTQ5Mn0.hiXGISIiDnzb6EHIrH80-VmkJ9vBSG5oixdwpqYgUjo';

// Cria o cliente Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
    }
});

// Log para confirmação em ambiente de desenvolvimento
if ((import.meta as any).env?.DEV) {
    console.log(`[Supabase] Conectado ao Projeto: CARTAO VIVA MAIS`);
    console.log(`[Supabase] URL: ${supabaseUrl}`);
}
