import {
  AI_DEPLOYMENT_REQUIREMENT,
  ANTI_LEADER_DECAY,
  ANTI_LEADER_THRESHOLD,
  ARCADE_EVENTS,
  ArcadeEventTemplate,
  BANKRUPTCY_THRESHOLD,
  BASE_DAILY_EXPENSES,
  BusinessModelId,
  CADE_CASH_FINE_RATE,
  CADE_FINE_CHANCE,
  CADE_INTERVAL_DAYS,
  CAMPAIGN_DEFINITIONS,
  CAMPAIGN_ESCALATION_RATE,
  CANDIDATE_FIRST_NAMES,
  CANDIDATE_FRAUD_CHANCE,
  CANDIDATE_LAST_NAMES,
  CORE_DEPARTMENTS,
  CampaignTierId,
  CoreDepartmentId,
  CreditOffer,
  DEPARTMENT_SKILLS,
  DUMPING_COUNTER_ATTACK_CHANCE,
  DepartmentId,
  EXECUTIVE_ROLES,
  HEAD_RH_FRAUD_CHANCE,
  HISTORY_DAYS,
  INITIAL_CASH,
  INITIAL_NEWS_HEADLINES,
  INITIAL_TERRITORIES,
  LAWSUIT_FINE_MULTIPLIER,
  LAWSUIT_MAX_WINDOW_DAYS,
  NATURAL_SHARE_DECAY,
  OFFICE_LEVELS,
  RECRUITMENT_FEE,
  REVENUE_OPEX_RATE,
  RIVAL_CORPS,
  RivalCorpKey,
  RoleRequirement,
  SENIORITY_COMPENSATION,
  SERVER_OUTAGE_CHANCE,
  SERVER_OVERLOAD_THRESHOLD,
  SERVER_TIERS,
  SEVERANCE_MULTIPLIER,
  SeniorityLevel,
  StandardSeniority,
  SupplierType,
  TAX_POLICIES,
  TERRITORY_DAILY_EXPENSE,
  TERRITORY_KEYS,
  TaxPolicyId,
  TerritoryKey,
  TerritoryState,
  UNPAID_DISMISSAL_LAWSUIT_CHANCE,
  WORKFORCE_COSTS,
  formatBRL,
} from '../data/constants';

// --- Sprint 5: Delegação Real (RH & CFO), M&A e IPO/Exit ---
export type HrPriority = 'operations' | 'marketing' | 'balanced';
export type CfoPaymentMode = 'auto_all' | 'ceo_approval';
export type CeoRankGrade = 'C' | 'B' | 'A' | 'S' | 'S+';

export interface HrAutopilotConfig {
  enabled: boolean;
  monthlyPayrollCap: number;
  priority: HrPriority;
}

export interface CfoPolicyConfig {
  enabled: boolean;
  paymentMode: CfoPaymentMode;
  safetyReserve: number;
}

export interface RivalAcquisitionTarget {
  corp: RivalCorpKey;
  name: string;
  cost: number;
  color: string;
  description: string;
}

export const MA_RIVALS: RivalAcquisitionTarget[] = [
  {
    corp: 'localpro',
    name: 'LocalPro',
    cost: 120000,
    color: '#FF9F0A',
    description: 'Absorve 100% da carteira da LocalPro em todos os territórios e encerra a marca rival.',
  },
  {
    corp: 'vortex',
    name: 'Vortex',
    cost: 350000,
    color: '#BF5AF2',
    description: 'Compra hostil da Vortex — absorve todo o share global dela e elimina assédio aos seus talentos.',
  },
  {
    corp: 'megacorp',
    name: 'MegaCorp',
    cost: 900000,
    color: '#FF453A',
    description: 'Aquisição definitiva da gigante MegaCorp, consolidando domínio absoluto de mercado.',
  },
];

export const IPO_REQUIREMENTS = {
  minOfficeLevel: 2,
  minValuation: 1500000,
  minAcquiredRivals: 1,
} as const;

export interface IpoStatus {
  valuation: number;
  hasOffice2: boolean;
  hasValuation: boolean;
  hasAcquiredRival: boolean;
  canIpo: boolean;
  progressPct: number;
}

export interface CeoRankingResult {
  grade: CeoRankGrade;
  title: string;
  score: number;
}

export interface HistoryPoint {
  time: string;
  revenue: number;
  expenses: number;
  profit: number;
  cash: number;
}

export interface BillItem {
  id: number;
  type: 'tax' | 'payroll' | 'fine' | 'shark' | 'rent' | 'bank' | 'server';
  amount: number;
  dueDay: number;
  daysOverdue: number;
  label: string;
}

export interface EmailItem {
  id: number;
  sender: string;
  avatar: string;
  avatarColor: string;
  time: string;
  subject: string;
  snippet: string;
  body: string;
  read: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  department: DepartmentId;
  seniority: SeniorityLevel;
  skills: string[];
  salary: number;
  hiringFee: number;
  isFraud: boolean;
}

export interface Employee extends Candidate {
  exposed: boolean;
  hiredDay: number;
}

export interface ActiveCampaign {
  id: string;
  territory: TerritoryKey;
  tierId: CampaignTierId;
  name: string;
  cost: number;
  elapsedDays: number;
  totalDays: number;
  midpointDay: number;
  minShareGain: number;
  maxShareGain: number;
  requirements: RoleRequirement[];
}

export interface ActiveAiProject {
  id: string;
  elapsedDays: number;
  totalDays: number;
  midpointDay: number;
  cost: number;
}

export interface PendingLawsuit {
  id: string;
  employeeName: string;
  salary: number;
  triggerDay: number;
}

export interface PendingRevenge {
  corp: RivalCorpKey;
  territory: TerritoryKey;
  source: 'invasion' | 'dumping';
}

export interface EconomyEffect {
  type: 'boom' | 'crisis';
  label: string;
  multiplier: number;
  daysRemaining: number;
}

export interface ActiveArcadeEvent extends ArcadeEventTemplate {
  triggeredDay: number;
  targetEmployeeId?: string;
  targetEmployeeName?: string;
}

export interface RequirementEvaluation {
  status: 'ready' | 'missing' | 'fraud_blocked';
  missingLabels: string[];
  blockedByName: string | null;
}

export interface GameState {
  day: number;
  cash: number;
  reputation: number;
  price: number;
  demandBase: number;
  baseCapacity: number;
  cmvGrey: number;
  cmvPremium: number;
  officeLevel: number;
  serverTier: number;
  serverLoad: number;
  lastActiveClients: number;
  outageToday: boolean;
  employees: Employee[];
  candidates: Candidate[];
  aiAgents: number;
  activeAiProject: ActiveAiProject | null;
  supplier: SupplierType;
  stock: number;
  dailyExpenses: number;
  lastProfit: number;
  lastRevenue: number;
  lastExpenses: number;
  history: HistoryPoint[];
  bills: BillItem[];
  accruedTaxes: number;
  taxPolicy: TaxPolicyId;
  taxEvasionRisk: number;
  totalEvaded: number;
  loanStrikes: number;
  pendingLawsuits: PendingLawsuit[];
  gameOverReason: string | null;
  stockAlertSent: boolean;
  territories: Record<TerritoryKey, TerritoryState>;
  activeCampaigns: Record<TerritoryKey, ActiveCampaign | null>;
  pendingRevenges: PendingRevenge[];
  emails: EmailItem[];
  newsTicker: string[];
  activeEvent: ActiveArcadeEvent | null;
  nextEventDay: number;
  economyEffect: EconomyEffect | null;
  // Sprint 5
  hrAutopilot: HrAutopilotConfig;
  cfoPolicy: CfoPolicyConfig;
  cfoReserveAlertDay: number;
  acquiredRivals: RivalCorpKey[];
  ipoCompleted: boolean;
}

const roundShare = (val: number): number => Math.round(val * 10) / 10;

const pushHeadline = (ticker: string[], headline: string): string[] => {
  const next = [headline, ...ticker];
  return next.slice(0, 12);
};

export const createEmail = (
  subject: string,
  body: string,
  currentDay: number,
  sender = 'Sistema',
  avatar = 'SYS',
  color = 'bg-zinc-600'
): EmailItem => ({
  id: Date.now() + Math.random(),
  sender,
  avatar,
  avatarColor: color,
  time: `Dia ${currentDay}`,
  subject,
  snippet: body.length > 62 ? `${body.substring(0, 62)}...` : body,
  body,
  read: false,
});

const cloneTerritories = (
  territories: Record<TerritoryKey, TerritoryState>
): Record<TerritoryKey, TerritoryState> => ({
  local: { ...territories.local, shares: { ...territories.local.shares } },
  regional: { ...territories.regional, shares: { ...territories.regional.shares } },
  nacional: { ...territories.nacional, shares: { ...territories.nacional.shares } },
  global: { ...territories.global, shares: { ...territories.global.shares } },
});

const createEmptyCampaignMap = (): Record<TerritoryKey, ActiveCampaign | null> => ({
  local: null,
  regional: null,
  nacional: null,
  global: null,
});

const randomEventInterval = (): number => Math.floor(Math.random() * 7) + 12;

export const getActiveCmv = (
  game: Pick<GameState, 'supplier' | 'cmvGrey' | 'cmvPremium'>
): number => (game.supplier === 'grey' ? game.cmvGrey : game.cmvPremium);

export const hasActiveExecutive = (
  employees: Employee[],
  role: 'Head RH' | 'CFO'
): boolean => employees.some((e) => e.seniority === role && !e.exposed);

