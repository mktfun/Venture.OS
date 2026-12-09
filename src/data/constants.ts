// Tokens do Design System (Apple HIG Dark Mode), Planilha GDD Oficial e Sprint 4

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

// --- Ritmo, Capital Inicial e Overhead Escalonável (Planilha GDD) ---
export const INITIAL_CASH = 12000;
export const HISTORY_DAYS = 14;
export const BASE_DAILY_EXPENSES = 450;
export const TERRITORY_DAILY_EXPENSE = 350;
export const REVENUE_OPEX_RATE = 0.08;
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

// --- Categorias Calibradas (Planilha GDD) ---
export interface CategoryOption {
  id: string;
  model: BusinessModelId;
  name: string;
  shortTitle: string;
  price: number;
  demandBase: number;
  initialCeoCapacity: number;
  cmvGrey: number;
  cmvPremium: number;
  subtitle: string;
}

export const BUSINESS_CATEGORIES: Record<BusinessModelId, CategoryOption[]> = {
  produto: [
    {
      id: 'ecommerce-tech',
      model: 'produto',
      name: 'E-commerce Tech',
      shortTitle: 'E-commerce Tech',
      price: 180,
      demandBase: 80,
      initialCeoCapacity: 6,
      cmvGrey: 70,
      cmvPremium: 105,
      subtitle: 'Ticket R$ 180 · CMV R$ 70/105 · Cap. CEO 6/dia',
    },
    {
      id: 'alimentos-artesanais',
      model: 'produto',
      name: 'Alimentos Artesanais',
      shortTitle: 'Alimentos Artesanais',
      price: 65,
      demandBase: 220,
      initialCeoCapacity: 15,
      cmvGrey: 20,
      cmvPremium: 35,
      subtitle: 'Ticket R$ 65 · CMV R$ 20/35 · Cap. CEO 15/dia',
    },
  ],
  servico: [
    {
      id: 'agencia-marketing',
      model: 'servico',
      name: 'Agência de Marketing',
      shortTitle: 'Agência de Marketing',
      price: 160,
      demandBase: 50,
      initialCeoCapacity: 5,
      cmvGrey: 0,
      cmvPremium: 0,
      subtitle: 'Ticket R$ 160 · Demanda 50 · Cap. CEO 5/dia',
    },
    {
      id: 'saas-corporativo',
      model: 'servico',
      name: 'SaaS Corporativo',
      shortTitle: 'SaaS Corporativo',
      price: 280,
      demandBase: 35,
      initialCeoCapacity: 3,
      cmvGrey: 0,
      cmvPremium: 0,
      subtitle: 'Ticket R$ 280 · Demanda 35 · Cap. CEO 3/dia',
    },
  ],
};

// --- Estrutura Física + Limite de Armazém (Planilha GDD) ---
export interface OfficeTier {
  level: number;
  name: string;
  shortName: string;
  moveCost: number;
  monthlyRent: number;
  maxEmployees: number;
  maxAiAgents: number;
  maxStock: number;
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
    maxStock: 150,
    unlocksLargeBatch: false,
    description:
      'Operação enxuta sem aluguel. Até 1 profissional, sem suporte a IA e estoque físico limitado a 150 un.',
  },
  {
    level: 1,
    name: 'Mesa em Coworking',
    shortName: 'Coworking',
    moveCost: 4500,
    monthlyRent: 2200,
    maxEmployees: 4,
    maxAiAgents: 1,
    maxStock: 600,
    unlocksLargeBatch: false,
    description:
      'Espaço profissional com rede dedicada. Até 4 profissionais, 1 Agente de IA e armazém para 600 un.',
  },
  {
    level: 2,
    name: 'Escritório / Galpão Próprio',
    shortName: 'Sede Própria',
    moveCost: 28000,
    monthlyRent: 8500,
    maxEmployees: 15,
    maxAiAgents: 5,
    maxStock: 2500,
    unlocksLargeBatch: true,
    description:
      'Estrutura corporativa completa. Até 15 profissionais, 5 Agentes de IA, galpão de 2.500 un e lotes de +500 un.',
  },
];

