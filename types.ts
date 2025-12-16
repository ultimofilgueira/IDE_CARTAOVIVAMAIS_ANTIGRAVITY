
export enum UserRole {
  CLIENT = 'CLIENT',
  PARTNER = 'PARTNER',
  ADMIN = 'ADMIN'
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING',
  CANCELED = 'CANCELED' // Scheduled to end
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  asaasCycle: 'MONTHLY' | 'YEARLY'; // Ciclo específico do Asaas
}

export interface Invoice {
  id: string;
  amount: number;
  status: 'paid' | 'open' | 'void';
  date: string;
  pdfUrl: string;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  planName: string;
  amount: number;
  status: 'approved' | 'pending' | 'failed';
  date: string;
  method: 'credit_card' | 'pix' | 'boleto';
}

export interface AdminDashboardStats {
  totalRevenue: number;
  mrr: number; // Monthly Recurring Revenue
  activeSubscribers: number;
  churnRate: number;
  recentTransactions: Transaction[];
  monthlyGrowth: number;
}

export interface UsageHistoryItem {
  id: string;
  partnerName: string;
  serviceName: string;
  date: string;
  originalPrice: number;
  finalPrice: number;
  savedAmount: number;
}

export interface SubscriptionDetails {
  planId: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  asaasSubscriptionId?: string; // ID da assinatura no Asaas
}

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string; // Telefone para Asaas
  role: UserRole;
  photoUrl: string;
  status: SubscriptionStatus;
  subscription?: SubscriptionDetails;
  asaasCustomerId?: string; // ID do cliente no Asaas
  createdAt: string;
}

export interface PartnerService {
  name: string;
  customDiscount?: number; // Optional specific discount for this service
}

export interface Partner {
  id: string;
  name: string;
  specialties: string[];
  address: string;
  discountPercentage: number; // General/Default discount
  services: PartnerService[];
  whatsappNumber: string;
  imageUrl: string; // Main Cover Image
  gallery?: string[]; // Additional photos (Max 10)
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password?: string;
  role?: UserRole; // Added to distinguish users with same email
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  register: (userData: Partial<User>, password: string) => Promise<void>;
}