export const calculateDynamicDailyExpenses = (
  territories: Record<TerritoryKey, TerritoryState>,
  dailyRevenue: number,
  hasCFO = false
): number => {
  const unlockedCount = TERRITORY_KEYS.filter((k) => territories[k].unlocked).length;
  const revRate = hasCFO ? REVENUE_OPEX_RATE * 0.5 : REVENUE_OPEX_RATE;
  return Math.round(
    BASE_DAILY_EXPENSES +
      unlockedCount * TERRITORY_DAILY_EXPENSE +
      dailyRevenue * revRate
  );
};

export const getCampaignCost = (baseCost: number, campaignsRun: number): number =>
  Math.round(baseCost * Math.pow(CAMPAIGN_ESCALATION_RATE, campaignsRun));

export const getGlobalWeightedShare = (
  territories: Record<TerritoryKey, TerritoryState>
): number => {
  const totalWeight = TERRITORY_KEYS.reduce((sum, k) => sum + territories[k].multiplier, 0);
  const weightedPlayer = TERRITORY_KEYS.reduce(
    (sum, k) => sum + territories[k].shares.player * territories[k].multiplier,
    0
  );
  return totalWeight > 0 ? weightedPlayer / totalWeight : 0;
};

export const calculateRealValuation = (game: GameState): number => {
  const last7 = game.history.slice(-7);
  const avgProfit7d =
    last7.length > 0 ? last7.reduce((sum, h) => sum + h.profit, 0) / last7.length : 0;
  const shareGlobal = getGlobalWeightedShare(game.territories);
  const totalDebts = game.bills.reduce((sum, b) => sum + b.amount, 0);

  return Math.max(
    0,
    Math.round(game.cash + avgProfit7d * 120 + shareGlobal * 5000 - totalDebts)
  );
};

export const getIpoStatus = (game: GameState): IpoStatus => {
  const valuation = calculateRealValuation(game);
  const hasOffice2 = game.officeLevel >= IPO_REQUIREMENTS.minOfficeLevel;
  const hasValuation = valuation >= IPO_REQUIREMENTS.minValuation;
  const hasAcquiredRival = game.acquiredRivals.length >= IPO_REQUIREMENTS.minAcquiredRivals;

  const officeScore = Math.min(1, game.officeLevel / IPO_REQUIREMENTS.minOfficeLevel) * 33.3;
  const valScore = Math.min(1, valuation / IPO_REQUIREMENTS.minValuation) * 33.4;
  const maScore =
    Math.min(1, game.acquiredRivals.length / IPO_REQUIREMENTS.minAcquiredRivals) * 33.3;

  return {
    valuation,
    hasOffice2,
    hasValuation,
    hasAcquiredRival,
    canIpo: hasOffice2 && hasValuation && hasAcquiredRival,
    progressPct: Math.min(100, Math.round(officeScore + valScore + maScore)),
  };
};

export const calculateCeoRanking = (game: GameState): CeoRankingResult => {
  const valuation = calculateRealValuation(game);
  let score = 50;

  if (valuation >= 3000000) score += 28;
  else if (valuation >= 2000000) score += 20;
  else if (valuation >= 1500000) score += 12;

  if (game.day <= 90) score += 18;
  else if (game.day <= 150) score += 12;
  else if (game.day <= 240) score += 6;

  score += game.acquiredRivals.length * 7;
  if (game.reputation >= 90) score += 6;
  if (game.totalEvaded === 0 && game.loanStrikes === 0) score += 6;

  if (score >= 95) return { grade: 'S+', title: 'Lenda de Wall Street', score };
  if (score >= 85) return { grade: 'S', title: 'Magnata Visionário', score };
  if (score >= 74) return { grade: 'A', title: 'CEO de Alta Performance', score };
  if (score >= 62) return { grade: 'B', title: 'Fundador Consistente', score };
  return { grade: 'C', title: 'Sobrevivente do Mercado', score };
};

export const createInitialGameState = (): GameState => {
  const initialTerritories = cloneTerritories(INITIAL_TERRITORIES);
  const initialDailyExpenses = calculateDynamicDailyExpenses(initialTerritories, 0, false);

  return {
    day: 1,
    cash: INITIAL_CASH,
    reputation: 100,
    price: 180,
    demandBase: 80,
    baseCapacity: 6,
    cmvGrey: 70,
    cmvPremium: 105,
    officeLevel: 0,
    serverTier: 0,
    serverLoad: 0,
    lastActiveClients: 0,
    outageToday: false,
    employees: [],
    candidates: [],
    aiAgents: 0,
    activeAiProject: null,
    supplier: 'premium',
    stock: 80,
    dailyExpenses: initialDailyExpenses,
    lastProfit: 0,
    lastRevenue: 0,
    lastExpenses: 0,
    history: Array.from({ length: HISTORY_DAYS }, (_, i) => ({
      time: `D-${HISTORY_DAYS - 1 - i}`,
      revenue: 0,
      expenses: 0,
      profit: 0,
      cash: INITIAL_CASH,
    })),
    bills: [],
    accruedTaxes: 0,
    taxPolicy: 'legal',
    taxEvasionRisk: 0,
    totalEvaded: 0,
    loanStrikes: 0,
    pendingLawsuits: [],
    gameOverReason: null,
    stockAlertSent: false,
    territories: initialTerritories,
    activeCampaigns: createEmptyCampaignMap(),
    pendingRevenges: [],
    emails: [
      {
        id: 1,
        sender: 'Nexus Capital',
        avatar: 'NC',
        avatarColor: 'bg-indigo-600',
        time: 'Dia 1',
        subject: 'Aporte Semente & Metas até o IPO',
        snippet: 'CEO, depositamos R$ 12 mil iniciais. Seu objetivo final é o IPO...',
        body: 'CEO, depositamos os R$ 12.000 iniciais em conta. Seu mandato é claro: escale a operação até a Sede Nível 2, alcance R$ 1,5M em Valuation e adquira pelo menos um rival via M&A para abrir capital (IPO). No mid-game, contrate um Head de RH e um CFO para delegar o microgerenciamento.',
        read: false,
      },
    ],
    newsTicker: [...INITIAL_NEWS_HEADLINES],
    activeEvent: null,
    nextEventDay: randomEventInterval(),
    economyEffect: null,
    hrAutopilot: {
      enabled: false,
      monthlyPayrollCap: 35000,
      priority: 'balanced',
    },
    cfoPolicy: {
      enabled: true,
      paymentMode: 'ceo_approval',
      safetyReserve: 10000,
    },
    cfoReserveAlertDay: -10,
    acquiredRivals: [],
    ipoCompleted: false,
  };
};

export const getTotalCapacity = (
  baseCapacity: number,
  employeeCount: number,
  aiAgents: number
): number =>
  baseCapacity +
  employeeCount * WORKFORCE_COSTS.employeeCapacity +
  aiAgents * WORKFORCE_COSTS.aiCapacity;

export const getActiveDumpingDailyCost = (
  territories: Record<TerritoryKey, TerritoryState>
): number =>
  TERRITORY_KEYS.reduce((acc, key) => {
    const t = territories[key];
    return acc + (t.unlocked && t.dumping ? t.dumpingDailyCost : 0);
  }, 0);

export const getMonthlyPayrollEstimate = (employees: Employee[], aiAgents: number): number =>
  employees.reduce((sum, e) => sum + e.salary, 0) + aiAgents * WORKFORCE_COSTS.aiMonthlyCost;

export const evaluateRoleRequirements = (
  employees: Employee[],
  requirements: RoleRequirement[]
): RequirementEvaluation => {
  if (requirements.length === 0) {
    return { status: 'ready', missingLabels: [], blockedByName: null };
  }

  const missingLabels: string[] = [];
  let blockedByName: string | null = null;

  for (const req of requirements) {
    const matching = employees.filter(
      (e) => e.department === req.department && req.seniorities.includes(e.seniority)
    );

    if (matching.length === 0) {
      missingLabels.push(req.label);
      continue;
    }

    const availableUnexposed = matching.filter((e) => !e.exposed);
    if (availableUnexposed.length === 0) {
      blockedByName = matching[0].name;
    }
  }

  if (blockedByName) {
    return { status: 'fraud_blocked', missingLabels, blockedByName };
  }
  if (missingLabels.length > 0) {
    return { status: 'missing', missingLabels, blockedByName: null };
  }
  return { status: 'ready', missingLabels: [], blockedByName: null };
};

const auditProjectStaff = (
  employees: Employee[],
  requirements: RoleRequirement[]
): { passed: boolean; culpritId: string | null; culpritName: string | null; missingRole: string | null } => {
  for (const req of requirements) {
    const matching = employees.filter(
      (e) => e.department === req.department && req.seniorities.includes(e.seniority)
    );
    if (matching.length === 0) {
      return { passed: false, culpritId: null, culpritName: null, missingRole: req.label };
    }
    const genuine = matching.find((e) => !e.isFraud);
    if (!genuine) {
      const fraud = matching.find((e) => e.isFraud) ?? matching[0];
      return {
        passed: false,
        culpritId: fraud.id,
        culpritName: fraud.name,
        missingRole: null,
      };
    }
  }
  return { passed: true, culpritId: null, culpritName: null, missingRole: null };
};

const pickRandom = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