// --- Infraestrutura de Servidores (Serviço / SaaS) ---
export interface ServerTierConfig {
  tier: number;
  name: string;
  capacity: number;
  setupCost: number;
  monthlyCost: number;
  description: string;
}

export const SERVER_TIERS: ServerTierConfig[] = [
  {
    tier: 0,
    name: 'Gratuito (Shared)',
    capacity: 30,
    setupCost: 0,
    monthlyCost: 0,
    description: 'Instância básica gratuita. Suporta até 30 clientes/dia antes de sobrecarregar.',
  },
  {
    tier: 1,
    name: 'Cloud Básico',
    capacity: 150,
    setupCost: 4000,
    monthlyCost: 1500,
    description: 'Servidores gerenciados em nuvem. Escala segura até 150 clientes/dia.',
  },
  {
    tier: 2,
    name: 'Cluster AWS',
    capacity: 600,
    setupCost: 18000,
    monthlyCost: 6000,
    description: 'Cluster balanceado com redundância. Suporta até 600 clientes/dia.',
  },
  {
    tier: 3,
    name: 'Multi-Região',
    capacity: 2500,
    setupCost: 65000,
    monthlyCost: 18000,
    description: 'Arquitetura global de alta disponibilidade para até 2.500 clientes/dia.',
  },
];

export const SERVER_OVERLOAD_THRESHOLD = 95; // > 95% de carga
export const SERVER_OUTAGE_CHANCE = 0.30; // 30%/dia de Outage

// --- RH: Departamentos, Senioridades, C-Level e Salários GDD ---
export type DepartmentId = 'Marketing' | 'Tech/IA' | 'Operações' | 'RH' | 'Finanças';
export type CoreDepartmentId = 'Marketing' | 'Tech/IA' | 'Operações';
export type SeniorityLevel = 'Júnior' | 'Pleno' | 'Sênior' | 'Head RH' | 'CFO';
export type StandardSeniority = 'Júnior' | 'Pleno' | 'Sênior';

export const CORE_DEPARTMENTS: CoreDepartmentId[] = ['Marketing', 'Tech/IA', 'Operações'];

export const RECRUITMENT_FEE = 600;
export const CANDIDATE_FRAUD_CHANCE = 0.35;
export const HEAD_RH_FRAUD_CHANCE = 0.08; // Head RH audita currículos e reduz drasticamente blefes
export const SEVERANCE_MULTIPLIER = 1.5;
export const UNPAID_DISMISSAL_LAWSUIT_CHANCE = 0.55;
export const LAWSUIT_FINE_MULTIPLIER = 3.0;
export const LAWSUIT_MAX_WINDOW_DAYS = 10;

export const SENIORITY_COMPENSATION: Record<
  StandardSeniority,
  { salary: number; hiringFee: number }
> = {
  Júnior: { salary: 2800, hiringFee: 1400 },
  Pleno: { salary: 5500, hiringFee: 2750 },
  Sênior: { salary: 9500, hiringFee: 4750 },
};

export interface ExecutiveRoleConfig {
  role: 'Head RH' | 'CFO';
  department: 'RH' | 'Finanças';
  salary: number;
  hiringFee: number;
  skills: string[];
  perkDescription: string;
}

export const EXECUTIVE_ROLES: ExecutiveRoleConfig[] = [
  {
    role: 'Head RH',
    department: 'RH',
    salary: 11000,
    hiringFee: 8000,
    skills: ['Auditoria Técnica de Currículos', 'Cultura & Retenção', 'Compliance Trabalhista'],
    perkDescription: 'Audita candidatos nos processos seletivos, reduzindo a chance de blefes de 35% para 8%.',
  },
  {
    role: 'CFO',
    department: 'Finanças',
    salary: 16000,
    hiringFee: 12000,
    skills: ['Controladoria & Tesouraria', 'Planejamento Tributário', 'Eficiência de OPEX'],
    perkDescription: 'Otimiza o overhead variável sobre receita (de 8% para 4%) e reduz risco de autuação fiscal.',
  },
];

