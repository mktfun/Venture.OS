import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Box,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  Globe,
  Landmark,
  Mail,
  Pause,
  Play,
  ShieldCheck,
  Skull,
  Terminal,
  Users,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  BUSINESS_CATEGORIES,
  BusinessModelId,
  CategoryOption,
  CreditOffer,
  GAME_SPEEDS,
  GameSpeedId,
  OFFICE_LEVELS,
  SupplierType,
  TaxPolicyId,
  TerritoryKey,
  fadeTransition,
  formatBRL,
  springLayout,
  springTap,
  theme,
} from './data/constants';
import {
  GameState,
  buyStockUnits,
  createInitialGameState,
  executeInvasion,
  getActiveDumpingDailyCost,
  getTotalCapacity,
  hireWorkforceAsset,
  processGameTick,
  settleBill,
  takeCreditOffer,
  toggleTerritoryDumping,
  upgradeOffice,
} from './engine/gameLoop';
import { FinanceTab } from './components/FinanceTab';
import { MarketTab } from './components/MarketTab';
import { MotionButton } from './components/MotionButton';
import { OperationsTab } from './components/OperationsTab';

type TabId = 'dashboard' | 'upgrades' | 'finance' | 'market' | 'inbox';
type ChartViewMode = 'revenue' | 'cash' | 'profitExpenses';

const CHART_MODES: Array<{ id: ChartViewMode; label: string }> = [
  { id: 'revenue', label: 'Receita' },
  { id: 'cash', label: 'Caixa' },
  { id: 'profitExpenses', label: 'Lucro / Despesa' },
];