const pickSeniority = (): StandardSeniority => {
  const r = Math.random();
  if (r < 0.25) return 'Júnior';
  if (r < 0.68) return 'Pleno';
  return 'Sênior';
};

const pickUniqueName = (usedNames: Set<string>): string => {
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidateName = `${pickRandom(CANDIDATE_FIRST_NAMES)} ${pickRandom(CANDIDATE_LAST_NAMES)}`;
    if (!usedNames.has(candidateName)) {
      usedNames.add(candidateName);
      return candidateName;
    }
  }
  return `${pickRandom(CANDIDATE_FIRST_NAMES)} ${pickRandom(CANDIDATE_LAST_NAMES)}`;
};

export const generateCandidateBatch = (
  existingNames: Set<string>,
  hasHeadRH: boolean
): Candidate[] => {
  const shuffledDepts = [...CORE_DEPARTMENTS].sort(() => Math.random() - 0.5);
  const usedNames = new Set(existingNames);
  const fraudChance = hasHeadRH ? HEAD_RH_FRAUD_CHANCE : CANDIDATE_FRAUD_CHANCE;

  return shuffledDepts.map((department, idx) => {
    const fullName = pickUniqueName(usedNames);
    const seniority = pickSeniority();
    const comp = SENIORITY_COMPENSATION[seniority];
    const isFraud = Math.random() < fraudChance;

    let salary = comp.salary;
    if (isFraud && Math.random() < 0.6) {
      salary = Math.round((salary * (0.88 + Math.random() * 0.06)) / 100) * 100;
    }

    const hiringFee = Math.round(salary * 0.5);
    const skills = [...DEPARTMENT_SKILLS[department][seniority]];

    return {
      id: `cand-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      name: fullName,
      department,
      seniority,
      skills,
      salary,
      hiringFee,
      isFraud,
    };
  });
};

const getPrimaryUnlockedTerritory = (
  territories: Record<TerritoryKey, TerritoryState>
): TerritoryKey => {
  const unlocked = TERRITORY_KEYS.filter((k) => territories[k].unlocked);
  return unlocked[unlocked.length - 1] ?? 'local';
};

const grantPlayerShare = (
  t: TerritoryState,
  amount: number,
  activeRivals: RivalCorpKey[]
): number => {
  let remaining = Math.min(amount, Math.max(0, 100 - t.shares.player));
  let gained = 0;
  const sortedRivals = [...activeRivals].sort((a, b) => t.shares[b] - t.shares[a]);

  for (const corp of sortedRivals) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, t.shares[corp]);
    if (take > 0) {
      t.shares[corp] = roundShare(Math.max(0, t.shares[corp] - take));
      t.shares.player = roundShare(Math.min(100, t.shares.player + take));
      remaining = roundShare(remaining - take);
      gained = roundShare(gained + take);
    }
  }
  return gained;
};

// --- Motor Diário de Simulação (GDD + Sprint 4 + Sprint 5) ---
export const processGameTick = (
  prev: GameState,
  businessModel: BusinessModelId
): GameState => {
  if (prev.gameOverReason || prev.activeEvent || prev.ipoCompleted) return prev;

  const next: GameState = {
    ...prev,
    outageToday: false,
    employees: prev.employees.map((e) => ({ ...e })),
    candidates: [...prev.candidates],
    history: [...prev.history],
    emails: [...prev.emails],
    bills: [...prev.bills],
    pendingLawsuits: [...prev.pendingLawsuits],
    newsTicker: [...prev.newsTicker],
    acquiredRivals: [...prev.acquiredRivals],
    hrAutopilot: { ...prev.hrAutopilot },
    cfoPolicy: { ...prev.cfoPolicy },
    economyEffect: prev.economyEffect ? { ...prev.economyEffect } : null,
    territories: cloneTerritories(prev.territories),
    activeCampaigns: {
      local: prev.activeCampaigns.local ? { ...prev.activeCampaigns.local } : null,
      regional: prev.activeCampaigns.regional ? { ...prev.activeCampaigns.regional } : null,
      nacional: prev.activeCampaigns.nacional ? { ...prev.activeCampaigns.nacional } : null,
      global: prev.activeCampaigns.global ? { ...prev.activeCampaigns.global } : null,
    },
    activeAiProject: prev.activeAiProject ? { ...prev.activeAiProject } : null,
    pendingRevenges: [...prev.pendingRevenges],
  };

  const activeRivals = RIVAL_CORPS.filter((c) => !next.acquiredRivals.includes(c));
  const newlyQueuedRevenges: PendingRevenge[] = [];
  let dumpingSubsidyTotal = 0;
  let eventCashPenalties = 0;
  const hasCFO = hasActiveExecutive(next.employees, 'CFO');
  const hasHeadRH = hasActiveExecutive(next.employees, 'Head RH');

  // 0. Ciclo macroeconômico ativo (Boom / Crise)
  if (next.economyEffect) {
    next.economyEffect.daysRemaining -= 1;
    if (next.economyEffect.daysRemaining <= 0) {
      next.newsTicker = pushHeadline(
        next.newsTicker,
        `ECONOMIA: Ciclo de ${next.economyEffect.label} encerrado — demanda global normalizada`
      );
      next.economyEffect = null;
    }
  }

  // 0.5. DELEGAÇÃO REAL: Piloto Automático do Head de RH (a cada 5 dias)
  if (hasHeadRH && next.hrAutopilot.enabled && next.day % 5 === 0) {
    const hrActions: string[] = [];

    // 1) Demite automaticamente blefadores expostos pagando rescisão legal se houver caixa
    const exposedList = next.employees.filter((e) => e.exposed);
    for (const fraudEmp of exposedList) {
      const severance = Math.round(fraudEmp.salary * SEVERANCE_MULTIPLIER);
      if (next.cash >= severance) {
        next.cash -= severance;
        next.employees = next.employees.filter((e) => e.id !== fraudEmp.id);
        hrActions.push(
          `Demissão legal de ${fraudEmp.name} (blefe) — rescisão ${formatBRL(severance)}`
        );
      }
    }

    // 2) Contrata automaticamente dentro da prioridade, respeitando Teto de Folha e limite da Sede
    const office = OFFICE_LEVELS[next.officeLevel];
    if (office && next.employees.length < office.maxEmployees) {
      const currentEmployeeSalaries = next.employees.reduce((s, e) => s + e.salary, 0);
      const remainingBudget = next.hrAutopilot.monthlyPayrollCap - currentEmployeeSalaries;

      // Define departamento prioritário
      let targetDept: CoreDepartmentId = 'Operações';
      if (next.hrAutopilot.priority === 'marketing') {
        targetDept = 'Marketing';
      } else if (next.hrAutopilot.priority === 'operations') {
        targetDept = 'Operações';
      } else {
        // Equilibrado: escolhe o departamento core com menos profissionais ativos
        const counts = CORE_DEPARTMENTS.map((dept) => ({
          dept,
          count: next.employees.filter((e) => e.department === dept && !e.exposed).length,
        })).sort((a, b) => a.count - b.count);
        targetDept = counts[0].dept;
      }

      // Escolhe melhor senioridade que cabe no teto de folha e no caixa atual
      const seniorityOrder: StandardSeniority[] =
        targetDept === 'Marketing' ? ['Pleno', 'Sênior', 'Júnior'] : ['Pleno', 'Júnior', 'Sênior'];

      const chosenSeniority = seniorityOrder.find((sen) => {
        const comp = SENIORITY_COMPENSATION[sen];
        return comp.salary <= remainingBudget && next.cash >= comp.hiringFee;
      });

      if (chosenSeniority) {
        const comp = SENIORITY_COMPENSATION[chosenSeniority];
        const usedNames = new Set(next.employees.map((e) => e.name));
        const empName = pickUniqueName(usedNames);
        const isFraud = Math.random() < HEAD_RH_FRAUD_CHANCE;

        const hired: Employee = {
          id: `auto-hr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: empName,
          department: targetDept,
          seniority: chosenSeniority,
          skills: [...DEPARTMENT_SKILLS[targetDept][chosenSeniority]],
          salary: comp.salary,
          hiringFee: comp.hiringFee,
          isFraud,
          exposed: false,
          hiredDay: next.day,
        };

        next.cash -= hired.hiringFee;
        next.employees.push(hired);
        hrActions.push(
          `Contratação: ${hired.name} (${hired.department} · ${hired.seniority}, ${formatBRL(hired.salary)}/mês)`
        );
      }
    }

    if (hrActions.length > 0) {
      next.emails.unshift(
        createEmail(
          'Resumo do Piloto Automático de RH',
          `Ações executadas pelo Head de RH no Dia ${next.day}: ${hrActions.join(' | ')}.`,
          next.day,
          'Head de RH (Auto)',
          'RH',
          'bg-amber-500'
        )
      );
    }
  }

  // 1. Ações trabalhistas agendadas por demissão sem rescisão
  const remainingLawsuits: PendingLawsuit[] = [];
  next.pendingLawsuits.forEach((lawsuit) => {
    if (next.day >= lawsuit.triggerDay) {
      if (Math.random() < UNPAID_DISMISSAL_LAWSUIT_CHANCE) {
        const fine = Math.round(lawsuit.salary * LAWSUIT_FINE_MULTIPLIER);
        next.cash -= fine;
        eventCashPenalties += fine;
        next.emails.unshift(
          createEmail(
            'Processo Trabalhista — Bloqueio Judicial',
            `A demissão sem rescisão de ${lawsuit.employeeName} resultou em condenação no TRT. Bloqueio judicial de ${formatBRL(fine)} (3x salário) debitado diretamente do caixa.`,
            next.day,
            'Justiça do Trabalho (TRT)',
            'TRT',
            'bg-[#FF453A]'
          )
        );
        next.newsTicker = pushHeadline(
          next.newsTicker,
          `TRT: Bloqueio judicial de ${formatBRL(fine)} aplicado por rescisão inadimplente`
        );
      }
    } else {
      remainingLawsuits.push(lawsuit);
    }
  });
  next.pendingLawsuits = remainingLawsuits;

  // 2. Revides pendentes de rivais ainda ativos
  next.pendingRevenges.forEach((rev) => {
    if (next.acquiredRivals.includes(rev.corp)) return;
    const t = next.territories[rev.territory];
    const actualSteal = Math.min(5, t.shares.player);
    if (actualSteal > 0) {
      t.shares.player = roundShare(Math.max(0, t.shares.player - actualSteal));
      t.shares[rev.corp] = roundShare(Math.min(100, t.shares[rev.corp] + actualSteal));
      const reasonText =
        rev.source === 'dumping'
          ? `A ${rev.corp.toUpperCase()} contra-atacou sua Guerra de Preços no ${t.name} e recuperou ${actualSteal}% de Market Share.`
          : `A ${rev.corp.toUpperCase()} reagiu à sua campanha e recuperou ${actualSteal}% de Market Share no ${t.name}.`;
      next.emails.unshift(
        createEmail(
          rev.source === 'dumping' ? 'Contra-ataque na Guerra de Preços' : 'Retaliação de Mercado',
          reasonText,
          next.day,
          rev.corp.toUpperCase(),
          rev.corp.substring(0, 2).toUpperCase(),
          'bg-[#FF453A]'
        )
      );
      next.newsTicker = pushHeadline(
        next.newsTicker,
        `WAR: ${rev.corp.toUpperCase()} contra-ataca e recupera ${actualSteal}% no ${t.name}`
      );
    }
  });
  next.pendingRevenges = [];

  // 3. Rivais Vivos (A cada 5 dias, apenas entre rivais não comprados)
  if (next.day % 5 === 0 && activeRivals.length >= 2) {
    const eligibleTerritories = TERRITORY_KEYS.filter((k) => {
      const t = next.territories[k];
      if (!t.unlocked) return false;
      const rivalsWithShare = activeRivals.filter((c) => t.shares[c] >= 3);
      return rivalsWithShare.length >= 2;
    });

    if (eligibleTerritories.length > 0) {
      const targetKey = pickRandom(eligibleTerritories);
      const t = next.territories[targetKey];
      const rivalsWithShare = activeRivals.filter((c) => t.shares[c] >= 3);
      const shuffled = [...rivalsWithShare].sort(() => Math.random() - 0.5);
      const attacker = shuffled[0];
      const defender = shuffled[1];
      const steal = Math.min(Math.floor(Math.random() * 3) + 2, t.shares[defender]);

      if (steal > 0) {
        t.shares[defender] = roundShare(Math.max(0, t.shares[defender] - steal));
        t.shares[attacker] = roundShare(Math.min(100, t.shares[attacker] + steal));
        next.newsTicker = pushHeadline(
          next.newsTicker,
          `RIVAIS: ${attacker.toUpperCase()} toma +${steal}% de share da ${defender.toUpperCase()} no ${t.name}`
        );
      }
    }
  }

  // 4. Campanhas de Mercado Ativas
  TERRITORY_KEYS.forEach((key) => {
    const camp = next.activeCampaigns[key];
    if (!camp) return;

    camp.elapsedDays += 1;

    if (camp.elapsedDays === camp.midpointDay && camp.requirements.length > 0) {
      const audit = auditProjectStaff(next.employees, camp.requirements);
      if (!audit.passed) {
        if (audit.culpritId) {
          next.employees = next.employees.map((e) =>
            e.id === audit.culpritId ? { ...e, exposed: true } : e
          );
          next.emails.unshift(
            createEmail(
              `Projeto Travado: ${audit.culpritName} blefou no currículo`,
              `Desastre na ${camp.name} (${next.territories[key].name}) no dia ${camp.elapsedDays} de ${camp.totalDays}: ${audit.culpritName} não possui domínio técnico real e travou a entrega. Os ${formatBRL(camp.cost)} investidos foram perdidos.`,
              next.day,
              'Diretoria de Operações',
              'RH',
              'bg-[#FF453A]'
            )
          );
          next.newsTicker = pushHeadline(
            next.newsTicker,
            `CRISE INTERNA: Campanha no ${next.territories[key].name} colapsa após blefe técnico`
          );
        } else {
          next.emails.unshift(
            createEmail(
              'Campanha Cancelada: Falta de Especialista',
              `A ${camp.name} no ${next.territories[key].name} foi interrompida por ausência de ${audit.missingRole}. Os ${formatBRL(camp.cost)} investidos foram perdidos.`,
              next.day,
              'Operações',
              'OPS',
              'bg-[#FF453A]'
            )
          );
        }
        next.activeCampaigns[key] = null;
        return;
      }
    }

    if (camp.elapsedDays >= camp.totalDays) {
      const t = next.territories[key];
      const targetGain =
        Math.floor(Math.random() * (camp.maxShareGain - camp.minShareGain + 1)) +
        camp.minShareGain;

      const sortedRivals = [...activeRivals].sort((a, b) => t.shares[b] - t.shares[a]);
      const primaryVictim = sortedRivals[0];
      const primaryVictimShare = primaryVictim ? t.shares[primaryVictim] : 0;

      const actualGained = grantPlayerShare(t, targetGain, activeRivals);

      if (t.shares.player >= 100 && t.dumping) {
        t.dumping = false;
      }

      next.emails.unshift(
        createEmail(
          `Campanha Concluída: ${camp.name}`,
          `A ação no ${t.name} conquistou +${actualGained}% de Market Share (seu domínio agora está em ${Math.floor(t.shares.player)}%).`,
          next.day,
          'Marketing & Growth',
          'MKT',
          'bg-[#32D74B]'
        )
      );
      next.newsTicker = pushHeadline(
        next.newsTicker,
        `EXPANSÃO: ${camp.name} adiciona +${actualGained}% de share no ${t.name}`
      );

      const revengeChance = t.shares.player > ANTI_LEADER_THRESHOLD ? 0.7 : 0.35;
      if (
        primaryVictim &&
        t.shares.player < 100 &&
        primaryVictimShare > 0 &&
        (primaryVictim === 'megacorp' || primaryVictim === 'vortex') &&
        Math.random() < revengeChance
      ) {
        newlyQueuedRevenges.push({
          corp: primaryVictim,
          territory: key,
          source: 'invasion',
        });
      }

      next.activeCampaigns[key] = null;
    }
  });

  // 5. Projeto de Implantação de Agente de IA
  if (next.activeAiProject) {
    const aiProj = next.activeAiProject;
    aiProj.elapsedDays += 1;

    if (aiProj.elapsedDays === aiProj.midpointDay) {
      const audit = auditProjectStaff(next.employees, [AI_DEPLOYMENT_REQUIREMENT]);
      if (!audit.passed) {
        if (audit.culpritId) {
          next.employees = next.employees.map((e) =>
            e.id === audit.culpritId ? { ...e, exposed: true } : e
          );
          next.emails.unshift(
            createEmail(
              `Implantação de IA Travada: ${audit.culpritName} não domina a stack`,
              `No dia ${aiProj.elapsedDays} de ${aiProj.totalDays}, ${audit.culpritName} falhou na configuração do Agente de IA. Os ${formatBRL(aiProj.cost)} foram perdidos.`,
              next.day,
              'Engenharia & RH',
              'AI',
              'bg-[#FF453A]'
            )
          );
        } else {
          next.emails.unshift(
            createEmail(
              'Implantação de IA Interrompida',
              `Projeto cancelado por falta de profissional Tech/IA. Os ${formatBRL(aiProj.cost)} foram perdidos.`,
              next.day,
              'Engenharia',
              'AI',
              'bg-[#FF453A]'
            )
          );
        }
        next.activeAiProject = null;
      }
    }

    if (next.activeAiProject && next.activeAiProject.elapsedDays >= next.activeAiProject.totalDays) {
      next.aiAgents += 1;
      next.activeAiProject = null;
      next.emails.unshift(
        createEmail(
          'Agente de IA em Produção',
          `Novo Agente de IA configurado com sucesso (+${WORKFORCE_COSTS.aiCapacity} clientes/dia de capacidade).`,
          next.day,
          'Tech & IA',
          'AI',
          'bg-[#0A84FF]'
        )
      );
      next.newsTicker = pushHeadline(
        next.newsTicker,
        'AUTOMAÇÃO: Novo Agente de IA entra em produção elevando capacidade operacional'
      );
    }
  }

  // 6. Desbloqueios, Dumping, Desgaste Natural & Coalizão Anti-Líder
  TERRITORY_KEYS.forEach((key, index) => {
    const t = next.territories[key];

    if (index > 0 && !t.unlocked) {
      const prevT = next.territories[TERRITORY_KEYS[index - 1]];
      if (prevT.shares.player >= 60) {
        t.unlocked = true;
        next.emails.unshift(
          createEmail(
            'Novo Mercado Desbloqueado',
            `Dominamos 60% do mercado anterior! O ${t.name} foi liberado para operações.`,
            next.day,
            'Diretoria',
            'DIR',
            'bg-[#32D74B]'
          )
        );
        next.newsTicker = pushHeadline(
          next.newsTicker,
          `EXPANSÃO: ${t.name} desbloqueado após domínio de 60% no mercado anterior`
        );
      }
    }

    if (!t.unlocked) return;

    if (t.dumping) {
      if (t.shares.player >= 100 || activeRivals.length === 0) {
        t.dumping = false;
      } else {
        dumpingSubsidyTotal += t.dumpingDailyCost;

        let highestCorp: RivalCorpKey = activeRivals[0];
        let highestShare = -1;
        activeRivals.forEach((corp) => {
          if (t.shares[corp] > highestShare) {
            highestShare = t.shares[corp];
            highestCorp = corp;
          }
        });

        const steal = Math.min(2, highestShare);
        if (steal > 0) {
          t.shares[highestCorp] = roundShare(Math.max(0, t.shares[highestCorp] - steal));
          t.shares.player = roundShare(Math.min(100, t.shares.player + steal));
        }

        if (t.shares.player >= 100) {
          t.shares.player = 100;
          t.dumping = false;
          next.emails.unshift(
            createEmail(
              'Domínio Total — Dumping Encerrado',
              `Você alcançou 100% de share no ${t.name}. Guerra de Preços encerrada automaticamente.`,
              next.day,
              'Inteligência de Mercado',
              'IM',
              'bg-[#32D74B]'
            )
          );
        } else {
          const dumpingCounterChance =
            t.shares.player > ANTI_LEADER_THRESHOLD
              ? DUMPING_COUNTER_ATTACK_CHANCE * 2
              : DUMPING_COUNTER_ATTACK_CHANCE;
          if (Math.random() < dumpingCounterChance) {
            newlyQueuedRevenges.push({
              corp: highestCorp,
              territory: key,
              source: 'dumping',
            });
          }
        }
      }
    }

    // Desgaste natural (-0.5%/dia) ou Coalizão Anti-Líder (-1.5%/dia se >65%) se ainda há rivais vivos
    if (!next.activeCampaigns[key] && t.shares.player > 0 && activeRivals.length > 0) {
      const isCoalition = t.shares.player > ANTI_LEADER_THRESHOLD;
      const decayAmount = isCoalition ? ANTI_LEADER_DECAY : NATURAL_SHARE_DECAY;
      const actualDrain = Math.min(decayAmount, t.shares.player);

      if (actualDrain > 0) {
        let absorber: RivalCorpKey = activeRivals[0];
        let bestShare = -1;
        activeRivals.forEach((c) => {
          if (t.shares[c] > bestShare) {
            bestShare = t.shares[c];
            absorber = c;
          }
        });

        t.shares.player = roundShare(Math.max(0, t.shares.player - actualDrain));
        t.shares[absorber] = roundShare(Math.min(100, t.shares[absorber] + actualDrain));
      }
    }
  });

  next.pendingRevenges = newlyQueuedRevenges;

  // 7. CADE (Antitruste a cada 20 dias se Monopólio >= 75% em 2+ territórios)
  if (next.day % CADE_INTERVAL_DAYS === 0) {
    const monopolyCount = TERRITORY_KEYS.filter(
      (k) => next.territories[k].unlocked && next.territories[k].shares.player >= 75
    ).length;

    if (monopolyCount >= 2 && Math.random() < CADE_FINE_CHANCE) {
      const fine = Math.max(1500, Math.round(Math.max(0, next.cash) * CADE_CASH_FINE_RATE));
      next.bills.push({
        id: Date.now() + Math.random(),
        type: 'fine',
        amount: fine,
        dueDay: next.day + 5,
        daysOverdue: 0,
        label: 'Multa CADE (Antitruste)',
      });
      next.emails.unshift(
        createEmail(
          'Processo Antitruste — CADE',
          `O CADE abriu processo regulatório por posição dominante (>= 75% de share) em ${monopolyCount} mercados simultâneos. Multa de ${formatBRL(fine)} (15% do caixa) lançada em Contas a Pagar.`,
          next.day,
          'CADE — Antitruste',
          'CAD',
          'bg-[#FF453A]'
        )
      );
      next.newsTicker = pushHeadline(
        next.newsTicker,
        `CADE: Investigação antitruste gera multa regulatória de ${formatBRL(fine)}`
      );
    }
  }

  // 8. Vendas, Demanda Macroeconômica e Infraestrutura de Servidores
  const economyMultiplier = next.economyEffect ? next.economyEffect.multiplier : 1.0;
  let currentCapacity = getTotalCapacity(next.baseCapacity, next.employees.length, next.aiAgents);
  let currentStock = next.stock;
  let totalRevenue = 0;
  let totalSales = 0;

  TERRITORY_KEYS.forEach((key) => {
    const t = next.territories[key];
    if (!t.unlocked) return;

    const tDemandMax = next.demandBase * t.multiplier * economyMultiplier;
    const activeDemand = Math.floor(
      tDemandMax * (t.shares.player / 100) * (next.reputation / 100)
    );

    let tPrice = next.price;
    if (t.shares.player >= 75) tPrice *= 1.2;
    if (t.dumping) tPrice *= 0.75;

    let salesHere = 0;
    if (businessModel === 'produto') {
      salesHere = Math.min(activeDemand, currentCapacity, currentStock);
      currentStock -= salesHere;
    } else {
      salesHere = Math.min(activeDemand, currentCapacity);
    }

    currentCapacity -= salesHere;
    totalSales += salesHere;
    totalRevenue += salesHere * tPrice;
  });

  next.stock = currentStock;
  next.lastActiveClients = totalSales;

  let dailyRevenue = totalRevenue;

  if (businessModel === 'servico') {
    const serverConfig = SERVER_TIERS[next.serverTier] ?? SERVER_TIERS[0];
    const load = (totalSales / serverConfig.capacity) * 100;
    next.serverLoad = Math.round(load * 10) / 10;

    if (load > SERVER_OVERLOAD_THRESHOLD && Math.random() < SERVER_OUTAGE_CHANCE) {
      dailyRevenue = 0;
      next.outageToday = true;
      next.reputation = Math.max(0, next.reputation - 10);
      next.emails.unshift(
        createEmail(
          'Outage Crítico nos Servidores!',
          `Sua infraestrutura (${serverConfig.name}) atingiu ${Math.round(load)}% de carga e saiu do ar. Receita de hoje zerada (R$ 0) e reputação -10%.`,
          next.day,
          'Infraestrutura & SRE',
          'SRE',
          'bg-[#FF453A]'
        )
      );
      next.newsTicker = pushHeadline(
        next.newsTicker,
        `OUTAGE: Servidores caíram a ${Math.round(load)}% de carga — faturamento do dia zerado`
      );
    }
  } else {
    next.serverLoad = 0;
  }

  const scaledDailyExpenses = calculateDynamicDailyExpenses(
    next.territories,
    dailyRevenue,
    hasCFO
  );
  next.dailyExpenses = scaledDailyExpenses;

  const dailyOpex = scaledDailyExpenses + dumpingSubsidyTotal;
  const cmv = getActiveCmv(next);

  // 9. Estoque e Logística (Produto)
  if (businessModel === 'produto') {
    if (next.stock === 0 && !next.stockAlertSent) {
      next.emails.unshift(
        createEmail(
          'Estoque Zerado!',
          'Suas vendas pararam por falta de inventário. Reponha o armazém na aba Operações.',
          next.day,
          'Diretor de Ops',
          'DO',
          'bg-[#FF453A]'
        )
      );
      next.stockAlertSent = true;
    }

    if (next.day % 7 === 0 && next.supplier === 'grey') {
      if (Math.random() < 0.2) {
        const penalty = Math.max(1200, totalSales * cmv * 3);
        next.cash -= penalty;
        eventCashPenalties += penalty;
        next.reputation = Math.max(0, next.reputation - 5);
        next.emails.unshift(
          createEmail(
            'Lote Apreendido / Extraviado',
            `Seu fornecedor offshore falhou na entrega. Prejuízo de ${formatBRL(penalty)} em multas contratuais e danos à marca.`,
            next.day,
            'Logística',
            'LOG',
            'bg-[#FF9F0A]'
          )
        );
      }
    }
  }

  // 10. Risco sistêmico da IA sem supervisão humana
  if (next.day % 7 === 0 && next.aiAgents > 0 && next.employees.length === 0) {
    if (Math.random() < 0.15) {
      next.reputation = Math.max(0, next.reputation - 15);
      next.cash -= 2000;
      eventCashPenalties += 2000;
      next.emails.unshift(
        createEmail(
          'Falha Crítica na IA',
          'Um Agente de IA alucinou sem supervisão humana. R$ 2.000 em reembolsos emitidos e reputação -15%.',
          next.day,
          'Suporte',
          'SUP',
          'bg-[#FF453A]'
        )
      );
    }
  }

  // 11. Impostos e Sonegação
  const taxConfig = TAX_POLICIES.find((p) => p.id === next.taxPolicy) ?? TAX_POLICIES[0];
  const taxAmount = dailyRevenue * taxConfig.rate;
  const evadedAmount = dailyRevenue * (0.18 - taxConfig.rate);

  next.accruedTaxes += taxAmount;
  next.totalEvaded += evadedAmount;
  const riskDelta = hasCFO ? taxConfig.dailyRiskIncrease * 0.5 : taxConfig.dailyRiskIncrease;
  next.taxEvasionRisk = Math.min(100, next.taxEvasionRisk + riskDelta);

  // 12. Geração de Faturas (Dia 15 e Dia 30)
  if (next.day % 15 === 0 && next.accruedTaxes > 0) {
    next.bills.push({
      id: Date.now() + Math.random(),
      type: 'tax',
      amount: next.accruedTaxes,
      dueDay: next.day + 5,
      daysOverdue: 0,
      label: 'Impostos (DAS/DARF)',
    });
    next.accruedTaxes = 0;
  }

  if (next.day % 30 === 0) {
    const payroll = getMonthlyPayrollEstimate(next.employees, next.aiAgents);
    if (payroll > 0) {
      next.bills.push({
        id: Date.now() + Math.random(),
        type: 'payroll',
        amount: payroll,
        dueDay: next.day + 5,
        daysOverdue: 0,
        label: 'Folha de Pagamento & IA',
      });
    }

    const currentOffice = OFFICE_LEVELS[next.officeLevel];
    if (currentOffice && currentOffice.monthlyRent > 0) {
      next.bills.push({
        id: Date.now() + Math.random(),
        type: 'rent',
        amount: currentOffice.monthlyRent,
        dueDay: next.day + 5,
        daysOverdue: 0,
        label: `Aluguel — ${currentOffice.shortName}`,
      });
    }

    if (businessModel === 'servico') {
      const serverConfig = SERVER_TIERS[next.serverTier];
      if (serverConfig && serverConfig.monthlyCost > 0) {
        next.bills.push({
          id: Date.now() + Math.random(),
          type: 'server',
          amount: serverConfig.monthlyCost,
          dueDay: next.day + 5,
          daysOverdue: 0,
          label: `Servidores — ${serverConfig.name}`,
        });
      }
    }

    if (next.taxEvasionRisk > 0 && Math.random() * 100 < next.taxEvasionRisk) {
      const fine = Math.max(1500, next.totalEvaded * 1.5);
      next.bills.push({
        id: Date.now() + Math.random(),
        type: 'fine',
        amount: fine,
        dueDay: next.day + 5,
        daysOverdue: 0,
        label: 'Multa Receita Federal',
      });
      next.emails.unshift(
        createEmail(
          'Autuação Fiscal!',
          `A Receita Federal detectou irregularidades nas declarações. Multa lançada em Contas a Pagar: ${formatBRL(fine)}.`,
          next.day,
          'Receita Federal',
          'RFB',
          'bg-[#FF453A]'
        )
      );
      next.taxEvasionRisk = 0;
      next.totalEvaded = 0;
    }
  }

  // 12.5. DELEGAÇÃO REAL: Política Financeira Automática do CFO (antes de aplicar juros!)
  if (hasCFO && next.cfoPolicy.enabled && next.bills.length > 0) {
    const remainingBills: BillItem[] = [];
    const blockedByReserve: BillItem[] = [];

    for (const bill of next.bills) {
      const isDueOrOverdue = next.day >= bill.dueDay;
      const isCoveredByMode =
        next.cfoPolicy.paymentMode === 'auto_all' ||
        bill.type === 'payroll' ||
        bill.type === 'server';

      if (isDueOrOverdue && isCoveredByMode) {
        if (next.cash - bill.amount >= next.cfoPolicy.safetyReserve) {
          next.cash -= bill.amount;
          continue; // Pago automaticamente pelo CFO sem atraso
        } else {
          blockedByReserve.push(bill);
          remainingBills.push(bill);
        }
      } else {
        remainingBills.push(bill);
      }
    }

    next.bills = remainingBills;

    if (blockedByReserve.length > 0 && next.day - next.cfoReserveAlertDay >= 3) {
      const billList = blockedByReserve
        .map((b) => `${b.label} (${formatBRL(b.amount)})`)
        .join(', ');
      next.emails.unshift(
        createEmail(
          'CFO: Aval Necessário — Reserva de Segurança',
          `O pagamento automático de ${billList} foi retido para não furar sua Reserva de Segurança de ${formatBRL(next.cfoPolicy.safetyReserve)}. Acesse a aba Financeiro para autorizar manualmente ou ajustar a reserva.`,
          next.day,
          'CFO (Tesouraria)',
          'CFO',
          'bg-[#30D158]'
        )
      );
      next.cfoReserveAlertDay = next.day;
    }
  }

  // 13. Faturas Vencidas
  next.bills = next.bills.map((b) => {
    const updated = { ...b };
    if (next.day > updated.dueDay) {
      updated.daysOverdue += 1;
      const interestRate = updated.type === 'shark' ? 0.04 : 0.02;
      updated.amount = updated.amount * (1 + interestRate);

      if (updated.daysOverdue % 5 === 0 && updated.type === 'payroll') {
        if (Math.random() < 0.35) {
          next.cash -= 12000;
          eventCashPenalties += 12000;
          next.emails.unshift(
            createEmail(
              'Processo Trabalhista!',
              'Bloqueio judicial em conta de R$ 12.000 devido a atraso crônico de salários.',
              next.day,
              'Justiça do Trabalho',
              'TRT',
              'bg-[#FF453A]'
            )
          );
        }
      }

      if (updated.daysOverdue % 7 === 0 && updated.type === 'shark') {
        if (Math.random() < 0.3) {
          next.cash -= 8000;
          eventCashPenalties += 8000;
          next.loanStrikes += 1;
          next.emails.unshift(
            createEmail(
              'Aviso do Agiota',
              'Nossos cobradores fizeram uma visita à sua operação. R$ 8.000 em danos materiais contabilizados.',
              next.day,
              'Cobra',
              'COB',
              'bg-zinc-900'
            )
          );
        }
      }

      if (updated.daysOverdue % 7 === 0 && updated.type === 'bank') {
        next.reputation = Math.max(0, next.reputation - 5);
        next.emails.unshift(
          createEmail(
            'Restrição de Crédito Bancário',
            'O atraso no Capital de Giro negativou o CNPJ da empresa. Reputação -5%.',
            next.day,
            'Banco Vértice PJ',
            'BV',
            'bg-[#FF9F0A]'
          )
        );
      }
    }
    return updated;
  });

  // 14. Fechamento de caixa diário
  const netOperationalProfit = dailyRevenue - dailyOpex;
  next.cash += netOperationalProfit;

  const totalDayExpenses = dailyOpex + eventCashPenalties;
  const totalDayNetProfit = dailyRevenue - totalDayExpenses;

  if (next.reputation < 100 && next.day % 7 === 0) {
    next.reputation = Math.min(100, next.reputation + 1);
  }

  // 15. Condições de derrota
  if (next.cash < BANKRUPTCY_THRESHOLD) {
    next.gameOverReason =
      'Falência decretada. Seu caixa ultrapassou o limite negativo suportável (-R$ 10.000).';
  } else if (next.loanStrikes >= 2) {
    next.gameOverReason =
      'O Agiota tomou o controle da sua empresa à força após reiterados calotes. Fim da linha.';
  }

  // 16. Disparo de Eventos Arcade (a cada 12–18 dias)
  if (!next.gameOverReason && next.day >= next.nextEventDay) {
    const eligibleEvents = ARCADE_EVENTS.filter((ev) => {
      if (ev.requiresEmployee && next.employees.length === 0) return false;
      if (ev.id === 'vortex_poaching' && next.acquiredRivals.includes('vortex')) return false;
      return true;
    });

    if (eligibleEvents.length > 0) {
      const chosen = pickRandom(eligibleEvents);
      const activeEvent: ActiveArcadeEvent = {
        ...chosen,
        triggeredDay: next.day,
      };

      if (chosen.id === 'vortex_poaching' && next.employees.length > 0) {
        const bestEmployee = [...next.employees].sort((a, b) => b.salary - a.salary)[0];
        activeEvent.targetEmployeeId = bestEmployee.id;
        activeEvent.targetEmployeeName = bestEmployee.name;
        activeEvent.description = `A rival VORTEX abordou ${bestEmployee.name} (${bestEmployee.department} · ${bestEmployee.seniority}, ${formatBRL(bestEmployee.salary)}/mês) com uma oferta agressiva e exige resposta hoje.`;
      }

      next.activeEvent = activeEvent;
      next.nextEventDay = next.day + randomEventInterval();
    }
  }

  const nextHistoryPoint: HistoryPoint = {
    time: `Dia ${next.day}`,
    revenue: Math.round(dailyRevenue),
    expenses: Math.round(totalDayExpenses),
    profit: Math.round(totalDayNetProfit),
    cash: Math.round(next.cash),
  };

  return {
    ...next,
    day: next.day + 1,
    lastProfit: totalDayNetProfit,
    lastRevenue: dailyRevenue,
    lastExpenses: totalDayExpenses,
    history: [...next.history.slice(1), nextHistoryPoint],
  };
};

