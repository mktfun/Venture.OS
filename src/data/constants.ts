// Tokens do Design System (Apple HIG Dark Mode), Categorias, Sedes, Bancos e Parâmetros de Calibragem (Fase 3A)

export const theme = {
  bgCanvas: 'bg-[#0A0A0C]',
  materialTranslucent: 'bg-[#1C1C1E]/[0.68] backdrop-blur-[24px] backdrop-saturate-[180%]',
  surfaceElevated:
    'bg-[#1C1C1E] border border-[rgba(255,255,255,0.08)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
  accent: '#0A84FF',
  textPrimary: 'text-white',
  textSecondary: 'text-[#EBEBF5]/60',
} as const;

export const springTap = { type: 'spring' as const, stiffness: 500, damping: 30 };
export const springLayout = { type: 'spring' as const, stiffness: 400, damping: 32 };
export const fadeTransition = { duration: 0.2 };
export const shareBarEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const formatBRL = (val: number): string =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);

// --- Ritmo e Capital Inicial (Fase 3A) ---
export const INITIAL_CASH = 15000;
export const HISTORY_DAYS = 14;
export const BASE_DAILY_EXPENSES = 600;
export const BANKRUPTCY_THRESHOLD = -10000;

export const GAME_SPEEDS = [
  { id: '1x' as const, label: '1x', intervalMs: 2500, description: '2,5s / dia' },
  { id: '2x' as const, label: '2x', intervalMs: 1200, description: '1,2s / dia' },
];

export type GameSpeedId = (typeof GAME_SPEEDS)[number]['id'];
export type BusinessModelId = 'produto' | 'servico';
export type SupplierType = 'premium' | 'grey';
export type TaxPolicyId = 'legal' | 'partial' | 'evasion';
export type TerritoryKey = 'local' | 'regional' | 'nacional' | 'global';

// --- Modelos e Nichos de Negócio ---
export interface CategoryOption {
  id: string;
  model: BusinessModelId;
  name: string;
  shortTitle: string;
  price: number;
  demandBase: number;
  subtitle: string;
}

export const BUSINESS_CATEGORIES: Record<BusinessModelId, CategoryOption[]> = {
  produto: [
    {
      id: 'ecommerce-tech',
      model: 'produto',
      name: 'E-commerce Eletrônicos',
      shortTitle: 'E-commerce Tech',
      price: 200,
      demandBase: 120,
      subtitle: 'Ticket R$ 200 · Alto Giro',
    },
    {
      id: 'alimentos-artesanais',
      model: 'produto',
      name: 'Alimentos Artesanais',
      shortTitle: 'Alimentos Artesanais',
      price: 90,
      demandBase: 300,
      subtitle: 'Ticket R$ 90 · Giro Massivo',
    },
  ],
  servico: [
    {
      id: 'agencia-marketing',
      model: 'servico',
      name: 'Agência de Marketing',
      shortTitle: 'Agência de Marketing',
      price: 150,
      demandBase: 60,
      subtitle: 'Ticket Diário R$ 150 · Intenso em RH',
    },
    {
      id: 'saas-corporativo',
      model: 'servico',
      name: 'Software House / SaaS',
      shortTitle: 'SaaS Corporativo',
      price: 400,
      demandBase: 30,
      subtitle: 'Ticket Diário R$ 400 · Vendas Complexas',
    },
  ],
};

// --- Estrutura Física (Portas de Crescimento) ---
export interface OfficeTier {
  level: number;
  name: string;
  shortName: string;
  moveCost: number;
  monthlyRent: number;
  maxEmployees: number;
  maxAiAgents: number;
  unlocksLargeBatch: boolean;
  description: string;
}

export const OFFICE_LEVELS: OfficeTier[] = [
  {
    level: 0,
    name: 'Home Office (Casa)',
    shortName: 'Home Office',
    moveCost: 0,
    monthlyRent: 0,
    maxEmployees: 1,
    maxAiAgents: 0,
    unlocksLargeBatch: false,
    description: 'Operação enxuta sem aluguel fixo. Comporta até 1 operador e não suporta infraestrutura para Agentes de IA.',
  },
  {
    level: 1,
    name: 'Mesa em Coworking',
    shortName: 'Coworking',
    moveCost: 4000,
    monthlyRent: 1800,
    maxEmployees: 4,
    maxAiAgents: 1,
    unlocksLargeBatch: false,
    description: 'Espaço compartilhado profissional com rede dedicada. Libera equipe de até 4 pessoas e o primeiro Agente de IA.',
  },
  {
    level: 2,
    name: 'Escritório / Galpão Próprio',
    shortName: 'Sede Própria',
    moveCost: 25000,
    monthlyRent: 6500,
    maxEmployees: 15,
    maxAiAgents: 5,
    unlocksLargeBatch: true,
    description: 'Estrutura corporativa completa para escala. Suporta até 15 operadores, 5 Agentes de IA e lotes industriais de +500 un.',
  },
];

// --- Custos de RH, IA e Fornecedores ---
export const WORKFORCE_COSTS = {
  employeeHireCost: 1500,
  employeeMonthlySalary: 4000,
  employeeCapacity: 40,
  aiDeployCost: 35000,
  aiMonthlyCost: 600,
  aiCapacity: 150,
  baseCapacity: 2,
} as const;

