import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Award,
  BarChart3,
  Box,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  Landmark,
  Mail,
  Pause,
  Play,
  Radio,
  Rocket,
  ShieldCheck,
  Skull,
  Terminal,
  TrendingDown,
  TrendingUp,
  Trophy,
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
  CampaignTierId,
  CategoryOption,
  CreditOffer,
  GAME_SPEEDS,
  GameSpeedId,
  INITIAL_CASH,
  OFFICE_LEVELS,
  RivalCorpKey,
  SERVER_OVERLOAD_THRESHOLD,
  SERVER_TIERS,
  SupplierType,
  TaxPolicyId,
  TerritoryKey,
  fadeTransition,
  formatBRL,
  shareBarEase,
  springLayout,
  springTap,
  theme,
} from './data/constants';
import {
  CfoPolicyConfig,
  GameState,
  HrAutopilotConfig,
  IPO_REQUIREMENTS,
  acquireRival,
  buyStockUnits,
  calculateCeoRanking,
  calculateRealValuation,
  createInitialGameState,
  fireEmployee,
  getActiveDumpingDailyCost,
  getIpoStatus,
  getTotalCapacity,
  hireCandidate,
  hireExecutive,
  openRecruitmentProcess,
  processGameTick,
  resolveArcadeEvent,
  settleBill,
  startAiDeployment,
  startMarketCampaign,
  takeCreditOffer,
  toggleTerritoryDumping,
  triggerIpoExit,
  updateCfoPolicy,
  updateHrAutopilot,
  upgradeOffice,
  upgradeServerTier,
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
  // Pausa automaticamente quando há um Evento de Decisão Rápida aberto ou após o IPO
  useEffect(() => {
    if (gameState !== 'playing' || isPaused || game.activeEvent || game.ipoCompleted) return;

    const currentSpeed = GAME_SPEEDS.find((s) => s.id === gameSpeed) ?? GAME_SPEEDS[0];
    const interval = setInterval(() => {
      setGame((prev) => processGameTick(prev, businessModel));
    }, currentSpeed.intervalMs);

    return () => clearInterval(interval);
  }, [gameState, isPaused, gameSpeed, businessModel, game.activeEvent, game.ipoCompleted]);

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
      baseCapacity: catData.initialCeoCapacity,
      cmvGrey: catData.cmvGrey,
      cmvPremium: catData.cmvPremium,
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
  const handleUpgradeServer = () => setGame((prev) => upgradeServerTier(prev));
  const handleOpenRecruitment = () => setGame((prev) => openRecruitmentProcess(prev));
  const handleHireCandidate = (candidateId: string) =>
    setGame((prev) => hireCandidate(prev, candidateId));
  const handleHireExecutive = (role: 'Head RH' | 'CFO') =>
    setGame((prev) => hireExecutive(prev, role));
  const handleFireEmployee = (employeeId: string, mode: 'legal' | 'unpaid') =>
    setGame((prev) => fireEmployee(prev, employeeId, mode));
  const handleStartAiDeployment = () => setGame((prev) => startAiDeployment(prev));
  const handleBuyStock = (units: number) => setGame((prev) => buyStockUnits(prev, units));
  const handleToggleSupplier = (supplier: SupplierType) =>
    setGame((prev) => ({ ...prev, supplier }));
  const handleChangeTaxPolicy = (taxPolicy: TaxPolicyId) =>
    setGame((prev) => ({ ...prev, taxPolicy }));
  const handleTakeCredit = (offer: CreditOffer) =>
    setGame((prev) => takeCreditOffer(prev, offer));
  const handlePayBill = (id: number) => setGame((prev) => settleBill(prev, id));
  const handleStartCampaign = (tKey: TerritoryKey, tierId: CampaignTierId) =>
    setGame((prev) => startMarketCampaign(prev, tKey, tierId));
  const handleToggleDumping = (tKey: TerritoryKey) =>
    setGame((prev) => toggleTerritoryDumping(prev, tKey));
  const handleResolveEvent = (choice: 'A' | 'B') =>
    setGame((prev) => resolveArcadeEvent(prev, choice));
  const handleUpdateHrAutopilot = (patch: Partial<HrAutopilotConfig>) =>
    setGame((prev) => updateHrAutopilot(prev, patch));
  const handleUpdateCfoPolicy = (patch: Partial<CfoPolicyConfig>) =>
    setGame((prev) => updateCfoPolicy(prev, patch));
  const handleAcquireRival = (corp: RivalCorpKey) =>
    setGame((prev) => acquireRival(prev, corp));
  const handleTriggerIpo = () => setGame((prev) => triggerIpoExit(prev));

  const toggleEmail = (id: number) => {
    setExpandedEmailId((prev) => (prev === id ? null : id));
    setGame((prev) => ({
      ...prev,
      emails: prev.emails.map((e) => (e.id === id ? { ...e, read: true } : e)),
    }));
  };

  // --- Métricas Derivadas ---
  const currentOffice = OFFICE_LEVELS[game.officeLevel];
  const currentServer = SERVER_TIERS[game.serverTier] ?? SERVER_TIERS[0];
  const valuation = calculateRealValuation(game);
  const ipoStatus = getIpoStatus(game);
  const ceoRanking = calculateCeoRanking(game);
  const profitColor = game.lastProfit >= 0 ? 'text-[#32D74B]' : 'text-[#FF453A]';
  const capacityTotal = getTotalCapacity(
    game.baseCapacity,
    game.employees.length,
    game.aiAgents
  );
  const unreadEmails = game.emails.filter((e) => !e.read).length;
  const activeDumpingCost = getActiveDumpingDailyCost(game.territories);
  const activeSpeedMeta = GAME_SPEEDS.find((s) => s.id === gameSpeed) ?? GAME_SPEEDS[0];
  const effectivelyPaused = isPaused || Boolean(game.activeEvent) || game.ipoCompleted;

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

  // Ticker duplicado para rolagem contínua sem saltos
  const tickerTrack = [...game.newsTicker, ...game.newsTicker];

  return (
    <div
      className={`min-h-screen ${theme.bgCanvas} text-white flex overflow-hidden selection:bg-[#0A84FF]/30`}
    >
      {/* MODAL DE EVENTO ARCADE (DECISÃO RÁPIDA) */}
      <AnimatePresence>
        {gameState === 'playing' && game.activeEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 8 }}
              transition={springLayout}
              className={`${theme.surfaceElevated} rounded-2xl max-w-lg w-full p-7 shadow-2xl`}
            >
              <div className="flex items-center justify-between mb-4">
                <span
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: game.activeEvent.accentColor }}
                >
                  {game.activeEvent.category} · Dia {game.activeEvent.triggeredDay}
                </span>
                <span className="text-xs text-[#EBEBF5]/50">Simulação pausada</span>
              </div>

              <h2 className="text-xl font-semibold text-white tracking-tight mb-2">
                {game.activeEvent.title}
              </h2>
              <p className="text-sm text-[#EBEBF5]/75 leading-relaxed mb-6">
                {game.activeEvent.description}
              </p>

              <div className="space-y-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  transition={springTap}
                  onClick={() => handleResolveEvent('A')}
                  className="w-full text-left rounded-xl bg-[#0A84FF]/15 hover:bg-[#0A84FF]/25 border border-[#0A84FF]/40 p-4 transition-colors cursor-pointer outline-none"
                >
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="font-semibold text-sm text-white">
                      {game.activeEvent.choiceA.label}
                    </span>
                    <span className="text-xs font-medium text-[#0A84FF] tabular-nums shrink-0">
                      {game.activeEvent.choiceA.costHint}
                    </span>
                  </div>
                  <p className="text-xs text-[#EBEBF5]/70 leading-relaxed">
                    {game.activeEvent.choiceA.detail}
                  </p>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  transition={springTap}
                  onClick={() => handleResolveEvent('B')}
                  className="w-full text-left rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 p-4 transition-colors cursor-pointer outline-none"
                >
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="font-semibold text-sm text-white">
                      {game.activeEvent.choiceB.label}
                    </span>
                    <span className="text-xs font-medium text-[#EBEBF5]/65 tabular-nums shrink-0">
                      {game.activeEvent.choiceB.costHint}
                    </span>
                  </div>
                  <p className="text-xs text-[#EBEBF5]/65 leading-relaxed">
                    {game.activeEvent.choiceB.detail}
                  </p>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

      {/* TELA DE VITÓRIA (IPO / EXIT CINEMATOGRÁFICO) */}
      <AnimatePresence>
        {gameState === 'playing' && game.ipoCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={springLayout}
              className={`${theme.surfaceElevated} rounded-3xl max-w-xl w-full p-8 sm:p-10 shadow-2xl border-white/15 relative overflow-hidden`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-48 rounded-full bg-[#0A84FF]/20 blur-3xl"
              />

              <div className="relative z-10 text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#FFD60A]/25 to-[#FF9F0A]/10 border border-[#FFD60A]/35 flex items-center justify-center mx-auto shadow-lg">
                  <Trophy size={30} className="text-[#FFD60A]" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0A84FF] mb-2">
                    IPO Concluído · Exit Histórico
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-white">
                    {companyName} abre capital!
                  </h2>
                  <p className="text-sm text-[#EBEBF5]/65 mt-1.5">
                    {category} · Jornada encerrada no Dia {game.day}
                  </p>
                </div>

                {/* Ranking do CEO (C até S+) */}
                <div className="rounded-2xl bg-black/45 border border-white/[0.08] p-5 flex items-center justify-between gap-4 text-left">
                  <div>
                    <p className="text-xs text-[#EBEBF5]/55 mb-1">Avaliação do Conselho</p>
                    <p className="text-lg font-semibold text-white flex items-center gap-2">
                      <Award size={18} className="text-[#FFD60A]" />
                      <span>{ceoRanking.title}</span>
                    </p>
                    <p className="text-xs text-[#EBEBF5]/50 mt-0.5 tabular-nums">
                      Pontuação executiva: {ceoRanking.score} pts
                    </p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-[#0A84FF]/15 border border-[#0A84FF]/40 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-medium text-[#EBEBF5]/60 uppercase">
                      Rank
                    </span>
                    <span className="text-2xl font-bold tracking-tight text-[#0A84FF] tabular-nums">
                      {ceoRanking.grade}
                    </span>
                  </div>
                </div>

                {/* Resumo da Jornada */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left tabular-nums">
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
                    <p className="text-[11px] text-[#EBEBF5]/55 mb-1">Valuation Final</p>
                    <p className="text-base font-semibold text-[#32D74B]">
                      {formatBRL(valuation)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
                    <p className="text-[11px] text-[#EBEBF5]/55 mb-1">Dias Jogados</p>
                    <p className="text-base font-semibold text-white">{game.day} dias</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 col-span-2 sm:col-span-1">
                    <p className="text-[11px] text-[#EBEBF5]/55 mb-1">Rivais Comprados</p>
                    <p className="text-base font-semibold text-[#FFD60A]">
                      {game.acquiredRivals.length} / 3
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <MotionButton onClick={resetGame} variant="primary" className="w-full py-3.5">
                    <Rocket size={17} />
                    <span>Iniciar Nova Empresa</span>
                  </MotionButton>
                </div>
              </div>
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
                    <p className="text-xs text-[#EBEBF5]/50 pt-1 tabular-nums">
                      Capital semente inicial: {formatBRL(INITIAL_CASH)} · Sede inicial: Home Office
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
                        desc: 'Armazém físico limitado pela sede (150 / 600 / 2.500 un), CMV calibrado e fornecedores.',
                      },
                      {
                        id: 'servico' as BusinessModelId,
                        title: 'Serviço / SaaS',
                        icon: Briefcase,
                        desc: 'Infraestrutura de servidores em tiers com risco de Outage acima de 95% de carga.',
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

          {/* --- ÁREA PRINCIPAL + NEWS TICKER RODAPÉ FIXO --- */}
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
                    aria-label={effectivelyPaused ? 'Retomar simulação' : 'Pausar simulação'}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.92 }}
                    transition={springTap}
                    onClick={() => setIsPaused((p) => !p)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center border border-white/10 transition-colors cursor-pointer shrink-0 ${
                      effectivelyPaused
                        ? 'bg-[#FF453A]/20 text-[#FF453A]'
                        : 'bg-[#32D74B]/20 text-[#32D74B]'
                    }`}
                  >
                    {effectivelyPaused ? (
                      <Pause size={17} fill="currentColor" />
                    ) : (
                      <Play size={17} fill="currentColor" />
                    )}
                  </motion.button>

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

                  <div className="min-w-[68px]">
                    <p className="text-[11px] text-[#EBEBF5]/55 leading-tight">
                      {game.activeEvent
                        ? 'Evento'
                        : isPaused
                          ? 'Pausado'
                          : activeSpeedMeta.description}
                    </p>
                    <p className="text-sm font-semibold tabular-nums">Dia {game.day}</p>
                  </div>
                </div>

                {/* Indicadores Financeiros Centrais */}
                <div className="flex items-center gap-8 flex-1 min-w-0">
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

                  {businessModel === 'produto' ? (
                    <div>
                      <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Armazém</p>
                      <p
                        className={`text-lg font-medium tabular-nums ${
                          game.stock <= 0 ? 'text-[#FF453A]' : 'text-white'
                        }`}
                      >
                        {game.stock}/{currentOffice.maxStock}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Carga Servidor</p>
                      <p
                        className={`text-lg font-medium tabular-nums ${
                          game.serverLoad > SERVER_OVERLOAD_THRESHOLD
                            ? 'text-[#FF453A]'
                            : game.serverLoad >= 75
                              ? 'text-[#FF9F0A]'
                              : 'text-[#32D74B]'
                        }`}
                      >
                        {Math.round(game.serverLoad)}%
                      </p>
                    </div>
                  )}

                  {/* Badge de Boom / Crise Econômica no Header */}
                  {game.economyEffect && (
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        game.economyEffect.type === 'boom'
                          ? 'bg-[#32D74B]/15 border-[#32D74B]/40 text-[#32D74B]'
                          : 'bg-[#FF453A]/15 border-[#FF453A]/40 text-[#FF453A]'
                      }`}
                    >
                      {game.economyEffect.type === 'boom' ? (
                        <TrendingUp size={14} />
                      ) : (
                        <TrendingDown size={14} />
                      )}
                      <span>
                        {game.economyEffect.label} · {game.economyEffect.daysRemaining}d
                      </span>
                    </div>
                  )}
                </div>

                {/* Valuation Real */}
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#EBEBF5]/55 mb-0.5">Valuation Real</p>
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
                      <div className="space-y-6 pb-8">
                        {/* === META FINAL: RUMO AO IPO / EXIT === */}
                        <div
                          className={`${theme.surfaceElevated} rounded-2xl p-5 space-y-4 ${
                            ipoStatus.canIpo
                              ? 'ring-1 ring-[#32D74B]/50 bg-[#32D74B]/[0.05]'
                              : ''
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <Rocket
                                  size={16}
                                  className={ipoStatus.canIpo ? 'text-[#32D74B]' : 'text-[#0A84FF]'}
                                />
                                <h3 className="text-sm font-semibold text-white">
                                  Objetivo Final · Rumo ao IPO / Exit
                                </h3>
                                <span className="text-xs font-semibold tabular-nums text-[#0A84FF]">
                                  {ipoStatus.progressPct}%
                                </span>
                              </div>
                              <p className="text-xs text-[#EBEBF5]/55 mt-0.5">
                                Conclua os 3 marcos corporativos para abrir capital na bolsa e encerrar a jornada como CEO lendário.
                              </p>
                            </div>

                            <MotionButton
                              onClick={handleTriggerIpo}
                              disabled={!ipoStatus.canIpo}
                              variant="primary"
                              className={`text-xs py-2.5 px-4 shrink-0 ${
                                ipoStatus.canIpo ? 'bg-[#32D74B] text-black font-semibold' : ''
                              }`}
                            >
                              <Rocket size={14} />
                              <span>Realizar IPO / Vender Empresa</span>
                            </MotionButton>
                          </div>

                          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${
                                ipoStatus.canIpo ? 'bg-[#32D74B]' : 'bg-[#0A84FF]'
                              }`}
                              initial={false}
                              animate={{ width: `${ipoStatus.progressPct}%` }}
                              transition={{ duration: 0.5, ease: shareBarEase }}
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
                            {[
                              {
                                label: 'Sede Nível 2 (Escritório Próprio)',
                                done: ipoStatus.hasOffice2,
                                progress: `Nível ${game.officeLevel}/${IPO_REQUIREMENTS.minOfficeLevel}`,
                              },
                              {
                                label: `Valuation ≥ ${formatBRL(IPO_REQUIREMENTS.minValuation)}`,
                                done: ipoStatus.hasValuation,
                                progress: formatBRL(ipoStatus.valuation),
                              },
                              {
                                label: 'Comprar ≥ 1 Rival (M&A)',
                                done: ipoStatus.hasAcquiredRival,
                                progress: `${game.acquiredRivals.length}/${IPO_REQUIREMENTS.minAcquiredRivals}`,
                              },
                            ].map((item) => (
                              <div
                                key={item.label}
                                className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                                  item.done
                                    ? 'bg-[#32D74B]/10 border-[#32D74B]/30 text-white'
                                    : 'bg-black/30 border-white/[0.06] text-[#EBEBF5]/65'
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                                      item.done
                                        ? 'bg-[#32D74B] text-black'
                                        : 'border border-white/25'
                                    }`}
                                  >
                                    {item.done && <Check size={11} strokeWidth={3} />}
                                  </span>
                                  <span className="truncate">{item.label}</span>
                                </span>
                                <span
                                  className={`font-semibold shrink-0 ${
                                    item.done ? 'text-[#32D74B]' : 'text-[#EBEBF5]/50'
                                  }`}
                                >
                                  {item.progress}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-end justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-semibold tracking-tight text-white">
                              Desempenho Geral
                            </h3>
                            <p className="text-sm text-[#EBEBF5]/55 mt-0.5 tabular-nums">
                              Sede: {currentOffice.name} · Equipe: {game.employees.length} · OPEX:{' '}
                              {formatBRL(game.dailyExpenses)}/dia
                              {businessModel === 'servico'
                                ? ` · Servidor: ${currentServer.name}`
                                : ''}
                              {activeDumpingCost > 0
                                ? ` · Dumping: ${formatBRL(activeDumpingCost)}/dia`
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
                                    Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`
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
                                    const num =
                                      typeof value === 'number' ? value : Number(value ?? 0);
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
                        onUpgradeServer={handleUpgradeServer}
                        onOpenRecruitment={handleOpenRecruitment}
                        onHireCandidate={handleHireCandidate}
                        onHireExecutive={handleHireExecutive}
                        onFireEmployee={handleFireEmployee}
                        onStartAiDeployment={handleStartAiDeployment}
                        onBuyStock={handleBuyStock}
                        onToggleSupplier={handleToggleSupplier}
                        onUpdateHrAutopilot={handleUpdateHrAutopilot}
                      />
                    )}

                    {/* === ABA: FINANCEIRO === */}
                    {activeTab === 'finance' && (
                      <FinanceTab
                        game={game}
                        onPayBill={handlePayBill}
                        onChangeTaxPolicy={handleChangeTaxPolicy}
                        onTakeCredit={handleTakeCredit}
                        onUpdateCfoPolicy={handleUpdateCfoPolicy}
                      />
                    )}

                    {/* === ABA: MERCADO === */}
                    {activeTab === 'market' && (
                      <MarketTab
                        game={game}
                        onStartCampaign={handleStartCampaign}
                        onToggleDumping={handleToggleDumping}
                        onAcquireRival={handleAcquireRival}
                      />
                    )}

                    {/* === ABA: CAIXA DE ENTRADA === */}
                    {activeTab === 'inbox' && (
                      <div className="space-y-4 max-w-3xl pb-12">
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

            {/* NEWS TICKER (RODAPÉ FIXO ESTILO TERMINAL FINANCEIRO) */}
            <footer
              className={`h-9 shrink-0 border-t border-white/[0.08] ${theme.materialTranslucent} flex items-center overflow-hidden z-30`}
            >
              <div className="h-full px-3.5 border-r border-white/[0.08] bg-black/40 flex items-center gap-1.5 shrink-0">
                <Radio size={13} className="text-[#0A84FF]" />
                <span className="text-[11px] font-semibold tracking-wide text-white/90 whitespace-nowrap">
                  Mercado ao Vivo
                </span>
              </div>

              <div className="flex-1 overflow-hidden relative">
                <motion.div
                  className="flex items-center gap-8 whitespace-nowrap w-max pl-6"
                  animate={{ x: ['0%', '-50%'] }}
                  transition={{
                    duration: Math.max(28, game.newsTicker.length * 7),
                    ease: 'linear',
                    repeat: Infinity,
                  }}
                >
                  {tickerTrack.map((headline, idx) => (
                    <span
                      key={`${idx}-${headline.slice(0, 16)}`}
                      className="text-xs text-[#EBEBF5]/75 font-mono-num flex items-center gap-8"
                    >
                      <span>{headline}</span>
                      <span className="text-white/20" aria-hidden="true">
                        •
                      </span>
                    </span>
                  ))}
                </motion.div>
              </div>
            </footer>
          </main>
        </>
      )}
    </div>
  );
}