// --- Resolução de Eventos Arcade ---
export const resolveArcadeEvent = (prev: GameState, choice: 'A' | 'B'): GameState => {
  const ev = prev.activeEvent;
  if (!ev) return prev;

  const next: GameState = {
    ...prev,
    employees: prev.employees.map((e) => ({ ...e })),
    territories: cloneTerritories(prev.territories),
    emails: [...prev.emails],
    newsTicker: [...prev.newsTicker],
    activeEvent: null,
  };

  const activeRivals = RIVAL_CORPS.filter((c) => !next.acquiredRivals.includes(c));
  const primaryKey = getPrimaryUnlockedTerritory(next.territories);
  const primaryT = next.territories[primaryKey];

  switch (ev.id) {
    case 'ddos_or_strike': {
      if (choice === 'A') {
        next.cash -= 3500;
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'OPERAÇÃO: Contingência emergencial neutraliza ataque e protege entregas'
        );
      } else {
        next.reputation = Math.max(0, next.reputation - 12);
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'CRISE: Paralisação operacional derruba confiança de clientes (-12% reputação)'
        );
      }
      break;
    }

    case 'viral_influencer': {
      if (choice === 'A') {
        next.cash -= 2500;
        if (Math.random() < 0.5) {
          const gained = grantPlayerShare(primaryT, 8, activeRivals);
          next.reputation = Math.min(100, next.reputation + 6);
          next.emails.unshift(
            createEmail(
              'Viralização Positiva!',
              `A parceria com o influencer explodiu! Você conquistou +${gained}% de share no ${primaryT.name} e +6% de reputação.`,
              next.day,
              'Marketing & PR',
              'PR',
              'bg-[#32D74B]'
            )
          );
          next.newsTicker = pushHeadline(
            next.newsTicker,
            `VIRAL: Campanha com criador impulsiona +${gained}% de share no ${primaryT.name}`
          );
        } else {
          next.reputation = Math.max(0, next.reputation - 10);
          next.emails.unshift(
            createEmail(
              'Polêmica com Influencer',
              'O criador patrocinado se envolveu em controvérsia horas após o anúncio. Os R$ 2.500 foram perdidos e a reputação caiu -10%.',
              next.day,
              'Marketing & PR',
              'PR',
              'bg-[#FF453A]'
            )
          );
          next.newsTicker = pushHeadline(
            next.newsTicker,
            'PR: Polêmica de influencer respinga na marca (-10% reputação)'
          );
        }
      } else {
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'MÍDIA: Empresa opta por não embarcar em campanha viral de alto risco'
        );
      }
      break;
    }

    case 'vortex_poaching': {
      const targetId = ev.targetEmployeeId;
      const targetEmp = next.employees.find((e) => e.id === targetId);
      if (targetEmp) {
        if (choice === 'A') {
          targetEmp.salary = Math.round((targetEmp.salary * 1.2) / 100) * 100;
          next.newsTicker = pushHeadline(
            next.newsTicker,
            `TALENTOS: Empresa cobre proposta da VORTEX e retém ${targetEmp.name}`
          );
        } else {
          next.employees = next.employees.filter((e) => e.id !== targetId);
          const loss = Math.min(3, primaryT.shares.player);
          if (loss > 0 && !next.acquiredRivals.includes('vortex')) {
            primaryT.shares.player = roundShare(primaryT.shares.player - loss);
            primaryT.shares.vortex = roundShare(Math.min(100, primaryT.shares.vortex + loss));
          }
          next.newsTicker = pushHeadline(
            next.newsTicker,
            `TALENTOS: VORTEX contrata ${targetEmp.name} e avança +${loss}% no ${primaryT.name}`
          );
        }
      }
      break;
    }

    case 'economic_boom': {
      next.economyEffect = {
        type: 'boom',
        label: 'Boom +30%',
        multiplier: 1.3,
        daysRemaining: 10,
      };
      if (choice === 'A') {
        next.cash -= 2000;
        const gained = grantPlayerShare(primaryT, 3, activeRivals);
        next.newsTicker = pushHeadline(
          next.newsTicker,
          `BOOM ECONÔMICO: Demanda global +30% por 10 dias · ação relâmpago soma +${gained}% no ${primaryT.name}`
        );
      } else {
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'BOOM ECONÔMICO: Corte de juros aquece consumo em +30% pelos próximos 10 dias'
        );
      }
      break;
    }

    case 'economic_crisis': {
      next.economyEffect = {
        type: 'crisis',
        label: 'Crise -25%',
        multiplier: 0.75,
        daysRemaining: 10,
      };
      if (choice === 'A') {
        next.cash -= 2800;
        next.reputation = Math.min(100, next.reputation + 5);
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'CRISE ECONÔMICA: Demanda retrai -25% por 10 dias — pacote de retenção sustenta marca'
        );
      } else {
        next.reputation = Math.max(0, next.reputation - 5);
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'CRISE ECONÔMICA: Consumo encolhe -25% por 10 dias e pressiona margens'
        );
      }
      break;
    }

    case 'press_spotlight': {
      if (choice === 'A') {
        next.cash -= 2200;
        next.reputation = Math.min(100, next.reputation + 8);
        const gained = grantPlayerShare(primaryT, 4, activeRivals);
        if (next.taxPolicy !== 'legal') {
          next.taxEvasionRisk = Math.min(100, next.taxEvasionRisk + 10);
        }
        next.newsTicker = pushHeadline(
          next.newsTicker,
          `IMPRENSA: Matéria de capa impulsiona reputação e +${gained}% no ${primaryT.name}`
        );
      } else {
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'IMPRENSA: Startup mantém operação discreta e declina capa de revista'
        );
      }
      break;
    }

    case 'b2b_enterprise_deal': {
      if (choice === 'A') {
        next.cash += 5500;
        next.reputation = Math.max(0, next.reputation - 5);
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'CONTRATO B2B: Adiantamento de R$ 5.500 reforça liquidez imediata'
        );
      } else {
        next.reputation = Math.min(100, next.reputation + 4);
        next.newsTicker = pushHeadline(
          next.newsTicker,
          'QUALIDADE: Empresa prioriza SLA premium e ganha +4% em reputação'
        );
      }
      break;
    }
  }

  return next;
};