export default function App() {
  const [gameState, setGameState] = useState<'onboarding' | 'playing' | 'gameover'>('onboarding');
  const [onboardingStep, setOnboardingStep] = useState(0);

  const [companyName, setCompanyName] = useState('');
  const [businessModel, setBusinessModel] = useState<BusinessModelId>('produto');
  const [category, setCategory] = useState('');

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [chartMode, setChartMode] = useState<ChartViewMode>('revenue');
  const [expandedEmailId, setExpandedEmailId] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [gameSpeed, setGameSpeed] = useState<GameSpeedId>('1x');

  const [game, setGame] = useState<GameState>(() => createInitialGameState());

  // Efeito dedicado ao Game Over para transição limpa
  useEffect(() => {
    if (game.gameOverReason) {
      setGameState('gameover');
    }
  }, [game.gameOverReason]);

  // Loop do Tempo Estratégico (1x = 2.5s / dia, 2x = 1.2s / dia)
  useEffect(() => {
    if (gameState !== 'playing' || isPaused) return;

    const currentSpeed = GAME_SPEEDS.find((s) => s.id === gameSpeed) ?? GAME_SPEEDS[0];
    const interval = setInterval(() => {
      setGame((prev) => processGameTick(prev, businessModel));
    }, currentSpeed.intervalMs);

    return () => clearInterval(interval);
  }, [gameState, isPaused, gameSpeed, businessModel]);

  const handleNextStep = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (onboardingStep === 0 && companyName.trim()) {
      setOnboardingStep(1);
    }
  };

  const handleStartGame = (catData: CategoryOption) => {
    setCategory(catData.name);
    setGame((prev) => ({
      ...prev,
      price: catData.price,
      demandBase: catData.demandBase,
    }));
    setGameState('playing');
  };

  const resetGame = () => {
    setGame(createInitialGameState());
    setCompanyName('');
    setBusinessModel('produto');
    setCategory('');
    setOnboardingStep(0);
    setActiveTab('dashboard');
    setChartMode('revenue');
    setExpandedEmailId(null);
    setIsPaused(false);
    setGameSpeed('1x');
    setGameState('onboarding');
  };

  // --- Handlers conectados ao Motor ---
  const handleUpgradeOffice = () => setGame((prev) => upgradeOffice(prev));
  const handleBuyAsset = (type: 'employee' | 'ai') =>
    setGame((prev) => hireWorkforceAsset(prev, type));
  const handleBuyStock = (units: number) => setGame((prev) => buyStockUnits(prev, units));
  const handleToggleSupplier = (supplier: SupplierType) =>
    setGame((prev) => ({ ...prev, supplier }));
  const handleChangeTaxPolicy = (taxPolicy: TaxPolicyId) =>
    setGame((prev) => ({ ...prev, taxPolicy }));
  const handleTakeCredit = (offer: CreditOffer) =>
    setGame((prev) => takeCreditOffer(prev, offer));
  const handlePayBill = (id: number) => setGame((prev) => settleBill(prev, id));
  const handleInvade = (tKey: TerritoryKey) => setGame((prev) => executeInvasion(prev, tKey));
  const handleToggleDumping = (tKey: TerritoryKey) =>
    setGame((prev) => toggleTerritoryDumping(prev, tKey));

  const toggleEmail = (id: number) => {
    setExpandedEmailId((prev) => (prev === id ? null : id));
    setGame((prev) => ({
      ...prev,
      emails: prev.emails.map((e) => (e.id === id ? { ...e, read: true } : e)),
    }));
  };

  // --- Métricas Derivadas ---
  const currentOffice = OFFICE_LEVELS[game.officeLevel];
  const valuation = Math.max(0, game.cash + (game.lastProfit > 0 ? game.lastProfit * 100 : 0));
  const profitColor = game.lastProfit >= 0 ? 'text-[#32D74B]' : 'text-[#FF453A]';
  const capacityTotal = getTotalCapacity(game.employees, game.aiAgents);
  const unreadEmails = game.emails.filter((e) => !e.read).length;
  const activeDumpingCost = getActiveDumpingDailyCost(game.territories);
  const activeSpeedMeta = GAME_SPEEDS.find((s) => s.id === gameSpeed) ?? GAME_SPEEDS[0];

  const navItems: Array<{
    id: TabId;
    icon: React.ComponentType<{ size?: number }>;
    label: string;
    badge: number | null;
  }> = [
    { id: 'dashboard', icon: BarChart3, label: 'Visão Geral', badge: null },
    { id: 'upgrades', icon: Zap, label: 'Operações', badge: null },
    {
      id: 'finance',
      icon: Landmark,
      label: 'Financeiro',
      badge: game.bills.length > 0 ? game.bills.length : null,
    },
    { id: 'market', icon: Globe, label: 'Mercado', badge: null },
    {
      id: 'inbox',
      icon: Mail,
      label: 'Caixa de Entrada',
      badge: unreadEmails > 0 ? unreadEmails : null,
    },
  ];

  return (
    <div
      className={`min-h-screen ${theme.bgCanvas} text-white flex overflow-hidden selection:bg-[#0A84FF]/30`}
    >
      {/* MODAL GAME OVER */}
      <AnimatePresence>
        {gameState === 'gameover' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              transition={springLayout}
              className={`${theme.surfaceElevated} p-8 rounded-2xl max-w-md w-full text-center border-[#FF453A]/30`}
            >
              <div className="w-16 h-16 bg-[#FF453A]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Skull size={32} className="text-[#FF453A]" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Empresa Liquidada</h2>
              <p className="text-sm text-[#EBEBF5]/70 mb-8 leading-relaxed">
                {game.gameOverReason}
              </p>
              <MotionButton onClick={resetGame} variant="primary" className="w-full">
                Começar Nova Empresa
              </MotionButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {gameState === 'onboarding' ? (
        <div className="w-full min-h-screen flex items-center justify-center p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={`step-${onboardingStep}`}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`w-full max-w-xl ${theme.surfaceElevated} rounded-2xl p-8`}
            >
              <div className="flex items-center space-x-3 mb-8">
                <div className="w-10 h-10 bg-[#0A84FF] rounded-xl flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                  <Terminal className="text-white" size={20} />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">Venture.OS</h1>
                  <p className="text-sm text-[#EBEBF5]/60">
                    Registro de Entidade · Passo {onboardingStep + 1} de 3
                  </p>
                </div>
              </div>

              {onboardingStep === 0 && (
                <form onSubmit={handleNextStep} className="space-y-6">
                  <div className="space-y-2 group">
                    <label
                      htmlFor="company-name"
                      className="text-sm font-medium text-[#EBEBF5]/65 group-focus-within:text-[#0A84FF] transition-colors duration-200 block"
                    >
                      Razão Social / Nome da Startup
                    </label>
                    <input
                      id="company-name"
                      type="text"
                      required
                      autoFocus
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-[#000000] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-[#EBEBF5]/30 focus:outline-none focus:border-[#0A84FF] focus:ring-4 focus:ring-[#0A84FF]/25 transition-all duration-200"
                      placeholder="Ex: Nexus Corp, Vértice Tech..."
                    />
                    <p className="text-xs text-[#EBEBF5]/50 pt-1">
                      Capital semente inicial: R$ 15.000 · Sede inicial: Home Office
                    </p>
                  </div>
                  <MotionButton type="submit" className="w-full mt-4">
                    <span>Continuar</span>
                    <ChevronRight size={18} />
                  </MotionButton>
                </form>
              )}

              {onboardingStep === 1 && (
                <div className="space-y-5">
                  <p className="text-sm font-medium text-[#EBEBF5]/65">
                    Selecione o Macro-Modelo de Operação
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        id: 'produto' as BusinessModelId,
                        title: 'Produto Físico',
                        icon: Box,
                        desc: 'Envolve estoque, CMV, fornecedores e lotes maiores ao evoluir o galpão.',
                      },
                      {
                        id: 'servico' as BusinessModelId,
                        title: 'Serviço / Digital',
                        icon: Briefcase,
                        desc: 'Focado em equipe e software, margem elevada e forte dependência de RH.',
                      },
                    ].map((mod) => (
                      <motion.button
                        key={mod.id}
                        type="button"
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={springTap}
                        onClick={() => {
                          setBusinessModel(mod.id);
                          setOnboardingStep(2);
                        }}
                        className={`${theme.surfaceElevated} p-5 rounded-xl text-left hover:bg-[#2C2C2E] transition-colors outline-none cursor-pointer`}
                      >
                        <mod.icon size={26} className="text-[#0A84FF] mb-3" />
                        <h3 className="font-semibold text-base mb-1">{mod.title}</h3>
                        <p className="text-xs text-[#EBEBF5]/60 leading-relaxed">{mod.desc}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {onboardingStep === 2 && (
                <div className="space-y-5">
                  <p className="text-sm font-medium text-[#EBEBF5]/65">
                    Especifique o Nicho de Mercado
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {BUSINESS_CATEGORIES[businessModel].map((cat) => (
                      <motion.button
                        key={cat.id}
                        type="button"
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={springTap}
                        onClick={() => handleStartGame(cat)}
                        className={`${theme.surfaceElevated} p-5 rounded-xl text-left hover:bg-[#2C2C2E] transition-colors outline-none cursor-pointer`}
                      >
                        <h3 className="font-semibold text-base mb-1">{cat.shortTitle}</h3>
                        <p className="text-xs text-[#EBEBF5]/60 tabular-nums">{cat.subtitle}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <>
          {/* --- SIDEBAR --- */}
          <aside
            className={`w-64 flex flex-col z-20 shrink-0 border-r border-white/[0.08] ${theme.materialTranslucent}`}
          >
            <div className="p-6 flex items-center space-x-3 mb-1">
              <div className="w-8 h-8 bg-[#0A84FF] rounded-lg flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] shrink-0">
                <Building2 className="text-white" size={16} />
              </div>
              <div className="overflow-hidden">
                <h2 className="font-semibold text-sm truncate">{companyName}</h2>
                <p className="text-xs text-[#EBEBF5]/55 truncate">
                  {category} · {currentOffice.shortName}
                </p>
              </div>
            </div>

            <nav className="flex-1 px-3 space-y-1 relative">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg outline-none relative group cursor-pointer"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute inset-0 bg-[#1C1C1E] border border-white/[0.08] shadow-sm rounded-lg"
                        transition={springLayout}
                      />
                    )}
                    <div
                      className={`flex items-center space-x-3 relative z-10 transition-colors duration-200 ${
                        isActive ? 'text-white' : 'text-[#EBEBF5]/60 group-hover:text-white'
                      }`}
                    >
                      <item.icon size={18} />
                      <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
                    </div>
                    {item.badge !== null && (
                      <span className="relative z-10 text-xs font-semibold text-[#FF453A] tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* --- ÁREA PRINCIPAL --- */}
          <main className="flex-1 flex flex-col h-screen relative bg-[#0A0A0C] min-w-0">
            <div className="flex-1 overflow-y-auto relative z-10">
              {/* HEADER (Vidro Translúcido Sticky) */}
              <header
                className={`sticky top-0 min-h-[72px] px-8 py-3 flex items-center justify-between gap-6 z-40 border-b border-white/[0.08] ${theme.materialTranslucent}`}
              >
                {/* Controles de Tempo + Seletor de Velocidade 1x / 2x */}
                <div className="flex items-center gap-4 border-r border-white/10 pr-6 shrink-0">
                  <motion.button
                    type="button"
                    aria-label={isPaused ? 'Retomar simulação' : 'Pausar simulação'}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.92 }}
                    transition={springTap}
                    onClick={() => setIsPaused((p) => !p)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center border border-white/10 transition-colors cursor-pointer shrink-0 ${
                      isPaused
                        ? 'bg-[#FF453A]/20 text-[#FF453A]'
                        : 'bg-[#32D74B]/20 text-[#32D74B]'
                    }`}
                  >
                    {isPaused ? (
                      <Pause size={17} fill="currentColor" />
                    ) : (
                      <Play size={17} fill="currentColor" />
                    )}
                  </motion.button>

                  {/* Seletor Discreto de Velocidade (1x = 2.5s, 2x = 1.2s) */}
                  <div
                    className="flex items-center p-0.5 rounded-lg bg-black/45 border border-white/[0.08]"
                    role="group"
                    aria-label="Velocidade da simulação"
                  >
                    {GAME_SPEEDS.map((spd) => {
                      const active = gameSpeed === spd.id;
                      return (
                        <button
                          key={spd.id}
                          type="button"
                          title={spd.description}
                          onClick={() => setGameSpeed(spd.id)}
                          className={`relative px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            active ? 'text-white' : 'text-[#EBEBF5]/50 hover:text-white/80'
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="speedPill"
                              transition={springLayout}
                              className="absolute inset-0 bg-[#2C2C2E] border border-white/10 rounded-md"
                            />
                          )}
                          <span className="relative z-10 tabular-nums">{spd.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-w-[66px]">
                    <p className="text-[11px] text-[#EBEBF5]/55 leading-tight">
                      {isPaused ? 'Pausado' : activeSpeedMeta.description}
                    </p>
                    <p className="text-sm font-semibold tabular-nums">Dia {game.day}</p>
                  </div>
                </div>

                {/* Indicadores Financeiros Centrais */}
                <div className="flex items-center gap-10 flex-1 min-w-0">
                  <div>
                    <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Caixa</p>
                    <p
                      className={`text-xl font-semibold tabular-nums ${
                        game.cash < 0 ? 'text-[#FF453A]' : 'text-white'
                      }`}
                    >
                      {formatBRL(game.cash)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Lucro / Dia</p>
                    <p className={`text-lg font-medium tabular-nums ${profitColor}`}>
                      {game.lastProfit >= 0 ? '+' : ''}
                      {formatBRL(game.lastProfit)}
                    </p>
                  </div>

                  {businessModel === 'produto' && (
                    <div>
                      <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Estoque</p>
                      <p
                        className={`text-lg font-medium tabular-nums ${
                          game.stock <= 0 ? 'text-[#FF453A]' : 'text-white'
                        }`}
                      >
                        {game.stock.toLocaleString('pt-BR')} un
                      </p>
                    </div>
                  )}
                </div>

                {/* Valuation */}
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Valuation Est.</p>
                  <p className="text-lg font-semibold text-[#0A84FF] tabular-nums">
                    {formatBRL(valuation)}
                  </p>
                </div>
              </header>

              {/* CONTEÚDO DAS ABAS */}
              <div className="p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={fadeTransition}
                    className="max-w-5xl mx-auto"
                  >
                    {/* === ABA: VISÃO GERAL === */}
                    {activeTab === 'dashboard' && (
                      <div className="space-y-6">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-semibold tracking-tight text-white">
                              Desempenho Geral
                            </h3>
                            <p className="text-sm text-[#EBEBF5]/55 mt-0.5 tabular-nums">
                              Sede: {currentOffice.name} · OPEX base: {formatBRL(game.dailyExpenses)}/dia
                              {activeDumpingCost > 0
                                ? ` · Subsídio Dumping: ${formatBRL(activeDumpingCost)}/dia`
                                : ''}
                            </p>
                          </div>
                        </div>

                        {/* KPIs */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          {[
                            {
                              label: 'Reputação da Marca',
                              val: `${game.reputation}%`,
                              icon: ShieldCheck,
                              color: game.reputation >= 70 ? '#32D74B' : '#FF453A',
                            },
                            {
                              label: 'Cap. Atendimento / Dia',
                              val: `${capacityTotal.toLocaleString('pt-BR')} un`,
                              icon: Users,
                              color: '#0A84FF',
                            },
                            {
                              label: 'Ticket Médio',
                              val: formatBRL(game.price),
                              icon: Activity,
                              color: '#BF5AF2',
                            },
                          ].map((kpi) => (
                            <div
                              key={kpi.label}
                              className={`${theme.surfaceElevated} rounded-2xl p-5 flex items-center justify-between`}
                            >
                              <div>
                                <p className="text-xs text-[#EBEBF5]/60 mb-1">{kpi.label}</p>
                                <p
                                  className="text-2xl font-semibold tabular-nums tracking-tight"
                                  style={{ color: kpi.color }}
                                >
                                  {kpi.val}
                                </p>
                              </div>
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: `${kpi.color}20` }}
                              >
                                <kpi.icon size={20} style={{ color: kpi.color }} />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Gráfico com Segmented Control estilo Apple (14 dias) */}
                        <div className={`${theme.surfaceElevated} rounded-2xl p-6 flex flex-col`}>
                          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                            <div>
                              <h4 className="text-sm font-semibold text-white">
                                {chartMode === 'revenue' && 'Receita Bruta Diária (Últimos 14 dias)'}
                                {chartMode === 'cash' && 'Evolução do Saldo em Caixa (Últimos 14 dias)'}
                                {chartMode === 'profitExpenses' &&
                                  'Lucro Líquido vs. Despesas / OPEX (Últimos 14 dias)'}
                              </h4>
                              {chartMode === 'profitExpenses' && (
                                <div className="flex items-center gap-4 text-xs text-[#EBEBF5]/65 mt-1">
                                  <span className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-[#32D74B]" />
                                    Lucro Líquido
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-[#FF453A]" />
                                    Despesas / OPEX
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Segmented Control Apple HIG com layoutId */}
                            <div className="flex items-center p-1 rounded-xl bg-black/50 border border-white/[0.08]">
                              {CHART_MODES.map((mode) => {
                                const isSelected = chartMode === mode.id;
                                return (
                                  <button
                                    key={mode.id}
                                    type="button"
                                    onClick={() => setChartMode(mode.id)}
                                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                                      isSelected
                                        ? 'text-white'
                                        : 'text-[#EBEBF5]/55 hover:text-white/85'
                                    }`}
                                  >
                                    {isSelected && (
                                      <motion.div
                                        layoutId="chartFilterIndicator"
                                        transition={springLayout}
                                        className="absolute inset-0 bg-[#2C2C2E] border border-white/10 rounded-lg shadow-sm"
                                      />
                                    )}
                                    <span className="relative z-10">{mode.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart
                                data={game.history}
                                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                              >
                                <defs>
                                  <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0A84FF" stopOpacity={0.38} />
                                    <stop offset="95%" stopColor="#0A84FF" stopOpacity={0} />
                                  </linearGradient>
                                  <linearGradient id="gradCash" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#32D74B" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#32D74B" stopOpacity={0} />
                                  </linearGradient>
                                  <linearGradient id="gradExpenses" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FF453A" stopOpacity={0.32} />
                                    <stop offset="95%" stopColor="#FF453A" stopOpacity={0} />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid
                                  stroke="rgba(255,255,255,0.05)"
                                  vertical={false}
                                />
                                <XAxis
                                  dataKey="time"
                                  stroke="rgba(255,255,255,0.28)"
                                  fontSize={11}
                                  tickLine={false}
                                  axisLine={false}
                                />
                                <YAxis
                                  stroke="rgba(255,255,255,0.28)"
                                  fontSize={11}
                                  tickLine={false}
                                  axisLine={false}
                                  width={64}
                                  tickFormatter={(v: number) =>
                                    Math.abs(v) >= 1000
                                      ? `${(v / 1000).toFixed(0)}k`
                                      : `${v}`
                                  }
                                />
                                <Tooltip
                                  contentStyle={{
                                    backgroundColor: '#1C1C1E',
                                    borderColor: 'rgba(255,255,255,0.12)',
                                    borderRadius: '12px',
                                    color: '#fff',
                                    fontSize: '12px',
                                  }}
                                  formatter={(value, name) => {
                                    const num = typeof value === 'number' ? value : Number(value ?? 0);
                                    const labels: Record<string, string> = {
                                      revenue: 'Receita',
                                      cash: 'Saldo em Caixa',
                                      profit: 'Lucro Líquido',
                                      expenses: 'Despesas / OPEX',
                                    };
                                    return [formatBRL(num), labels[String(name)] ?? String(name)];
                                  }}
                                />

                                {chartMode === 'revenue' && (
                                  <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#0A84FF"
                                    strokeWidth={2.5}
                                    fill="url(#gradRevenue)"
                                    animationDuration={320}
                                  />
                                )}

                                {chartMode === 'cash' && (
                                  <Area
                                    type="monotone"
                                    dataKey="cash"
                                    stroke="#32D74B"
                                    strokeWidth={2.5}
                                    fill="url(#gradCash)"
                                    animationDuration={320}
                                  />
                                )}

                                {chartMode === 'profitExpenses' && (
                                  <>
                                    <Area
                                      type="monotone"
                                      dataKey="profit"
                                      stroke="#32D74B"
                                      strokeWidth={2.5}
                                      fill="url(#gradCash)"
                                      animationDuration={320}
                                    />
                                    <Area
                                      type="monotone"
                                      dataKey="expenses"
                                      stroke="#FF453A"
                                      strokeWidth={2.5}
                                      fill="url(#gradExpenses)"
                                      animationDuration={320}
                                    />
                                  </>
                                )}
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* === ABA: OPERAÇÕES === */}
                    {activeTab === 'upgrades' && (
                      <OperationsTab
                        game={game}
                        businessModel={businessModel}
                        onUpgradeOffice={handleUpgradeOffice}
                        onBuyAsset={handleBuyAsset}
                        onBuyStock={handleBuyStock}
                        onToggleSupplier={handleToggleSupplier}
                      />
                    )}

                    {/* === ABA: FINANCEIRO === */}
                    {activeTab === 'finance' && (
                      <FinanceTab
                        game={game}
                        onPayBill={handlePayBill}
                        onChangeTaxPolicy={handleChangeTaxPolicy}
                        onTakeCredit={handleTakeCredit}
                      />
                    )}

                    {/* === ABA: MERCADO === */}
                    {activeTab === 'market' && (
                      <MarketTab
                        game={game}
                        onInvade={handleInvade}
                        onToggleDumping={handleToggleDumping}
                      />
                    )}

                    {/* === ABA: CAIXA DE ENTRADA === */}
                    {activeTab === 'inbox' && (
                      <div className="space-y-4 max-w-3xl pb-10">
                        <div className="flex items-center justify-between mb-5">
                          <h3 className="text-xl font-semibold tracking-tight text-white">
                            Comunicações
                          </h3>
                          {unreadEmails > 0 && (
                            <span className="text-sm text-[#0A84FF] font-medium tabular-nums">
                              {unreadEmails} não {unreadEmails === 1 ? 'lida' : 'lidas'}
                            </span>
                          )}
                        </div>

                        <AnimatePresence initial={false}>
                          {game.emails.map((email) => {
                            const isExpanded = expandedEmailId === email.id;
                            return (
                              <motion.div
                                layout
                                key={email.id}
                                initial={{ opacity: 0, y: -12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={springLayout}
                                whileTap={isExpanded ? undefined : { scale: 0.99 }}
                                className={`${theme.surfaceElevated} rounded-2xl overflow-hidden transition-colors duration-200 ${
                                  !isExpanded ? 'hover:bg-[#242426]' : ''
                                } ${!email.read ? 'ring-1 ring-[#0A84FF]/45' : ''}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleEmail(email.id)}
                                  className="w-full p-5 flex items-start gap-4 text-left cursor-pointer outline-none group"
                                >
                                  <div
                                    className={`w-10 h-10 rounded-full ${email.avatarColor} flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]`}
                                  >
                                    <span className="font-bold text-white text-xs">
                                      {email.avatar}
                                    </span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline gap-2 mb-1">
                                      <h4
                                        className={`font-medium text-sm truncate ${
                                          !email.read ? 'text-white' : 'text-[#EBEBF5]/70'
                                        }`}
                                      >
                                        {email.sender}
                                        {!email.read && (
                                          <span className="ml-2 text-[11px] font-medium text-[#0A84FF]">
                                            Novo
                                          </span>
                                        )}
                                      </h4>
                                      <span className="text-xs text-[#EBEBF5]/50 tabular-nums shrink-0">
                                        {email.time}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-sm font-medium mb-0.5 truncate transition-colors ${
                                        isExpanded
                                          ? 'text-[#0A84FF]'
                                          : !email.read
                                            ? 'text-white'
                                            : 'text-[#EBEBF5]/75'
                                      }`}
                                    >
                                      {email.subject}
                                    </p>
                                    {!isExpanded && (
                                      <p className="text-xs text-[#EBEBF5]/55 truncate">
                                        {email.snippet}
                                      </p>
                                    )}
                                  </div>

                                  <motion.div
                                    className={`mt-2 transition-opacity duration-200 shrink-0 ${
                                      isExpanded
                                        ? 'text-[#0A84FF] opacity-100'
                                        : 'text-[#EBEBF5]/40 opacity-50 group-hover:opacity-100'
                                    }`}
                                    animate={{ rotate: isExpanded ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <ChevronDown size={18} />
                                  </motion.div>
                                </button>

                                <AnimatePresence initial={false}>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      transition={springLayout}
                                      className="overflow-hidden"
                                    >
                                      <div className="px-5 pb-5 pt-3 border-t border-white/[0.06] sm:pl-[4.75rem]">
                                        <p className="text-sm text-[#EBEBF5]/85 leading-relaxed mb-5 select-text">
                                          {email.body}
                                        </p>
                                        <MotionButton
                                          variant="secondary"
                                          className="text-xs py-2 px-4"
                                          onClick={() => toggleEmail(email.id)}
                                        >
                                          Fechar
                                        </MotionButton>
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </main>
        </>
      )}
    </div>
  );
}