export const CANDIDATE_FIRST_NAMES = [
  'Lucas', 'Mariana', 'Rafael', 'Camila', 'Bruno', 'Beatriz', 'Thiago',
  'Fernanda', 'Gabriel', 'Larissa', 'Matheus', 'Juliana', 'Felipe',
  'Amanda', 'Diego', 'Carolina', 'Vinícius', 'Renata', 'André', 'Patrícia',
  'Caio', 'Natália', 'Henrique', 'Isabela', 'Eduardo', 'Letícia',
];

export const CANDIDATE_LAST_NAMES = [
  'Mendes', 'Costa', 'Almeida', 'Ferreira', 'Rocha', 'Carvalho', 'Ribeiro',
  'Martins', 'Oliveira', 'Nogueira', 'Azevedo', 'Teixeira', 'Moreira',
  'Duarte', 'Borges', 'Santana', 'Pinto', 'Machado', 'Cavalcanti', 'Lopes',
];

export const DEPARTMENT_SKILLS: Record<CoreDepartmentId, Record<StandardSeniority, string[]>> = {
  Marketing: {
    Júnior: ['Gestão de Redes Sociais', 'Copywriting Básico', 'Tráfego Pago Inicial'],
    Pleno: ['Google Ads Avançado', 'Performance & CRO', 'Branding Digital'],
    Sênior: ['Growth & PR Agressivo', 'Branding Corporativo', 'Aquisição Omnichannel'],
  },
  'Tech/IA': {
    Júnior: ['Automação No-Code', 'Suporte de APIs', 'Integração Webhooks'],
    Pleno: ['Arquitetura de IA', 'Engenharia de Prompt', 'Pipelines LLM'],
    Sênior: ['Agentes Autônomos em Escala', 'Infraestrutura MLOps', 'Segurança & Guardrails'],
  },
  Operações: {
    Júnior: ['Atendimento & CRM', 'Rotinas Logísticas', 'Suporte Comercial'],
    Pleno: ['Gestão de Operações', 'Vendas B2B', 'Otimização de Supply Chain'],
    Sênior: ['Expansão Comercial Nacional', 'Diretoria de Operações', 'Negociação Enterprise'],
  },
};

// --- Capacidade, IA e Fornecedores ---
export const WORKFORCE_COSTS = {
  employeeCapacity: 40,
  aiDeployCost: 35000,
  aiDeployDays: 5,
  aiMonthlyCost: 600,
  aiCapacity: 150,
} as const;

export const SUPPLIER_META: Record<
  SupplierType,
  { id: SupplierType; name: string; riskNote: string }
> = {
  grey: {
    id: 'grey',
    name: 'Fornecedor Cinza (Offshore)',
    riskNote: 'Risco semanal de 20% de apreensão, gerando multa contratual e queda de reputação.',
  },
  premium: {
    id: 'premium',
    name: 'Fornecedor Premium (Local)',
    riskNote: 'Totalmente seguro, zero risco logístico, porém margem unitária mais apertada.',
  },
};

// --- Ações Reais de Aquisição de Mercado (Escalonáveis +35% por campanha no território) ---
export type CampaignTierId = 'tier1' | 'tier2' | 'tier3';

export const CAMPAIGN_ESCALATION_RATE = 1.35;
export const NATURAL_SHARE_DECAY = 0.5; // -0.5%/dia sem campanha
export const ANTI_LEADER_THRESHOLD = 65; // > 65% forma coalizão anti-líder
export const ANTI_LEADER_DECAY = 1.5; // -1.5%/dia de dreno da coalizão
export const CADE_INTERVAL_DAYS = 20;
export const CADE_FINE_CHANCE = 0.40;
export const CADE_CASH_FINE_RATE = 0.15;