// --- Ações Puras de Estado ---
export const updateHrAutopilot = (
  prev: GameState,
  patch: Partial<HrAutopilotConfig>
): GameState => ({
  ...prev,
  hrAutopilot: { ...prev.hrAutopilot, ...patch },
});

export const updateCfoPolicy = (
  prev: GameState,
  patch: Partial<CfoPolicyConfig>
): GameState => ({
  ...prev,
  cfoPolicy: { ...prev.cfoPolicy, ...patch },
});

export const acquireRival = (prev: GameState, corp: RivalCorpKey): GameState => {
  const target = MA_RIVALS.find((r) => r.corp === corp);
  if (!target) return prev;
  if (prev.acquiredRivals.includes(corp) || prev.cash < target.cost) return prev;

  const territories = cloneTerritories(prev.territories);
  let totalAbsorbedPoints = 0;

  TERRITORY_KEYS.forEach((key) => {
    const t = territories[key];
    const rivalShare = t.shares[corp];
    if (rivalShare > 0) {
      t.shares[corp] = 0;
      t.shares.player = roundShare(Math.min(100, t.shares.player + rivalShare));
      totalAbsorbedPoints = roundShare(totalAbsorbedPoints + rivalShare);
      if (t.shares.player >= 100 && t.dumping) {
        t.dumping = false;
      }
    }
  });

  return {
    ...prev,
    cash: prev.cash - target.cost,
    territories,
    acquiredRivals: [...prev.acquiredRivals, corp],
    pendingRevenges: prev.pendingRevenges.filter((r) => r.corp !== corp),
    emails: [
      createEmail(
        `M&A Concluído: ${target.name} Incorporada!`,
        `A aquisição hostil da ${target.name} por ${formatBRL(target.cost)} foi fechada. Você absorveu 100% do Market Share dela em todos os territórios (${totalAbsorbedPoints.toFixed(1)} pontos percentuais somados) e a concorrente foi removida do mercado.`,
        prev.day,
        'M&A & Corporate Dev',
        'MA',
        'bg-[#0A84FF]'
      ),
      ...prev.emails,
    ],
    newsTicker: pushHeadline(
      prev.newsTicker,
      `M&A HISTÓRICO: ${target.name} adquirida por ${formatBRL(target.cost)} — 100% do Market Share absorvido`
    ),
  };
};

