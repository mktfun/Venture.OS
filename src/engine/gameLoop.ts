import {
  BANKRUPTCY_THRESHOLD,
  BASE_DAILY_EXPENSES,
  BusinessModelId,
  CreditOffer,
  DUMPING_COUNTER_ATTACK_CHANCE,
  HISTORY_DAYS,
  INITIAL_CASH,
  INITIAL_TERRITORIES,
  OFFICE_LEVELS,
  RIVAL_CORPS,
  RivalCorpKey,
  SUPPLIERS,
  SupplierType,
  TAX_POLICIES,
  TERRITORY_KEYS,
  TaxPolicyId,
  TerritoryKey,
  TerritoryState,
  WORKFORCE_COSTS,
  formatBRL,
} from '../data/constants';

export interface HistoryPoint {
  time: string;
  revenue: number;
  expenses: number;
  profit: number;
  cash: number;
}

export interface BillItem {
  id: number;
  type: 'tax' | 'payroll' | 'fine' | 'shark' | 'rent' | 'bank';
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

export interface PendingRevenge {
  corp: RivalCorpKey;
  territory: TerritoryKey;
  source: 'invasion' | 'dumping';
}

export interface GameState {
  day: number;
  cash: number;
  reputation: number;
  price: number;
  demandBase: number;
  officeLevel: number;
  employees: number;
  aiAgents: number;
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
  gameOverReason: string | null;
  stockAlertSent: boolean;
  territories: Record<TerritoryKey, TerritoryState>;
  pendingRevenges: PendingRevenge[];
  emails: EmailItem[];
}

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
  snippet: body.length > 56 ? `${body.substring(0, 56)}...` : body,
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

export const createInitialGameState = (): GameState => ({
  day: 1,
  cash: INITIAL_CASH,
  reputation: 100,
  price: 0,
  demandBase: 0,
  officeLevel: 0,
  employees: 0,
  aiAgents: 0,
  supplier: 'premium',
  stock: 100,
  dailyExpenses: BASE_DAILY_EXPENSES,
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
  gameOverReason: null,
  stockAlertSent: false,
  territories: cloneTerritories(INITIAL_TERRITORIES),
  pendingRevenges: [],
  emails: [
    {
      id: 1,
      sender: 'Nexus Capital',
      avatar: 'NC',
      avatarColor: 'bg-indigo-600',
      time: 'Dia 1',
      subject: 'Expectativas da Diretoria',
      snippet: 'CEO, alocamos os R$ 15 mil iniciais em caixa. O capital está apertado...',
      body: 'CEO, alocamos os R$ 15 mil iniciais em conta. Com o capital enxuto e operando em Home Office (máx. 1 operador, sem IA), cada decisão conta. Faça upgrade da Estrutura Física na aba Operações para escalar equipe e automação, e gerencie impostos, aluguel e folha na aba Financeiro.',
      read: false,
    },
  ],
});

export const getTotalCapacity = (employees: number, aiAgents: number): number =>
  WORKFORCE_COSTS.baseCapacity +
  employees * WORKFORCE_COSTS.employeeCapacity +
  aiAgents * WORKFORCE_COSTS.aiCapacity;

export const getActiveDumpingDailyCost = (
  territories: Record<TerritoryKey, TerritoryState>
): number =>
  TERRITORY_KEYS.reduce((acc, key) => {
    const t = territories[key];
    return acc + (t.unlocked && t.dumping ? t.dumpingDailyCost : 0);
  }, 0);

// --- Motor Diário de Simulação (Fase 3A) ---
export const processGameTick = (
  prev: GameState,
  businessModel: BusinessModelId
): GameState => {
  if (prev.gameOverReason) return prev;

  const next: GameState = {
    ...prev,
    history: [...prev.history],
    emails: [...prev.emails],
    bills: [...prev.bills],
    territories: cloneTerritories(prev.territories),
    pendingRevenges: [...prev.pendingRevenges],
  };

  const newlyQueuedRevenges: PendingRevenge[] = [];
  let dumpingSubsidyTotal = 0;
  let eventCashPenalties = 0;

  // 1. Processar revides pendentes da IA (Invasão ou Contra-ataque por Dumping)
  next.pendingRevenges.forEach((rev) => {
    const t = next.territories[rev.territory];
    const actualSteal = Math.min(5, t.shares.player);
    if (actualSteal > 0) {
      t.shares.player -= actualSteal;
      t.shares[rev.corp] += actualSteal;
      const reasonText =
        rev.source === 'dumping'
          ? `A ${rev.corp.toUpperCase()} contra-atacou sua Guerra de Preços no ${t.name} com subsídios cruzados e recuperou ${actualSteal}% de Market Share.`
          : `A ${rev.corp.toUpperCase()} reagiu à sua invasão e recuperou ${actualSteal}% de Market Share no ${t.name} através de uma campanha agressiva.`;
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
    }
  });
  next.pendingRevenges = [];

  // 2. Desbloqueio de territórios e Guerra de Preços (Dumping calibrado)
  TERRITORY_KEYS.forEach((key, index) => {
    const t = next.territories[key];

    // Desbloqueio progressivo ao atingir 60% do mercado anterior
    if (index > 0 && !t.unlocked) {
      const prevT = next.territories[TERRITORY_KEYS[index - 1]];
      if (prevT.shares.player >= 60) {
        t.unlocked = true;
        next.emails.unshift(
          createEmail(
            'Novo Mercado Desbloqueado',
            `Parabéns! Dominamos 60% do mercado anterior. O ${t.name} acaba de ser desbloqueado para operações.`,
            next.day,
            'Diretoria',
            'DIR',
            'bg-[#32D74B]'
          )
        );
      }
    }

    // Guerra de Preços (Dumping)
    if (t.unlocked && t.dumping) {
      // Desliga automaticamente caso já esteja em 100%
      if (t.shares.player >= 100) {
        t.shares.player = 100;
        t.dumping = false;
      } else {
        // Subsídio diário fixo da Guerra de Preços
        dumpingSubsidyTotal += t.dumpingDailyCost;

        // Identifica maior rival
        let highestCorp: RivalCorpKey = 'megacorp';
        let highestShare = -1;
        RIVAL_CORPS.forEach((corp) => {
          if (t.shares[corp] > highestShare) {
            highestShare = t.shares[corp];
            highestCorp = corp;
          }
        });

        const steal = Math.min(2, highestShare);
        if (steal > 0) {
          t.shares[highestCorp] -= steal;
          t.shares.player += steal;
        }

        // Desliga automaticamente ao atingir 100% de share
        if (t.shares.player >= 100) {
          t.shares.player = 100;
          t.dumping = false;
          next.emails.unshift(
            createEmail(
              'Domínio Total — Dumping Encerrado',
              `Você alcançou 100% de Market Share no ${t.name}. A Guerra de Preços foi desligada automaticamente para preservar suas margens e interromper o subsídio de ${formatBRL(t.dumpingDailyCost)}/dia.`,
              next.day,
              'Inteligência de Mercado',
              'IM',
              'bg-[#32D74B]'
            )
          );
        } else if (Math.random() < DUMPING_COUNTER_ATTACK_CHANCE) {
          // 15% de chance diária de contra-ataque rival enquanto Dumping estiver ativo
          newlyQueuedRevenges.push({
            corp: highestCorp,
            territory: key,
            source: 'dumping',
          });
        }
      }
    }
  });

  next.pendingRevenges = newlyQueuedRevenges;

  // 3. Cálculo de vendas e demanda real
  let currentCapacity = getTotalCapacity(next.employees, next.aiAgents);
  let currentStock = next.stock;
  let totalRevenue = 0;
  let totalSales = 0;

  TERRITORY_KEYS.forEach((key) => {
    const t = next.territories[key];
    if (!t.unlocked) return;

    const tDemandMax = next.demandBase * t.multiplier;
    const activeDemand = Math.floor(
      tDemandMax * (t.shares.player / 100) * (next.reputation / 100)
    );

    let tPrice = next.price;
    if (t.shares.player >= 75) tPrice *= 1.2; // Bônus de Monopólio
    if (t.dumping) tPrice *= 0.75; // Penalidade de margem do Dumping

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
  const dailyRevenue = totalRevenue;
  const dailyOpex = next.dailyExpenses + dumpingSubsidyTotal;
  const cmv = SUPPLIERS[next.supplier].cmv;

  // 4. Avisos de estoque e logística (Produto)
  if (businessModel === 'produto') {
    if (next.stock === 0 && !next.stockAlertSent) {
      next.emails.unshift(
        createEmail(
          'Estoque Zerado!',
          'Suas vendas pararam por falta de inventário. Vá na aba Operações e compre um novo lote urgente.',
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

  // 5. Risco sistêmico da IA sem supervisão humana
  if (next.day % 7 === 0 && next.aiAgents > 0 && next.employees === 0) {
    if (Math.random() < 0.15) {
      next.reputation = Math.max(0, next.reputation - 15);
      next.cash -= 2000;
      eventCashPenalties += 2000;
      next.emails.unshift(
        createEmail(
          'Falha Crítica na IA',
          'Um Agente de IA alucinou sem supervisão humana. R$ 2.000 em reembolsos emitidos e reputação danificada em -15%.',
          next.day,
          'Suporte',
          'SUP',
          'bg-[#FF453A]'
        )
      );
    }
  }

  // 6. Impostos e Sonegação
  const taxConfig = TAX_POLICIES.find((p) => p.id === next.taxPolicy) ?? TAX_POLICIES[0];
  const taxAmount = dailyRevenue * taxConfig.rate;
  const evadedAmount = dailyRevenue * (0.18 - taxConfig.rate);

  next.accruedTaxes += taxAmount;
  next.totalEvaded += evadedAmount;
  next.taxEvasionRisk = Math.min(100, next.taxEvasionRisk + taxConfig.dailyRiskIncrease);

  // 7. Geração de Faturas (Dia 15 e Dia 30)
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
    // Folha de pagamento
    const payroll =
      next.employees * WORKFORCE_COSTS.employeeMonthlySalary +
      next.aiAgents * WORKFORCE_COSTS.aiMonthlyCost;
    if (payroll > 0) {
      next.bills.push({
        id: Date.now() + Math.random(),
        type: 'payroll',
        amount: payroll,
        dueDay: next.day + 5,
        daysOverdue: 0,
        label: 'Folha de Pagamento',
      });
    }

    // Aluguel da Estrutura Física (cai nas Contas a Pagar todo dia 30)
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

    // Malha fina da Receita Federal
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

  // 8. Processamento de faturas vencidas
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
            'O atraso no Capital de Giro negativou o CNPJ da empresa. Reputação reduzida em -5%.',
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

  // 9. Fechamento de caixa diário
  const netOperationalProfit = dailyRevenue - dailyOpex;
  next.cash += netOperationalProfit;

  const totalDayExpenses = dailyOpex + eventCashPenalties;
  const totalDayNetProfit = dailyRevenue - totalDayExpenses;

  if (next.reputation < 100 && next.day % 7 === 0) {
    next.reputation = Math.min(100, next.reputation + 1);
  }

  // 10. Condições de derrota
  if (next.cash < BANKRUPTCY_THRESHOLD) {
    next.gameOverReason =
      'Falência decretada. Seu caixa ultrapassou o limite negativo suportável (-R$ 10.000).';
  } else if (next.loanStrikes >= 2) {
    next.gameOverReason =
      'O Agiota tomou o controle da sua empresa à força após reiterados calotes. Fim da linha.';
  }

  // Mantém janela de 14 dias com Receita, Despesas/OPEX, Lucro Líquido e Caixa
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

// --- Ações Puras de Estado ---
export const upgradeOffice = (prev: GameState): GameState => {
  const nextLevel = prev.officeLevel + 1;
  const targetOffice = OFFICE_LEVELS[nextLevel];
  if (!targetOffice || prev.cash < targetOffice.moveCost) return prev;

  return {
    ...prev,
    cash: prev.cash - targetOffice.moveCost,
    officeLevel: nextLevel,
    emails: [
      createEmail(
        `Mudança Concluída: ${targetOffice.name}`,
        `A empresa mudou oficialmente para ${targetOffice.name}. Novos limites: até ${targetOffice.maxEmployees} operadores e ${targetOffice.maxAiAgents} Agente(s) de IA. Aluguel mensal de ${formatBRL(targetOffice.monthlyRent)} será faturado todo dia 30.`,
        prev.day,
        'Operações',
        'OPS',
        'bg-[#0A84FF]'
      ),
      ...prev.emails,
    ],
  };
};

export const hireWorkforceAsset = (
  prev: GameState,
  type: 'employee' | 'ai'
): GameState => {
  const office = OFFICE_LEVELS[prev.officeLevel];
  if (!office) return prev;

  if (type === 'employee') {
    if (prev.employees >= office.maxEmployees || prev.cash < WORKFORCE_COSTS.employeeHireCost) {
      return prev;
    }
    return {
      ...prev,
      cash: prev.cash - WORKFORCE_COSTS.employeeHireCost,
      employees: prev.employees + 1,
    };
  }

  if (prev.aiAgents >= office.maxAiAgents || prev.cash < WORKFORCE_COSTS.aiDeployCost) {
    return prev;
  }
  return {
    ...prev,
    cash: prev.cash - WORKFORCE_COSTS.aiDeployCost,
    aiAgents: prev.aiAgents + 1,
  };
};

export const buyStockUnits = (prev: GameState, units: number): GameState => {
  const office = OFFICE_LEVELS[prev.officeLevel];
  if (units > 200 && !office?.unlocksLargeBatch) return prev;
  const cost = units * SUPPLIERS[prev.supplier].cmv;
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

export const executeInvasion = (prev: GameState, tKey: TerritoryKey): GameState => {
  const t = prev.territories[tKey];
  if (!t.unlocked || prev.cash < t.cost || t.shares.player >= 100) return prev;

  const territories = cloneTerritories(prev.territories);
  const nt = territories[tKey];

  let victim: RivalCorpKey = 'megacorp';
  let highest = -1;
  RIVAL_CORPS.forEach((corp) => {
    if (nt.shares[corp] > highest) {
      highest = nt.shares[corp];
      victim = corp;
    }
  });

  let stealAmount = Math.floor(Math.random() * 8) + 8;
  stealAmount = Math.min(stealAmount, nt.shares[victim]);

  nt.shares[victim] -= stealAmount;
  nt.shares.player = Math.min(100, nt.shares.player + stealAmount);

  const emails = [...prev.emails];
  if (nt.shares.player >= 100 && nt.dumping) {
    nt.dumping = false;
    emails.unshift(
      createEmail(
        'Domínio Total — Dumping Encerrado',
        `Sua invasão selou 100% de Market Share no ${nt.name}. A Guerra de Preços foi desligada automaticamente.`,
        prev.day,
        'Inteligência de Mercado',
        'IM',
        'bg-[#32D74B]'
      )
    );
  }

  let pendingRevenges = prev.pendingRevenges;
  if (
    nt.shares.player < 100 &&
    (victim === 'megacorp' || victim === 'vortex') &&
    Math.random() < 0.35
  ) {
    pendingRevenges = [
      ...prev.pendingRevenges,
      { corp: victim, territory: tKey, source: 'invasion' },
    ];
  }

  return {
    ...prev,
    cash: prev.cash - t.cost,
    territories,
    pendingRevenges,
    emails,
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