export interface RoleRequirement {
  department: DepartmentId;
  seniorities: SeniorityLevel[];
  label: string;
}

export interface CampaignDefinition {
  id: CampaignTierId;
  level: 1 | 2 | 3;
  name: string;
  cost: number;
  durationDays: number;
  minShareGain: number;
  maxShareGain: number;
  allowedTerritories: TerritoryKey[];
  requirements: RoleRequirement[];
  requirementSummary: string;
  description: string;
}

export const CAMPAIGN_DEFINITIONS: CampaignDefinition[] = [
  {
    id: 'tier1',
    level: 1,
    name: 'Tráfego Pago Básico',
    cost: 1800,
    durationDays: 4,
    minShareGain: 4,
    maxShareGain: 6,
    allowedTerritories: ['local'],
    requirements: [],
    requirementSummary: 'Execução direta do CEO (sem cargo exigido)',
    description: 'Anúncios locais de baixo alcance configurados diretamente pelo CEO.',
  },
  {
    id: 'tier2',
    level: 2,
    name: 'Campanha de Performance & Branding',
    cost: 7500,
    durationDays: 6,
    minShareGain: 10,
    maxShareGain: 14,
    allowedTerritories: ['local', 'regional'],
    requirements: [
      {
        department: 'Marketing',
        seniorities: ['Pleno', 'Sênior'],
        label: 'Marketing (Pleno ou Sênior)',
      },
    ],
    requirementSummary: 'Exige: 1 Marketing (Pleno ou Sênior)',
    description: 'Funil otimizado e posicionamento de marca liderados por especialista de Marketing.',
  },
  {
    id: 'tier3',
    level: 3,
    name: 'Expansão Comercial & PR Agressivo',
    cost: 28000,
    durationDays: 8,
    minShareGain: 15,
    maxShareGain: 20,
    allowedTerritories: ['nacional', 'global'],
    requirements: [
      {
        department: 'Marketing',
        seniorities: ['Sênior'],
        label: 'Marketing Sênior',
      },
      {
        department: 'Operações',
        seniorities: ['Júnior', 'Pleno', 'Sênior'],
        label: 'Comercial / Operações',
      },
    ],
    requirementSummary: 'Exige: 1 Marketing Sênior + 1 Comercial / Operações',
    description: 'Ofensiva nacional/global combinando relações públicas, mídia e time comercial.',
  },
];

export const AI_DEPLOYMENT_REQUIREMENT: RoleRequirement = {
  department: 'Tech/IA',
  seniorities: ['Júnior', 'Pleno', 'Sênior'],
  label: 'Especialista de Tech/IA',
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

// --- Bancos & Submundo ---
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
    description:
      'Juros corporativos de 12% com vencimento em 30 dias. Exige reputação mínima de 70% e nenhuma fatura atrasada.',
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
  description:
    'Receba R$ 25.000 imediatamente. Pague R$ 31.250 em 15 dias (juros de 4%/dia no atraso). Atrasos geram retaliação física ou tomada da empresa.',
};

// --- Territórios e Dumping ---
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
  dumpingDailyCost: number;
  campaignsRun: number;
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
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.local,
    campaignsRun: 0,
  },
  regional: {
    id: 'regional',
    name: 'Mercado Regional',
    multiplier: 2.6,
    unlocked: false,
    shares: { player: 0, megacorp: 30, vortex: 30, localpro: 40 },
    dumping: false,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.regional,
    campaignsRun: 0,
  },
  nacional: {
    id: 'nacional',
    name: 'Mercado Nacional',
    multiplier: 6.6,
    unlocked: false,
    shares: { player: 0, megacorp: 60, vortex: 30, localpro: 10 },
    dumping: false,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.nacional,
    campaignsRun: 0,
  },
  global: {
    id: 'global',
    name: 'Mercado Global',
    multiplier: 16.6,
    unlocked: false,
    shares: { player: 0, megacorp: 75, vortex: 25, localpro: 0 },
    dumping: false,
    dumpingDailyCost: DUMPING_DAILY_SUBSIDY.global,
    campaignsRun: 0,
  },
};