export const triggerIpoExit = (prev: GameState): GameState => {
  const status = getIpoStatus(prev);
  if (!status.canIpo) return prev;
  return {
    ...prev,
    ipoCompleted: true,
    newsTicker: pushHeadline(
      prev.newsTicker,
      `IPO NA BOLSA: Abertura de capital concluída com Valuation de ${formatBRL(status.valuation)}!`
    ),
  };
};

export const upgradeOffice = (prev: GameState): GameState => {
  const nextLevel = prev.officeLevel + 1;
  const targetOffice = OFFICE_LEVELS[nextLevel];
  if (!targetOffice || prev.cash < targetOffice.moveCost) return prev;

  return {
    ...prev,
    cash: prev.cash - targetOffice.moveCost,
    officeLevel: nextLevel,
    newsTicker: pushHeadline(
      prev.newsTicker,
      `ESTRUTURA: Empresa migra para ${targetOffice.name} (capacidade de até ${targetOffice.maxEmployees} pessoas)`
    ),
    emails: [
      createEmail(
        `Mudança Concluída: ${targetOffice.name}`,
        `A empresa mudou oficialmente para ${targetOffice.name}. Novos limites: até ${targetOffice.maxEmployees} profissionais, ${targetOffice.maxAiAgents} Agente(s) de IA e estoque de até ${targetOffice.maxStock} un. Aluguel de ${formatBRL(targetOffice.monthlyRent)}/mês faturado todo dia 30.`,
        prev.day,
        'Operações',
        'OPS',
        'bg-[#0A84FF]'
      ),
      ...prev.emails,
    ],
  };
};

