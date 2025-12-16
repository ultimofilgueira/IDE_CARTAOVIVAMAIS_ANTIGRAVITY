import { LoginCredentials, User, UserRole, SubscriptionStatus } from '../types';
import { supabase } from '../supabaseConfig';

export const supabaseAuthService = {
    login: async (credentials: LoginCredentials): Promise<User> => {
        try {
            // 1. Autenticar no Supabase Auth
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email: credentials.email,
                password: credentials.password || '',
            });

            if (authError) throw authError;
            if (!data.user) throw new Error('Falha na autenticação');

            const uid = data.user.id;

            // 2. Buscar dados adicionais na tabela users
            const { data: userData, error: userError } = await supabase
                .from('users')
                .select('*')
                .eq('id', uid)
                .single();

            if (userError || !userData) {
                throw new Error('Conta encontrada, mas o perfil de usuário não existe no banco de dados.');
            }

            // --- SUPER ADMIN AUTO-PROMOTE ---
            if (userData.email === 'ultimocampos@gmail.com' && userData.role !== UserRole.ADMIN) {
                console.log("⚡ Super Admin detectado. Atualizando permissões...");
                userData.role = UserRole.ADMIN;
                await supabase
                    .from('users')
                    .update({ role: UserRole.ADMIN })
                    .eq('id', uid);
            }

            // 3. Verificar Role (se solicitado)
            if (credentials.role && userData.role !== credentials.role) {
                if (userData.role === UserRole.ADMIN) {
                    // Admin pode acessar tudo
                } else {
                    throw new Error(`Esta conta não possui perfil de ${credentials.role}`);
                }
            }

            return userData as User;
        } catch (error: any) {
            console.error("Login Service Error:", error);

            const errorMessage = error.message || '';

            if (errorMessage.includes('Invalid login credentials')) {
                throw new Error('Email ou senha incorretos.');
            }

            if (errorMessage.includes('Email not confirmed')) {
                throw new Error('Por favor, confirme seu email antes de fazer login.');
            }

            if (errorMessage.includes('Too many requests')) {
                throw new Error('Muitas tentativas falhas. Tente novamente mais tarde.');
            }

            throw new Error(errorMessage || 'Erro desconhecido ao realizar login.');
        }
    },

    register: async (userData: Partial<User>, password: string): Promise<User> => {
        try {
            // 1. Criar usuário no Supabase Auth
            const { data, error: authError } = await supabase.auth.signUp({
                email: userData.email!,
                password: password,
            });

            if (authError) throw authError;
            if (!data.user) throw new Error('Falha ao criar conta');

            const uid = data.user.id;

            // 2. Preparar objeto do usuário
            const newUser: any = {
                id: uid,
                name: userData.name || 'Usuário',
                email: userData.email!,
                cpf: userData.cpf || '',
                role: userData.email === 'ultimocampos@gmail.com' ? UserRole.ADMIN : UserRole.CLIENT, // Super Admin Auto-Promote
                status: SubscriptionStatus.INACTIVE,
                photo_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || 'User')}&background=random`,
                created_at: new Date().toISOString()
            };

            // 3. Salvar na tabela users
            const { error: insertError } = await supabase
                .from('users')
                .insert([newUser]);

            if (insertError) throw insertError;

            return newUser;
        } catch (error: any) {
            console.error("Register Error:", error);

            if (error.message?.includes('already registered')) {
                throw new Error('Este email já está em uso. Tente fazer login.');
            }

            if (error.message?.includes('Password should be')) {
                throw new Error('A senha deve ter pelo menos 6 caracteres.');
            }

            throw new Error(error.message || 'Erro ao criar conta. Tente novamente.');
        }
    },

    logout: async (): Promise<void> => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error('Erro ao fazer logout:', error);
        }
    },

    getUserByCpf: async (cpf: string): Promise<User | null> => {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('cpf', cpf)
            .single();

        if (error || !data) {
            return null;
        }

        return data as User;
    },

    // Função para obter o usuário atual da sessão
    getCurrentUser: async (): Promise<User | null> => {
        const { data } = await supabase.auth.getUser();

        if (!data.user) return null;

        const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single();

        return userData as User | null;
    }
};
