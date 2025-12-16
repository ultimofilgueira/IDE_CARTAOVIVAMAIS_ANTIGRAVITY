
import { Partner, User, UserRole, SubscriptionStatus, Plan } from './types';

// Mock Database: Plans
export const MOCK_PLANS: Plan[] = [
  {
    id: 'plan_monthly',
    name: 'Mensal',
    price: 24.90,
    interval: 'month',
    features: ['Acesso a todos os parceiros', 'Descontos ilimitados', 'Carteirinha Digital', 'Sem fidelidade'],
    asaasCycle: 'MONTHLY'
  },
  {
    id: 'plan_yearly',
    name: 'Anual',
    price: 249.00,
    interval: 'year',
    features: ['Acesso a todos os parceiros', 'Descontos ilimitados', 'Carteirinha Digital', '2 meses grátis'],
    asaasCycle: 'YEARLY'
  }
];

// Mock Database: Partners
export const MOCK_PARTNERS: Partner[] = [
  {
    id: 'p1',
    name: 'Clínica Saúde Total',
    specialties: ['Cardiologia', 'Clínica Geral'],
    address: 'Av. Paulista, 1000 - São Paulo, SP',
    discountPercentage: 30,
    services: [
      { name: 'Consultas' }, // Inherits 30%
      { name: 'Eletrocardiograma', customDiscount: 15 } // Specific discount
    ],
    whatsappNumber: '5511999999999',
    imageUrl: 'https://picsum.photos/id/1015/400/300',
    gallery: [
      'https://picsum.photos/id/1016/400/300',
      'https://picsum.photos/id/1018/400/300'
    ]
  },
  {
    id: 'p2',
    name: 'Laboratório Vida',
    specialties: ['Análises Clínicas', 'Imagem'],
    address: 'Rua Augusta, 500 - São Paulo, SP',
    discountPercentage: 20,
    services: [
      { name: 'Hemograma' },
      { name: 'Raio-X' },
      { name: 'Ultrassom', customDiscount: 10 }
    ],
    whatsappNumber: '5511988888888',
    imageUrl: 'https://picsum.photos/id/1059/400/300',
    gallery: []
  },
  {
    id: 'p3',
    name: 'Odonto Plus',
    specialties: ['Odontologia'],
    address: 'Rua da Consolação, 200 - São Paulo, SP',
    discountPercentage: 15,
    services: [
      { name: 'Limpeza' },
      { name: 'Restauração' },
      { name: 'Clareamento', customDiscount: 5 }
    ],
    whatsappNumber: '5511977777777',
    imageUrl: 'https://picsum.photos/id/1062/400/300',
    gallery: ['https://picsum.photos/id/1063/400/300']
  },
  {
    id: 'p4',
    name: 'Oftalmo Vision',
    specialties: ['Oftalmologia'],
    address: 'Av. Faria Lima, 1200 - São Paulo, SP',
    discountPercentage: 25,
    services: [
      { name: 'Exame de Vista' },
      { name: 'Mapeamento de Retina' }
    ],
    whatsappNumber: '5511966666666',
    imageUrl: 'https://picsum.photos/id/1084/400/300',
    gallery: []
  }
];

// Mock Database: Users
export const MOCK_USERS: User[] = [
  // Existing Users (kept for compatibility)
  {
    id: 'u1',
    name: 'Ana Silva (Cliente Ativa)',
    email: 'ana@cliente.com',
    cpf: '111.111.111-11',
    role: UserRole.CLIENT,
    status: SubscriptionStatus.ACTIVE,
    subscription: {
      planId: 'plan_monthly',
      currentPeriodEnd: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(),
      cancelAtPeriodEnd: false
    },
    photoUrl: 'https://picsum.photos/id/64/200/200',
    createdAt: '2023-01-15'
  },
  {
    id: 'u2',
    name: 'João Santos (Inadimplente)',
    email: 'joao@cliente.com',
    cpf: '222.222.222-22',
    role: UserRole.CLIENT,
    status: SubscriptionStatus.INACTIVE,
    photoUrl: 'https://picsum.photos/id/91/200/200',
    createdAt: '2023-05-20'
  },
  
  // --- NEW REQUESTED USERS (Same Email, Different Roles) ---
  {
    id: 'dev_client',
    name: 'Último Campos (Cliente)',
    email: 'ultimocampos@gmail.com',
    cpf: '999.999.999-01',
    role: UserRole.CLIENT,
    status: SubscriptionStatus.ACTIVE,
    subscription: {
      planId: 'plan_yearly',
      currentPeriodEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
      cancelAtPeriodEnd: false
    },
    photoUrl: 'https://picsum.photos/id/237/200/200', // Dog picture
    createdAt: '2023-11-01'
  },
  {
    id: 'dev_partner',
    name: 'Último Campos (Clínica)',
    email: 'ultimocampos@gmail.com',
    cpf: '999.999.999-02',
    role: UserRole.PARTNER,
    status: SubscriptionStatus.ACTIVE,
    photoUrl: 'https://picsum.photos/id/119/200/200', // Work environment
    createdAt: '2023-11-01'
  },
  {
    id: 'dev_admin',
    name: 'Último Campos (Admin)',
    email: 'ultimocampos@gmail.com',
    cpf: '999.999.999-03',
    role: UserRole.ADMIN,
    status: SubscriptionStatus.ACTIVE,
    photoUrl: 'https://picsum.photos/id/338/200/200', // Admin look
    createdAt: '2023-11-01'
  }
];