export const upgradeServerTier = (prev: GameState): GameState => {
  const nextTier = prev.serverTier + 1;
  const targetServer = SERVER_TIERS[nextTier];
  if (!targetServer || prev.cash < targetServer.setupCost) return prev;

  return {
    ...prev,
    cash: prev.cash - targetServer.setupCost,
    serverTier: nextTier,
    newsTicker: pushHeadline(
      prev.newsTicker,
      `INFRAESTRUTURA: Upgrade de servidores para ${targetServer.name} (${targetServer.capacity} clientes/dia)`
    ),
    emails: [
      createEmail(
        `Infraestrutura Atualizada: ${targetServer.name}`,
        `Migração concluída para ${targetServer.name}. Capacidade de rede ampliada para ${targetServer.capacity} clientes/dia (mensalidade de ${formatBRL(targetServer.monthlyCost)} faturada todo dia 30).`,
        prev.day,
        'Infraestrutura & SRE',
        'SRE',
        'bg-[#0A84FF]'
      ),
      ...prev.emails,
    ],
  };
};

export const openRecruitmentProcess = (prev: GameState): GameState => {
  if (prev.cash < RECRUITMENT_FEE) return prev;
  const existingNames = new Set(prev.employees.map((e) => e.name));
  const hasHeadRH = hasActiveExecutive(prev.employees, 'Head RH');
  const candidates = generateCandidateBatch(existingNames, hasHeadRH);

  return {
    ...prev,
    cash: prev.cash - RECRUITMENT_FEE,
    candidates,
  };
};