export const SUPPLIERS: Record<
  SupplierType,
  { id: SupplierType; name: string; cmv: number; description: string }
> = {
  grey: {
    id: 'grey',
    name: 'Fornecedor Cinza (Offshore)',
    cmv: 30,
    description: 'CMV: R$ 30/un. Risco semanal de 20% de apreensão, gerando multa contratual e queda de reputação.',
  },
  premium: {
    id: 'premium',
    name: 'Fornecedor Premium (Local)',
    cmv: 60,
    description: 'CMV: R$ 60/un. Totalmente seguro, zero risco logístico, porém margem unitária mais apertada.',
  },
};

// --- Políticas Fiscais ---
export const TAX_POLICIES: Array<{
  id: TaxPolicyId;
  label: string;
  rate: number;
  dailyRiskIncrease: number;
  desc: string;
  colorClass: string;
}> = [
  {
    id: 'legal',
    label: '100% Legal',
    rate: 0.18,
    dailyRiskIncrease: 0,
    desc: '18% Imposto. Sem risco fiscal.',
    colorClass: 'text-[#32D74B]',
  },
  {
    id: 'partial',
    label: 'Meia Nota',
    rate: 0.09,
    dailyRiskIncrease: 0.5,
    desc: '9% Imposto. Risco moderado.',
    colorClass: 'text-[#FF9F0A]',
  },
  {
    id: 'evasion',
    label: 'Caixa 2 Total',
    rate: 0,
    dailyRiskIncrease: 1.5,
    desc: '0% Imposto. Alto risco (multa 150%).',
    colorClass: 'text-[#FF453A]',
  },
];

// --- Bancos & Submundo (Linhas de Crédito) ---
export interface CreditOffer {
  id: string;
  type: 'bank' | 'shark';
  institution: string;
  title: string;
  principal: number;
  repaymentAmount: number;
  termDays: number;
  minReputation: number;
  description: string;
}

export const BANK_OFFERS: CreditOffer[] = [
  {
    id: 'bank-giro',
    type: 'bank',
    institution: 'Banco Vértice PJ',
    title: 'Capital de Giro PJ',
    principal: 20000,
    repaymentAmount: 22400,
    termDays: 30,
    minReputation: 70,
    description: 'Juros corporativos de 12% com vencimento em 30 dias. Exige reputação mínima de 70% e nenhuma fatura atrasada.',
  },
];

export const SHARK_LOAN: CreditOffer = {
  id: 'shark-fast',
  type: 'shark',
  institution: 'Crédito do Submundo',
  title: 'Empréstimo Rápido (Agiota)',
  principal: 25000,
  repaymentAmount: 31250,
  termDays: 15,
  minReputation: 0,
  description: 'Receba R$ 25.000 imediatamente. Pague R$ 31.250 em 15 dias (juros de 4%/dia no atraso). Atrasos geram retaliação física ou tomada da empresa.',
};

// --- Territórios e Subsídio Diário de Dumping (Fase 3A) ---
export interface TerritoryState {
  id: TerritoryKey;
  name: string;
  multiplier: number;
  unlocked: boolean;
  shares: {
    player: number;
    megacorp: number;
    vortex: number;
    localpro: number;
  };
  dumping: boolean;
  cost: number;
  dumpingDailyCost: number;
}

export const DUMPING_DAILY_SUBSIDY: Record<TerritoryKey, number> = {
  local: 400,
  regional: 1200,
  nacional: 3500,
  global: 8000,
};

export const DUMPING_COUNTER_ATTACK_CHANCE = 0.15;

export const INITIAL_TERRITORIES: Record<TerritoryKey, TerritoryState> = {
  local: {
    id: 'local',
    name: 'Mercado Local',
    multiplier: 1.0,
    unlocked: true,
    shares: { player: 20, megacorp: 10, vortex: 20, localpro: 50 },
    dumping: false,
    cost: 5000,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.local,
  },
  regional: {
    id: 'regional',
    name: 'Mercado Regional',
    multiplier: 2.6,
    unlocked: false,
    shares: { player: 0, megacorp: 30, vortex: 30, localpro: 40 },
    dumping: false,
    cost: 20000,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.regional,
  },
  nacional: {
    id: 'nacional',
    name: 'Mercado Nacional',
    multiplier: 6.6,
    unlocked: false,
    shares: { player: 0, megacorp: 60, vortex: 30, localpro: 10 },
    dumping: false,
    cost: 80000,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.nacional,
  },
  global: {
    id: 'global',
    name: 'Mercado Global',
    multiplier: 16.6,
    unlocked: false,
    shares: { player: 0, megacorp: 75, vortex: 25, localpro: 0 },
    dumping: false,
    cost: 250000,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.global,
  },
};

export const TERRITORY_KEYS: TerritoryKey[] = ['local', 'regional', 'nacional', 'global'];
export const RIVAL_CORPS = ['megacorp', 'vortex', 'localpro'] as const;
export type RivalCorpKey = (typeof RIVAL_CORPS)[number];