export const TERRITORY_KEYS: TerritoryKey[] = ['local', 'regional', 'nacional', 'global'];
export const RIVAL_CORPS = ['megacorp', 'vortex', 'localpro'] as const;
export type RivalCorpKey = (typeof RIVAL_CORPS)[number];

// --- Mundo Vivo: Eventos de Decisão Rápida (Mínimo 6 eventos) ---
export type ArcadeEventId =
  | 'ddos_or_strike'
  | 'viral_influencer'
  | 'vortex_poaching'
  | 'economic_boom'
  | 'economic_crisis'
  | 'press_spotlight'
  | 'b2b_enterprise_deal';

export interface ArcadeEventTemplate {
  id: ArcadeEventId;
  category: string;
  accentColor: string;
  title: string;
  description: string;
  requiresEmployee?: boolean;
  choiceA: {
    label: string;
    detail: string;
    costHint: string;
  };
  choiceB: {
    label: string;
    detail: string;
    costHint: string;
  };
}

export const ARCADE_EVENTS: ArcadeEventTemplate[] = [
  {
    id: 'ddos_or_strike',
    category: 'Crise Operacional',
    accentColor: '#FF453A',
    title: 'Ataque DDoS / Paralisação Logística',
    description:
      'Sua operação amanheceu sob ataque coordenado (pico malicioso na rede e atraso nos despachos). A equipe precisa de uma decisão imediata do CEO.',
    choiceA: {
      label: 'Contratar Mitigação & Contingência',
      detail: 'Normaliza a operação hoje e protege 100% da reputação da marca.',
      costHint: '-R$ 3.500 agora',
    },
    choiceB: {
      label: 'Absorver o Impacto sem Gastar',
      detail: 'Preserva o caixa imediato, mas derruba a reputação em -12% e gera reclamações.',
      costHint: 'R$ 0 · -12% Reputação',
    },
  },
  {
    id: 'viral_influencer',
    category: 'Oportunidade de Mídia',
    accentColor: '#BF5AF2',
    title: 'Influencer Viral em Alta (50/50)',
    description:
      'Um criador com milhões de seguidores mencionou seu segmento ao vivo e ofereceu uma ação relâmpago hoje. O público dele é imprevisível.',
    choiceA: {
      label: 'Apostar no Patrocínio Relâmpago',
      detail: '50% chance de explosão (+8% share no mercado principal e +6% reputação) ou 50% de polêmica (-10% reputação).',
      costHint: '-R$ 2.500 · Risco 50/50',
    },
    choiceB: {
      label: 'Ignorar a Tendência',
      detail: 'Mantém a estratégia disciplinada sem expor a marca a risco de imagem.',
      costHint: 'R$ 0 · Neutro',
    },
  },
  {
    id: 'vortex_poaching',
    category: 'Guerra de Talentos',
    accentColor: '#FF9F0A',
    title: 'Assédio da Vortex no seu Talento',
    description:
      'A rival VORTEX fez uma proposta agressiva de contratação para um profissional-chave da sua equipe e exige resposta ainda hoje.',
    requiresEmployee: true,
    choiceA: {
      label: 'Cobrir Oferta (+20% no Salário)',
      detail: 'Retém o profissional imediatamente e reforça o comprometimento da equipe.',
      costHint: '+20% salário mensal',
    },
    choiceB: {
      label: 'Deixar Ir para a Vortex',
      detail: 'Sem custo imediato, mas o funcionário sai hoje e a Vortex avança +3% no seu principal mercado.',
      costHint: 'Perde funcionário · +3% Vortex',
    },
  },
  {
    id: 'economic_boom',
    category: 'Macroeconomia',
    accentColor: '#32D74B',
    title: 'Boom Econômico & Crédito Aquecido',
    description:
      'Corte surpresa nos juros e euforia de consumo aquecem todo o setor. A demanda global vai disparar +30% pelos próximos 10 dias.',
    choiceA: {
      label: 'Acelerar com Ação Comercial',
      detail: 'Ativa Boom (+30% demanda global por 10 dias) e captura +3% de share imediato no mercado principal.',
      costHint: '-R$ 2.000 · +3% Share',
    },
    choiceB: {
      label: 'Apenas Surfar o Boom no Orgânico',
      detail: 'Ativa Boom (+30% demanda global por 10 dias) mantendo seu caixa intacto.',
      costHint: 'R$ 0 · +30% Demanda (10d)',
    },
  },
  {
    id: 'economic_crisis',
    category: 'Macroeconomia',
    accentColor: '#FF453A',
    title: 'Crise Econômica & Retração de Consumo',
    description:
      'Inflação acima do teto derruba a confiança do mercado. A demanda global vai encolher -25% nos próximos 10 dias.',
    choiceA: {
      label: 'Lançar Programa de Retenção',
      detail: 'Atravessa a crise (-25% demanda por 10 dias) blindando a marca com +5% de reputação.',
      costHint: '-R$ 2.800 · +5% Reputação',
    },
    choiceB: {
      label: 'Segurar Caixa e Cortar Benefícios',
      detail: 'Preserva liquidez na crise (-25% demanda por 10 dias), mas reduz reputação em -5%.',
      costHint: 'R$ 0 · -5% Reputação',
    },
  },
  {
    id: 'press_spotlight',
    category: 'Relações Públicas',
    accentColor: '#0A84FF',
    title: 'Matéria de Capa em Portal de Negócios',
    description:
      'Um grande veículo financeiro quer publicar um perfil sobre o crescimento da sua startup na edição de amanhã.',
    choiceA: {
      label: 'Investir em Assessoria & Destaque',
      detail: 'Garante +8% de reputação e +4% de share no mercado principal (se sonegando, adiciona +10% risco fiscal).',
      costHint: '-R$ 2.200 agora',
    },
    choiceB: {
      label: 'Manter Perfil Discreto',
      detail: 'Declina a entrevista com elegância, evitando holofotes e custos extras.',
      costHint: 'R$ 0 · Neutro',
    },
  },
  {
    id: 'b2b_enterprise_deal',
    category: 'Comercial Enterprise',
    accentColor: '#32D74B',
    title: 'Contrato Corporativo de Urgência',
    description:
      'Um grupo empresarial precisa de uma entrega imediata com pagamento antecipado à vista, mas o prazo apertado vai estressar a operação.',
    choiceA: {
      label: 'Assinar e Receber à Vista',
      detail: 'Injeta +R$ 5.500 imediatamente no caixa, com desgaste de -5% na reputação pelo prazo apertado.',
      costHint: '+R$ 5.500 · -5% Reputação',
    },
    choiceB: {
      label: 'Recusar para Proteger Qualidade',
      detail: 'Abre mão do adiantamento e fortalece o posicionamento premium (+4% de reputação).',
      costHint: 'R$ 0 · +4% Reputação',
    },
  },
];

export const INITIAL_NEWS_HEADLINES: string[] = [
  'MERCADO: Venture.OS abre pregão corporativo com capital semente apertado e juros elevados',
  'RIVAIS: MegaCorp e Vortex ampliam verba de mídia para defender liderança regional',
  'ECONOMIA: Analistas alertam para escalada de custos em operações sem controle de OPEX',
  'REGULAÇÃO: CADE reforça monitoramento sobre empresas com monopólio em múltiplos mercados',
];