export const hireCandidate = (prev: GameState, candidateId: string): GameState => {
  const office = OFFICE_LEVELS[prev.officeLevel];
  if (!office || prev.employees.length >= office.maxEmployees) return prev;

  const candidate = prev.candidates.find((c) => c.id === candidateId);
  if (!candidate || prev.cash < candidate.hiringFee) return prev;

  const newEmployee: Employee = {
    ...candidate,
    exposed: false,
    hiredDay: prev.day,
  };

  return {
    ...prev,
    cash: prev.cash - candidate.hiringFee,
    employees: [...prev.employees, newEmployee],
    candidates: prev.candidates.filter((c) => c.id !== candidateId),
  };
};

export const hireExecutive = (prev: GameState, role: 'Head RH' | 'CFO'): GameState => {
  const office = OFFICE_LEVELS[prev.officeLevel];
  if (!office || prev.employees.length >= office.maxEmployees) return prev;
  if (prev.employees.some((e) => e.seniority === role)) return prev;

  const config = EXECUTIVE_ROLES.find((r) => r.role === role);
  if (!config || prev.cash < config.hiringFee) return prev;

  const usedNames = new Set(prev.employees.map((e) => e.name));
  const execName = pickUniqueName(usedNames);

  const newExec: Employee = {
    id: `exec-${role}-${Date.now()}`,
    name: execName,
    department: config.department,
    seniority: config.role,
    skills: [...config.skills],
    salary: config.salary,
    hiringFee: config.hiringFee,
    isFraud: false,
    exposed: false,
    hiredDay: prev.day,
  };

  const nextEmployees = [...prev.employees, newExec];
  return {
    ...prev,
    cash: prev.cash - config.hiringFee,
    employees: nextEmployees,
    dailyExpenses: calculateDynamicDailyExpenses(
      prev.territories,
      prev.lastRevenue,
      hasActiveExecutive(nextEmployees, 'CFO')
    ),
    newsTicker: pushHeadline(
      prev.newsTicker,
      `C-LEVEL: ${execName} assume cadeira de ${config.role} e libera painel de delegação`
    ),
  };
};

export const fireEmployee = (
  prev: GameState,
  employeeId: string,
  mode: 'legal' | 'unpaid'
): GameState => {
  const emp = prev.employees.find((e) => e.id === employeeId);
  if (!emp) return prev;

  const nextEmployees = prev.employees.filter((e) => e.id !== employeeId);
  const nextDailyExpenses = calculateDynamicDailyExpenses(
    prev.territories,
    prev.lastRevenue,
    hasActiveExecutive(nextEmployees, 'CFO')
  );

  if (mode === 'legal') {
    const severance = Math.round(emp.salary * SEVERANCE_MULTIPLIER);
    if (prev.cash < severance) return prev;
    return {
      ...prev,
      cash: prev.cash - severance,
      employees: nextEmployees,
      dailyExpenses: nextDailyExpenses,
    };
  }

  const triggerDelay = Math.floor(Math.random() * LAWSUIT_MAX_WINDOW_DAYS) + 1;
  const pendingLawsuit: PendingLawsuit = {
    id: `law-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    employeeName: emp.name,
    salary: emp.salary,
    triggerDay: prev.day + triggerDelay,
  };

  return {
    ...prev,
    employees: nextEmployees,
    dailyExpenses: nextDailyExpenses,
    pendingLawsuits: [...prev.pendingLawsuits, pendingLawsuit],
  };
};

export const startAiDeployment = (prev: GameState): GameState => {
  const office = OFFICE_LEVELS[prev.officeLevel];
  if (!office) return prev;
  if (prev.activeAiProject) return prev;
  if (prev.aiAgents >= office.maxAiAgents) return prev;
  if (prev.cash < WORKFORCE_COSTS.aiDeployCost) return prev;

  const reqEval = evaluateRoleRequirements(prev.employees, [AI_DEPLOYMENT_REQUIREMENT]);
  if (reqEval.status !== 'ready') return prev;

  return {
    ...prev,
    cash: prev.cash - WORKFORCE_COSTS.aiDeployCost,
    activeAiProject: {
      id: `ai-${Date.now()}`,
      elapsedDays: 0,
      totalDays: WORKFORCE_COSTS.aiDeployDays,
      midpointDay: Math.ceil(WORKFORCE_COSTS.aiDeployDays / 2),
      cost: WORKFORCE_COSTS.aiDeployCost,
    },
  };
};

export const startMarketCampaign = (
  prev: GameState,
  tKey: TerritoryKey,
  tierId: CampaignTierId
): GameState => {
  const t = prev.territories[tKey];
  if (!t.unlocked || t.shares.player >= 100) return prev;
  if (prev.activeCampaigns[tKey]) return prev;

  const def = CAMPAIGN_DEFINITIONS.find((c) => c.id === tierId);
  if (!def || !def.allowedTerritories.includes(tKey)) return prev;

  const escalatedCost = getCampaignCost(def.cost, t.campaignsRun);
  if (prev.cash < escalatedCost) return prev;

  const reqEval = evaluateRoleRequirements(prev.employees, def.requirements);
  if (reqEval.status !== 'ready') return prev;

  const territories = cloneTerritories(prev.territories);
  territories[tKey].campaignsRun += 1;

  const newCampaign: ActiveCampaign = {
    id: `camp-${tKey}-${Date.now()}`,
    territory: tKey,
    tierId: def.id,
    name: def.name,
    cost: escalatedCost,
    elapsedDays: 0,
    totalDays: def.durationDays,
    midpointDay: Math.ceil(def.durationDays / 2),
    minShareGain: def.minShareGain,
    maxShareGain: def.maxShareGain,
    requirements: def.requirements,
  };

  return {
    ...prev,
    cash: prev.cash - escalatedCost,
    territories,
    activeCampaigns: {
      ...prev.activeCampaigns,
      [tKey]: newCampaign,
    },
  };
};

export const buyStockUnits = (prev: GameState, units: number): GameState => {
  const office = OFFICE_LEVELS[prev.officeLevel];
  if (!office) return prev;
  if (units > 200 && !office.unlocksLargeBatch) return prev;
  if (prev.stock + units > office.maxStock) return prev;

  const cost = units * getActiveCmv(prev);
  if (prev.cash < cost) return prev;

  return {
    ...prev,
    cash: prev.cash - cost,
    stock: prev.stock + units,
    stockAlertSent: false,
  };
};

export const takeCreditOffer = (prev: GameState, offer: CreditOffer): GameState => {
  const alreadyActive = prev.bills.some((b) => b.type === offer.type);
  if (alreadyActive) return prev;

  if (offer.type === 'bank') {
    const hasOverdue = prev.bills.some((b) => b.daysOverdue > 0);
    if (prev.reputation < offer.minReputation || hasOverdue) return prev;
  }

  return {
    ...prev,
    cash: prev.cash + offer.principal,
    bills: [
      ...prev.bills,
      {
        id: Date.now() + Math.random(),
        type: offer.type,
        amount: offer.repaymentAmount,
        dueDay: prev.day + offer.termDays,
        daysOverdue: 0,
        label: offer.type === 'bank' ? `Empréstimo (${offer.institution})` : 'Dívida (Agiota)',
      },
    ],
  };
};

export const settleBill = (prev: GameState, id: number): GameState => {
  const bill = prev.bills.find((b) => b.id === id);
  if (!bill || prev.cash < bill.amount) return prev;

  return {
    ...prev,
    cash: prev.cash - bill.amount,
    bills: prev.bills.filter((b) => b.id !== id),
  };
};

export const toggleTerritoryDumping = (
  prev: GameState,
  tKey: TerritoryKey
): GameState => {
  const t = prev.territories[tKey];
  if (!t.unlocked) return prev;
  if (!t.dumping && t.shares.player >= 100) return prev;

  return {
    ...prev,
    territories: {
      ...prev.territories,
      [tKey]: { ...t, dumping: !t.dumping },
    },
  };
};
