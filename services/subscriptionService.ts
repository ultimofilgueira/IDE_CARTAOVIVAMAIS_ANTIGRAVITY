import { User, Plan, SubscriptionStatus, Invoice, UsageHistoryItem, AdminDashboardStats, Partner } from '../types';
import { MOCK_PLANS } from '../constants';
import { supabase } from '../supabaseConfig';

export const subscriptionService = {

  // --- PLANOS ---
  getPlans: async (): Promise<Plan[]> => {
    return MOCK_PLANS;
  },

  // --- ASSINATURAS ---

  cancel: async (user: User): Promise<User> => {
    if (!user.subscription) throw new Error("Sem assinatura ativa");

    const updatedData = {
      status: SubscriptionStatus.CANCELED,
      subscription: {
        ...user.subscription,
        cancelAtPeriodEnd: true
      },
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('users')
      .update(updatedData)
      .eq('id', user.id);

    if (error) throw error;

    return { ...user, ...updatedData };
  },

  reactivate: async (user: User): Promise<User> => {
    if (!user.subscription) throw new Error("Assinatura não encontrada");

    const now = new Date();
    let newPeriodEnd = user.subscription.currentPeriodEnd;

    if (new Date(user.subscription.currentPeriodEnd) < now) {
      const plan = MOCK_PLANS.find(p => p.id === user.subscription?.planId);
      const nextDate = new Date();
      if (plan?.interval === 'year') nextDate.setFullYear(nextDate.getFullYear() + 1);
      else nextDate.setMonth(nextDate.getMonth() + 1);
      newPeriodEnd = nextDate.toISOString();
    }

    const updatedData = {
      status: SubscriptionStatus.ACTIVE,
      subscription: {
        ...user.subscription,
        currentPeriodEnd: newPeriodEnd,
        cancelAtPeriodEnd: false
      },
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('users')
      .update(updatedData)
      .eq('id', user.id);

    if (error) throw error;

    return { ...user, ...updatedData };
  },

  // --- FATURAS ---

  getInvoices: async (userId: string): Promise<Invoice[]> => {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('Erro ao buscar faturas:', e);
      return [];
    }
  },

  // --- HISTÓRICO DE USO ---

  getUsageHistory: async (userId: string): Promise<UsageHistoryItem[]> => {
    try {
      const { data, error } = await supabase
        .from('usage_history')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (error) throw error;

      // Converter snake_case para camelCase
      return (data || []).map(item => ({
        id: item.id,
        partnerName: item.partner_name,
        serviceName: item.service_name,
        originalPrice: item.original_price,
        finalPrice: item.final_price,
        savedAmount: item.saved_amount,
        date: item.date
      }));
    } catch (e) {
      console.error('Erro ao buscar histórico:', e);
      return [];
    }
  },

  // --- PERFIL DO USUÁRIO ---

  updateUserProfile: async (user: User): Promise<User> => {
    const { error } = await supabase
      .from('users')
      .update({
        name: user.name,
        email: user.email,
        photo_url: user.photoUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (error) {
      console.error('Erro ao atualizar perfil:', error);
      throw new Error('Erro ao atualizar perfil');
    }

    return user;
  },

  // --- PARCEIROS ---

  getAllPartners: async (): Promise<Partner[]> => {
    try {
      const { data, error } = await supabase
        .from('partners')
        .select('*')
        .order('name');

      if (error) throw error;

      // Converter snake_case para camelCase
      return (data || []).map(p => ({
        id: p.id,
        name: p.name,
        specialties: p.specialties,
        address: p.address,
        discountPercentage: p.discount_percentage,
        services: p.services,
        whatsappNumber: p.whatsapp_number,
        imageUrl: p.image_url,
        gallery: p.gallery
      }));
    } catch (error) {
      console.error("Erro ao buscar parceiros:", error);
      return [];
    }
  },

  getPartnerProfile: async (partnerId: string): Promise<Partner> => {
    try {
      const { data, error } = await supabase
        .from('partners')
        .select('*')
        .eq('id', partnerId)
        .single();

      if (error) throw error;

      if (data) {
        return {
          id: data.id,
          name: data.name,
          specialties: data.specialties,
          address: data.address,
          discountPercentage: data.discount_percentage,
          services: data.services,
          whatsappNumber: data.whatsapp_number,
          imageUrl: data.image_url,
          gallery: data.gallery
        };
      } else {
        // Retornar parceiro vazio
        return {
          id: partnerId,
          name: '',
          specialties: [],
          address: '',
          discountPercentage: 0,
          services: [],
          whatsappNumber: '',
          imageUrl: '',
          gallery: []
        };
      }
    } catch (error) {
      console.error("Erro ao buscar perfil do parceiro:", error);
      throw error;
    }
  },

  updatePartnerProfile: async (
    partner: Partner,
    coverFile: File | null,
    galleryFiles: File[]
  ): Promise<Partner> => {
    try {
      let imageUrl = partner.imageUrl;
      let gallery = partner.gallery || [];

      // Upload da imagem de capa
      if (coverFile) {
        const fileName = `${partner.id || 'new'}_cover_${Date.now()}.${coverFile.name.split('.').pop()}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('partners')
          .upload(fileName, coverFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('partners')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      // Upload das imagens da galeria
      if (galleryFiles && galleryFiles.length > 0) {
        const uploadPromises = galleryFiles.map(async (file, idx) => {
          const fileName = `${partner.id || 'new'}_gallery_${Date.now()}_${idx}.${file.name.split('.').pop()}`;
          const { error: uploadError } = await supabase.storage
            .from('partners')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('partners')
            .getPublicUrl(fileName);

          return publicUrl;
        });

        const newUrls = await Promise.all(uploadPromises);
        gallery = [...gallery, ...newUrls];
      }

      // Salvar no banco
      const partnerData = {
        name: partner.name,
        specialties: partner.specialties,
        address: partner.address,
        discount_percentage: partner.discountPercentage,
        services: partner.services,
        whatsapp_number: partner.whatsappNumber,
        image_url: imageUrl,
        gallery: gallery,
        updated_at: new Date().toISOString()
      };

      let savedPartner;

      if (partner.id) {
        // Atualizar existente
        const { data, error } = await supabase
          .from('partners')
          .update(partnerData)
          .eq('id', partner.id)
          .select()
          .single();

        if (error) throw error;
        savedPartner = data;
      } else {
        // Criar novo
        const { data, error } = await supabase
          .from('partners')
          .insert([partnerData])
          .select()
          .single();

        if (error) throw error;
        savedPartner = data;
      }

      return {
        id: savedPartner.id,
        name: savedPartner.name,
        specialties: savedPartner.specialties,
        address: savedPartner.address,
        discountPercentage: savedPartner.discount_percentage,
        services: savedPartner.services,
        whatsappNumber: savedPartner.whatsapp_number,
        imageUrl: savedPartner.image_url,
        gallery: savedPartner.gallery
      };

    } catch (error: any) {
      console.error("Erro ao salvar parceiro:", error);
      throw error;
    }
  },

  deletePartner: async (partnerId: string): Promise<void> => {
    try {
      const { error } = await supabase
        .from('partners')
        .delete()
        .eq('id', partnerId);

      if (error) throw error;
    } catch (error) {
      console.error("Erro ao excluir parceiro:", error);
      throw error;
    }
  },

  // --- DASHBOARD ---

  getPartnerDashboardData: async (): Promise<{ totalValidations: number; totalSaved: number; history: any[] }> => {
    // TODO: Implementar quando necessário
    return { totalValidations: 0, totalSaved: 0.00, history: [] };
  },

  getAdminDashboardData: async (): Promise<AdminDashboardStats> => {
    try {
      // Contar usuários ativos
      const { count: activeCount, error: activeError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'ACTIVE');

      if (activeError) throw activeError;

      const activeSubscribers = activeCount || 0;
      const estimatedMRR = activeSubscribers * 24.90;

      return {
        totalRevenue: estimatedMRR * 12,
        mrr: estimatedMRR,
        activeSubscribers: activeSubscribers,
        churnRate: 2.4,
        monthlyGrowth: 0,
        recentTransactions: []
      };
    } catch (error) {
      console.error('Erro ao buscar dados do admin:', error);
      return {
        totalRevenue: 0,
        mrr: 0,
        activeSubscribers: 0,
        churnRate: 0,
        monthlyGrowth: 0,
        recentTransactions: []
      };
    }
  }
};