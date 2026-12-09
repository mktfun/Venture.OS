import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Box,
  Briefcase,
  Building2,
  Check,
  Clock,
  Cpu,
  FileText,
  Home,
  Lock,
  Server,
  ShoppingCart,
  SlidersHorizontal,
  UserMinus,
  UserPlus,
  Users,
  Warehouse,
} from 'lucide-react';
import {
  AI_DEPLOYMENT_REQUIREMENT,
  BusinessModelId,
  DepartmentId,
  EXECUTIVE_ROLES,
  LAWSUIT_FINE_MULTIPLIER,
  OFFICE_LEVELS,
  RECRUITMENT_FEE,
  SERVER_OVERLOAD_THRESHOLD,
  SERVER_TIERS,
  SEVERANCE_MULTIPLIER,
  SUPPLIER_META,
  SupplierType,
  WORKFORCE_COSTS,
  formatBRL,
  shareBarEase,
  springLayout,
  theme,
} from '../data/constants';
import {
  GameState,
  HrAutopilotConfig,
  HrPriority,
  evaluateRoleRequirements,
  getActiveCmv,
  getMonthlyPayrollEstimate,
  hasActiveExecutive,
} from '../engine/gameLoop';
import { MotionButton } from './MotionButton';

interface OperationsTabProps {
  game: GameState;
  businessModel: BusinessModelId;
  onUpgradeOffice: () => void;
  onUpgradeServer: () => void;
  onOpenRecruitment: () => void;
  onHireCandidate: (candidateId: string) => void;
  onHireExecutive: (role: 'Head RH' | 'CFO') => void;
  onFireEmployee: (employeeId: string, mode: 'legal' | 'unpaid') => void;
  onStartAiDeployment: () => void;
  onBuyStock: (units: number) => void;
  onToggleSupplier: (type: SupplierType) => void;
  onUpdateHrAutopilot: (patch: Partial<HrAutopilotConfig>) => void;
}

const OFFICE_ICONS = [Home, Building2, Warehouse];

const DEPT_ACCENTS: Record<DepartmentId, string> = {
  Marketing: 'text-[#BF5AF2]',
  'Tech/IA': 'text-[#0A84FF]',
  Operações: 'text-[#32D74B]',
  RH: 'text-[#FFD60A]',
  Finanças: 'text-[#30D158]',
};

export const OperationsTab: React.FC<OperationsTabProps> = ({
  game,
  businessModel,
  onUpgradeOffice,
  onUpgradeServer,
  onOpenRecruitment,
  onHireCandidate,
  onHireExecutive,
  onFireEmployee,
  onStartAiDeployment,
  onBuyStock,
  onToggleSupplier,
  onUpdateHrAutopilot,
}) => {
  const [confirmingFireId, setConfirmingFireId] = useState<string | null>(null);

  const currentOffice = OFFICE_LEVELS[game.officeLevel];
  const nextOffice = OFFICE_LEVELS[game.officeLevel + 1] ?? null;

  const currentServer = SERVER_TIERS[game.serverTier] ?? SERVER_TIERS[0];
  const serverLoadPct = Math.min(100, game.serverLoad);
  const isServerOverloaded = game.serverLoad > SERVER_OVERLOAD_THRESHOLD;

  const employeeCount = game.employees.length;
  const employeeLimitReached = employeeCount >= currentOffice.maxEmployees;
  const aiSlotCount = game.aiAgents + (game.activeAiProject ? 1 : 0);
  const aiLimitReached = aiSlotCount >= currentOffice.maxAiAgents;

  const aiReqEval = evaluateRoleRequirements(game.employees, [AI_DEPLOYMENT_REQUIREMENT]);
  const monthlyPayroll = getMonthlyPayrollEstimate(game.employees, game.aiAgents);
  const humanPayroll = game.employees.reduce((sum, e) => sum + e.salary, 0);
  const hasHeadRH = hasActiveExecutive(game.employees, 'Head RH');

  const HR_PRIORITIES: Array<{ id: HrPriority; label: string }> = [
    { id: 'operations', label: 'Expandir Operações' },
    { id: 'marketing', label: 'Focar em Marketing' },
    { id: 'balanced', label: 'Equilibrado' },
  ];

  const cmv = getActiveCmv(game);
  const freeStockSpace = Math.max(0, currentOffice.maxStock - game.stock);
  const warehouseUsagePct = Math.min(100, (game.stock / currentOffice.maxStock) * 100);

  const employeeUsagePct =
    currentOffice.maxEmployees > 0
      ? Math.min(100, (employeeCount / currentOffice.maxEmployees) * 100)
      : 100;
  const aiUsagePct =
    currentOffice.maxAiAgents > 0
      ? Math.min(100, (game.aiAgents / currentOffice.maxAiAgents) * 100)
      : 0;

  return (
    <div className="space-y-10 max-w-4xl pb-16">
      {/* === 1. ESTRUTURA FÍSICA (PORTAS DE CRESCIMENTO) === */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-white">Estrutura Física</h3>
            <p className="text-sm text-[#EBEBF5]/60 mt-0.5">
              Define o limite máximo de equipe, Agentes de IA
              {businessModel === 'produto' ? ' e capacidade física do armazém.' : '.'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#EBEBF5]/70 tabular-nums">
            <span>
              Equipe:{' '}
              <strong className={employeeLimitReached ? 'text-[#FF9F0A]' : 'text-white'}>
                {employeeCount}/{currentOffice.maxEmployees}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              IA:{' '}
              <strong className={aiLimitReached ? 'text-[#FF9F0A]' : 'text-white'}>
                {game.aiAgents}/{currentOffice.maxAiAgents}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Aluguel:{' '}
              <strong className="text-white">
                {currentOffice.monthlyRent === 0
                  ? 'Isento'
                  : `${formatBRL(currentOffice.monthlyRent)}/mês`}
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {OFFICE_LEVELS.map((tier) => {
            const TierIcon = OFFICE_ICONS[tier.level] ?? Building2;
            const isCurrent = tier.level === game.officeLevel;
            const isPast = tier.level < game.officeLevel;
            const isNext = tier.level === game.officeLevel + 1;
            const isLocked = tier.level > game.officeLevel + 1;
            const canAfford = game.cash >= tier.moveCost;

            return (
              <div
                key={tier.level}
                className={`${theme.surfaceElevated} rounded-2xl p-5 flex flex-col justify-between transition-colors duration-200 ${
                  isCurrent
                    ? 'ring-1 ring-[#0A84FF]/60 bg-[#1C1C1E]'
                    : isPast
                      ? 'opacity-55'
                      : isLocked
                        ? 'opacity-45'
                        : 'hover:bg-[#242426]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isCurrent
                          ? 'bg-[#0A84FF]/20 text-[#0A84FF]'
                          : isPast
                            ? 'bg-[#32D74B]/15 text-[#32D74B]'
                            : 'bg-white/5 text-[#EBEBF5]/60'
                      }`}
                    >
                      {isPast ? (
                        <Check size={18} />
                      ) : isLocked ? (
                        <Lock size={18} />
                      ) : (
                        <TierIcon size={18} />
                      )}
                    </div>
                    <span className="text-xs font-medium text-[#EBEBF5]/55 tabular-nums">
                      Nível {tier.level}
                      {isCurrent ? ' · Atual' : isPast ? ' · Superado' : ''}
                    </span>
                  </div>

                  <h4 className="font-semibold text-base text-white mb-1">{tier.name}</h4>
                  <p className="text-xs text-[#EBEBF5]/60 leading-relaxed mb-4">
                    {tier.description}
                  </p>

                  <div className="space-y-1.5 text-xs border-t border-white/[0.06] pt-3 mb-5 tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[#EBEBF5]/55">Aluguel (dia 30)</span>
                      <span className="text-white font-medium">
                        {tier.monthlyRent === 0 ? 'R$ 0/mês' : `${formatBRL(tier.monthlyRent)}/mês`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#EBEBF5]/55">Máx. Profissionais</span>
                      <span className="text-white font-medium">{tier.maxEmployees}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#EBEBF5]/55">Máx. Agentes IA</span>
                      <span className="text-white font-medium">
                        {tier.maxAiAgents === 0 ? 'Bloqueado' : tier.maxAiAgents}
                      </span>
                    </div>
                    {businessModel === 'produto' && (
                      <div className="flex justify-between">
                        <span className="text-[#EBEBF5]/55">Cap. Armazém</span>
                        <span className="text-[#BF5AF2] font-medium">
                          {tier.maxStock.toLocaleString('pt-BR')} un
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {isCurrent ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-[11px] text-[#EBEBF5]/60 tabular-nums">
                      <span>Ocupação Humana</span>
                      <span>
                        {employeeCount}/{tier.maxEmployees}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          employeeLimitReached ? 'bg-[#FF9F0A]' : 'bg-[#0A84FF]'
                        }`}
                        initial={false}
                        animate={{ width: `${employeeUsagePct}%` }}
                        transition={{ duration: 0.45, ease: shareBarEase }}
                      />
                    </div>
                    {tier.maxAiAgents > 0 && (
                      <>
                        <div className="flex justify-between text-[11px] text-[#EBEBF5]/60 tabular-nums pt-1">
                          <span>Slots de IA</span>
                          <span>
                            {game.aiAgents}/{tier.maxAiAgents}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${
                              aiLimitReached ? 'bg-[#FF9F0A]' : 'bg-[#32D74B]'
                            }`}
                            initial={false}
                            animate={{ width: `${aiUsagePct}%` }}
                            transition={{ duration: 0.45, ease: shareBarEase }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                ) : isNext ? (
                  <MotionButton
                    onClick={onUpgradeOffice}
                    disabled={!canAfford}
                    variant="primary"
                    className="w-full text-sm"
                  >
                    <span>Mudar ({formatBRL(tier.moveCost)})</span>
                    <ArrowUpRight size={16} />
                  </MotionButton>
                ) : isPast ? (
                  <div className="text-center text-xs text-[#EBEBF5]/45 py-2">Estrutura anterior</div>
                ) : (
                  <div className="text-center text-xs text-[#EBEBF5]/45 py-2">
                    Requer {nextOffice?.shortName}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* === 2. INFRAESTRUTURA DE SERVIDORES (SERVIÇO / SAAS) OU ARMAZÉM (PRODUTO) === */}
      {businessModel === 'servico' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
                <Server size={20} className="text-[#0A84FF]" />
                <span>Infraestrutura de Servidores</span>
              </h3>
              <p className="text-sm text-[#EBEBF5]/60 mt-0.5">
                Acima de {SERVER_OVERLOAD_THRESHOLD}% de carga há 30% de chance/dia de Outage (receita R$ 0 e -10% reputação).
              </p>
            </div>
            <div className="text-xs text-[#EBEBF5]/70 tabular-nums">
              Tier Atual: <strong className="text-white">{currentServer.name}</strong> ·{' '}
              <span>
                {game.lastActiveClients}/{currentServer.capacity} clientes/dia
              </span>
            </div>
          </div>

          {/* Barra de Carga do Servidor (Server Load) */}
          <div
            className={`${theme.surfaceElevated} rounded-2xl p-5 space-y-3 ${
              isServerOverloaded ? 'border-[#FF453A]/50 bg-[#FF453A]/[0.07]' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-semibold text-white">
                Carga do Servidor (serverLoad)
              </span>
              <span
                className={`font-semibold ${
                  isServerOverloaded
                    ? 'text-[#FF453A]'
                    : game.serverLoad >= 75
                      ? 'text-[#FF9F0A]'
                      : 'text-[#32D74B]'
                }`}
              >
                {game.serverLoad.toFixed(0)}% ({game.lastActiveClients} / {currentServer.capacity}{' '}
                clientes)
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  isServerOverloaded
                    ? 'bg-[#FF453A]'
                    : game.serverLoad >= 75
                      ? 'bg-[#FF9F0A]'
                      : 'bg-[#32D74B]'
                }`}
                initial={false}
                animate={{ width: `${serverLoadPct}%` }}
                transition={{ duration: 0.45, ease: shareBarEase }}
              />
            </div>

            {isServerOverloaded && (
              <p className="text-xs text-[#FF453A] font-medium flex items-center gap-1.5">
                <AlertTriangle size={13} className="shrink-0" />
                <span>
                  Alerta crítico: carga acima de 95%! 30% de risco diário de Outage até escalar servidor.
                </span>
              </p>
            )}
          </div>

          {/* Grid dos 4 Tiers de Servidor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SERVER_TIERS.map((srv) => {
              const isCurrent = srv.tier === game.serverTier;
              const isPast = srv.tier < game.serverTier;
              const isNext = srv.tier === game.serverTier + 1;
              const isLocked = srv.tier > game.serverTier + 1;

              return (
                <div
                  key={srv.tier}
                  className={`${theme.surfaceElevated} rounded-2xl p-4 flex flex-col justify-between ${
                    isCurrent
                      ? 'ring-1 ring-[#0A84FF]/60'
                      : isPast
                        ? 'opacity-50'
                        : isLocked
                          ? 'opacity-45'
                          : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#EBEBF5]/55 tabular-nums">
                        Tier {srv.tier}
                      </span>
                      {isCurrent && (
                        <span className="text-[11px] font-semibold text-[#0A84FF]">Ativo</span>
                      )}
                    </div>
                    <h4 className="font-semibold text-sm text-white mb-1">{srv.name}</h4>
                    <p className="text-[11px] text-[#EBEBF5]/55 leading-relaxed mb-3">
                      {srv.description}
                    </p>
                    <div className="space-y-1 text-xs border-t border-white/[0.06] pt-2.5 mb-4 tabular-nums">
                      <div className="flex justify-between">
                        <span className="text-[#EBEBF5]/55">Capacidade</span>
                        <span className="text-white font-medium">
                          {srv.capacity.toLocaleString('pt-BR')} cl
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#EBEBF5]/55">Mensal</span>
                        <span className="text-white font-medium">
                          {srv.monthlyCost === 0 ? 'Grátis' : `${formatBRL(srv.monthlyCost)}/mês`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isNext ? (
                    <MotionButton
                      onClick={onUpgradeServer}
                      disabled={game.cash < srv.setupCost}
                      variant="primary"
                      className="w-full text-xs py-2"
                    >
                      Upgrade ({formatBRL(srv.setupCost)})
                    </MotionButton>
                  ) : isCurrent ? (
                    <div className="text-center text-xs text-[#32D74B] py-1.5 font-medium">
                      Em produção
                    </div>
                  ) : isPast ? (
                    <div className="text-center text-xs text-[#EBEBF5]/40 py-1.5">Superado</div>
                  ) : (
                    <div className="text-center text-xs text-[#EBEBF5]/40 py-1.5">
                      Requer Tier {srv.tier - 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className={`${theme.surfaceElevated} rounded-2xl p-6 space-y-5`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 bg-[#BF5AF2]/15 rounded-xl flex items-center justify-center shrink-0">
                <ShoppingCart size={22} className="text-[#BF5AF2]" />
              </div>
              <div>
                <h4 className="font-semibold text-base text-white">
                  Armazém & Reposição de Estoque
                </h4>
                <p className="text-sm text-[#EBEBF5]/60 mt-0.5 tabular-nums">
                  Ocupação:{' '}
                  <strong
                    className={game.stock === 0 ? 'text-[#FF453A]' : 'text-white'}
                  >
                    {game.stock.toLocaleString('pt-BR')} /{' '}
                    {currentOffice.maxStock.toLocaleString('pt-BR')} un
                  </strong>{' '}
                  · Espaço livre: <span className="text-white">{freeStockSpace} un</span> · CMV:{' '}
                  <span className="text-white">{formatBRL(cmv)}/un</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {[
                { units: 50, requiresLarge: false },
                { units: 200, requiresLarge: false },
                { units: 500, requiresLarge: true },
              ].map((batch) => {
                const cost = batch.units * cmv;
                const exceedsWarehouse = game.stock + batch.units > currentOffice.maxStock;
                const lockedByOffice = batch.requiresLarge && !currentOffice.unlocksLargeBatch;
                const disabled = lockedByOffice || exceedsWarehouse || game.cash < cost;

                return (
                  <MotionButton
                    key={batch.units}
                    onClick={() => onBuyStock(batch.units)}
                    disabled={disabled}
                    variant={batch.units === 500 ? 'primary' : 'secondary'}
                    className="text-xs py-2.5 px-3.5"
                  >
                    {(lockedByOffice || exceedsWarehouse) && <Lock size={13} />}
                    <span>+{batch.units} un</span>
                    <span className="opacity-75 tabular-nums">({formatBRL(cost)})</span>
                  </MotionButton>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  warehouseUsagePct >= 90 ? 'bg-[#FF9F0A]' : 'bg-[#BF5AF2]'
                }`}
                initial={false}
                animate={{ width: `${warehouseUsagePct}%` }}
                transition={{ duration: 0.45, ease: shareBarEase }}
              />
            </div>
            <p className="text-xs text-[#EBEBF5]/50 tabular-nums">
              Limite físico atual ({currentOffice.shortName}): {currentOffice.maxStock.toLocaleString('pt-BR')} un. Compras acima do espaço disponível ficam bloqueadas.
            </p>
          </div>
        </section>
      )}

      {/* === 3. RECRUTAMENTO, C-LEVEL & EQUIPE === */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Users size={20} className="text-[#0A84FF]" />
              <span>Recrutamento & Equipe</span>
            </h3>
            <p className="text-sm text-[#EBEBF5]/60 mt-0.5">
              Salários GDD: Jr {formatBRL(2800)} · Pl {formatBRL(5500)} · Sr {formatBRL(9500)} (admissão 0,5x).
              {hasHeadRH && (
                <span className="text-[#32D74B] ml-2 font-medium">
                  Head RH ativo: auditoria reduz blefes para 8%.
                </span>
              )}
            </p>
          </div>

          <MotionButton
            onClick={onOpenRecruitment}
            disabled={game.cash < RECRUITMENT_FEE}
            variant="primary"
            className="text-sm"
          >
            <FileText size={16} />
            <span>Abrir Processo Seletivo ({formatBRL(RECRUITMENT_FEE)})</span>
          </MotionButton>
        </div>

        {/* Triagem de Currículos */}
        <AnimatePresence mode="popLayout">
          {game.candidates.length > 0 && (
            <motion.div
              key="candidate-pool"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={springLayout}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">
                  Currículos em Triagem ({game.candidates.length})
                </h4>
                <span className="text-xs text-[#EBEBF5]/55">
                  Nem todo currículo se prova na prática — avalie o perfil antes de contratar.
                </span>
              </div>

              {employeeLimitReached && (
                <p className="text-xs text-[#FF9F0A] flex items-center gap-1.5">
                  <AlertTriangle size={13} className="shrink-0" />
                  <span>Limite da sede atingido — faça upgrade de estrutura.</span>
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {game.candidates.map((cand) => {
                    const cantAfford = game.cash < cand.hiringFee;
                    return (
                      <motion.div
                        layout
                        key={cand.id}
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: -8 }}
                        transition={springLayout}
                        className={`${theme.surfaceElevated} rounded-2xl p-5 flex flex-col justify-between`}
                      >
                        <div>
                          <div className="mb-3">
                            <h5 className="font-semibold text-base text-white leading-snug">
                              {cand.name}
                            </h5>
                            <p className="text-xs text-[#EBEBF5]/60 mt-0.5">
                              <span className={`font-medium ${DEPT_ACCENTS[cand.department]}`}>
                                {cand.department}
                              </span>{' '}
                              · {cand.seniority}
                            </p>
                          </div>

                          <div className="border-t border-white/[0.06] pt-3 mb-4">
                            <p className="text-[11px] font-medium text-[#EBEBF5]/50 mb-2">
                              Skills declaradas
                            </p>
                            <ul className="space-y-1.5 text-xs text-[#EBEBF5]/85">
                              {cand.skills.map((skill) => (
                                <li key={skill} className="flex items-center gap-2">
                                  <span className="w-1 h-1 rounded-full bg-[#0A84FF] shrink-0" />
                                  <span>{skill}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-1.5 text-xs border-t border-white/[0.06] pt-3 mb-5 tabular-nums">
                            <div className="flex justify-between">
                              <span className="text-[#EBEBF5]/55">Salário Mensal</span>
                              <span className="font-medium text-white">
                                {formatBRL(cand.salary)}/mês
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#EBEBF5]/55">Taxa de Admissão (0,5x)</span>
                              <span className="font-medium text-[#0A84FF]">
                                {formatBRL(cand.hiringFee)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <MotionButton
                          onClick={() => onHireCandidate(cand.id)}
                          disabled={employeeLimitReached || cantAfford}
                          variant="secondary"
                          className="w-full text-sm"
                        >
                          <UserPlus size={15} />
                          <span>
                            {employeeLimitReached
                              ? 'Sede Lotada'
                              : `Contratar (${formatBRL(cand.hiringFee)})`}
                          </span>
                        </MotionButton>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Liderança Executiva (C-Level: Head RH & CFO) */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <Award size={15} className="text-[#FFD60A]" />
            <span>Diretoria Executiva (C-Level)</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXECUTIVE_ROLES.map((exec) => {
              const alreadyHired = game.employees.some((e) => e.seniority === exec.role);
              const disabled = alreadyHired || employeeLimitReached || game.cash < exec.hiringFee;

              return (
                <div
                  key={exec.role}
                  className={`${theme.surfaceElevated} rounded-2xl p-5 flex flex-col justify-between gap-4`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h5 className="font-semibold text-base text-white">{exec.role}</h5>
                      <span className="text-xs font-medium text-[#EBEBF5]/75 tabular-nums">
                        {formatBRL(exec.salary)}/mês
                      </span>
                    </div>
                    <p className="text-xs text-[#EBEBF5]/60 leading-relaxed">
                      {exec.perkDescription}
                    </p>
                  </div>
                  <MotionButton
                    onClick={() => onHireExecutive(exec.role)}
                    disabled={disabled}
                    variant={alreadyHired ? 'secondary' : 'secondary'}
                    className="w-full text-xs py-2"
                  >
                    {alreadyHired
                      ? `${exec.role} na Diretoria`
                      : employeeLimitReached
                        ? 'Limite da Sede Atingido'
                        : `Contratar ${exec.role} (Admissão ${formatBRL(exec.hiringFee)})`}
                  </MotionButton>
                </div>
              );
            })}
          </div>
        </div>

        {/* Piloto Automático de RH (Liberado com Head RH) */}
        <AnimatePresence>
          {hasHeadRH && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={springLayout}
              className={`${theme.surfaceElevated} rounded-2xl p-6 space-y-5 ${
                game.hrAutopilot.enabled ? 'ring-1 ring-[#32D74B]/40' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      game.hrAutopilot.enabled
                        ? 'bg-[#32D74B]/20 text-[#32D74B]'
                        : 'bg-white/5 text-[#EBEBF5]/60'
                    }`}
                  >
                    <SlidersHorizontal size={18} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="font-semibold text-base text-white">
                        Piloto Automático de RH
                      </h4>
                      <span
                        className={`text-xs font-medium ${
                          game.hrAutopilot.enabled ? 'text-[#32D74B]' : 'text-[#EBEBF5]/45'
                        }`}
                      >
                        {game.hrAutopilot.enabled ? '· Ativo (ciclo a cada 5 dias)' : '· Desativado'}
                      </span>
                    </div>
                    <p className="text-xs text-[#EBEBF5]/60 mt-1 max-w-xl leading-relaxed">
                      O Head de RH demite automaticamente blefadores descobertos (pagando rescisão legal se houver caixa) e contrata talentos respeitando seu teto de folha e o limite da sede.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={game.hrAutopilot.enabled}
                  aria-label="Ativar ou desativar gestão automática de RH"
                  onClick={() => onUpdateHrAutopilot({ enabled: !game.hrAutopilot.enabled })}
                  className={`relative w-12 h-7 rounded-full transition-colors duration-200 cursor-pointer shrink-0 outline-none ${
                    game.hrAutopilot.enabled ? 'bg-[#32D74B]' : 'bg-white/15'
                  }`}
                >
                  <motion.span
                    layout
                    transition={springLayout}
                    className={`block w-5 h-5 rounded-full bg-white shadow-md absolute top-1 ${
                      game.hrAutopilot.enabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-white/[0.08]">
                {/* Slider de Teto de Folha Mensal */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <label htmlFor="hr-payroll-cap" className="font-medium text-white">
                      Teto de Folha Mensal
                    </label>
                    <span className="font-semibold text-[#0A84FF]">
                      {formatBRL(game.hrAutopilot.monthlyPayrollCap)}/mês
                    </span>
                  </div>
                  <input
                    id="hr-payroll-cap"
                    type="range"
                    min={15000}
                    max={150000}
                    step={5000}
                    value={game.hrAutopilot.monthlyPayrollCap}
                    onChange={(e) =>
                      onUpdateHrAutopilot({ monthlyPayrollCap: Number(e.target.value) })
                    }
                    className="w-full accent-[#0A84FF] cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[11px] text-[#EBEBF5]/50 tabular-nums">
                    <span>R$ 15.000</span>
                    <span>
                      Salários atuais:{' '}
                      <strong
                        className={
                          humanPayroll > game.hrAutopilot.monthlyPayrollCap
                            ? 'text-[#FF9F0A]'
                            : 'text-white/80'
                        }
                      >
                        {formatBRL(humanPayroll)}
                      </strong>
                    </span>
                    <span>R$ 150.000</span>
                  </div>
                </div>

                {/* Prioridade de Contratação */}
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-white">Prioridade de Contratação</p>
                  <div className="flex items-center p-1 rounded-xl bg-black/45 border border-white/[0.08]">
                    {HR_PRIORITIES.map((opt) => {
                      const isSelected = game.hrAutopilot.priority === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdateHrAutopilot({ priority: opt.id })}
                          className={`relative flex-1 px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'text-white'
                              : 'text-[#EBEBF5]/55 hover:text-white/85'
                          }`}
                        >
                          {isSelected && (
                            <motion.div
                              layoutId="hrPriorityPill"
                              transition={springLayout}
                              className="absolute inset-0 bg-[#2C2C2E] border border-white/10 rounded-lg shadow-sm"
                            />
                          )}
                          <span className="relative z-10">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[#EBEBF5]/50">
                    Resumo das movimentações enviado automaticamente para sua Caixa de Entrada.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lista Individual da Equipe Contratada */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-white">
              Equipe Atual ({employeeCount}/{currentOffice.maxEmployees})
            </h4>
            <span className="text-xs text-[#EBEBF5]/60 tabular-nums">
              Folha estimada (dia 30):{' '}
              <strong className="text-white">{formatBRL(monthlyPayroll)}/mês</strong>
            </span>
          </div>

          {game.employees.length === 0 ? (
            <div className={`${theme.surfaceElevated} rounded-2xl p-8 text-center`}>
              <Briefcase size={26} className="mx-auto mb-2.5 text-[#EBEBF5]/35" />
              <p className="text-sm font-medium text-white/80">
                Sua equipe ainda não possui profissionais contratados.
              </p>
              <p className="text-xs text-[#EBEBF5]/55 mt-1">
                Abra um Processo Seletivo ({formatBRL(RECRUITMENT_FEE)}) para recrutar Marketing,
                Tech/IA e Operações.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {game.employees.map((emp) => {
                  const isConfirming = confirmingFireId === emp.id;
                  const severanceCost = Math.round(emp.salary * SEVERANCE_MULTIPLIER);
                  const lawsuitEstimate = Math.round(emp.salary * LAWSUIT_FINE_MULTIPLIER);

                  return (
                    <motion.div
                      layout
                      key={emp.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={springLayout}
                      className={`${theme.surfaceElevated} rounded-2xl p-5 ${
                        emp.exposed ? 'border-[#FF453A]/45 bg-[#FF453A]/[0.06]' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h5 className="font-semibold text-base text-white">{emp.name}</h5>
                            <span className="text-xs text-[#EBEBF5]/60">
                              <span className={`font-medium ${DEPT_ACCENTS[emp.department]}`}>
                                {emp.department}
                              </span>{' '}
                              · {emp.seniority}
                            </span>
                            {emp.exposed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF453A] bg-[#FF453A]/15 border border-[#FF453A]/35 px-2.5 py-0.5 rounded-md">
                                <AlertTriangle size={12} />
                                <span>Desqualificado / Blefe</span>
                              </span>
                            ) : (
                              <span className="text-xs text-[#32D74B] font-medium">· Ativo</span>
                            )}
                          </div>

                          <p className="text-xs text-[#EBEBF5]/55 mt-1.5">
                            {emp.skills.join(' · ')}
                          </p>
                        </div>

                        <div className="flex items-center gap-5 ml-auto shrink-0">
                          <div className="text-right tabular-nums">
                            <p className="text-sm font-semibold text-white">
                              {formatBRL(emp.salary)}/mês
                            </p>
                            <p className="text-[11px] text-[#EBEBF5]/50">
                              +{WORKFORCE_COSTS.employeeCapacity} clientes/dia · Dia {emp.hiredDay}
                            </p>
                          </div>

                          <MotionButton
                            onClick={() => setConfirmingFireId(isConfirming ? null : emp.id)}
                            variant={isConfirming ? 'secondary' : 'danger'}
                            className="text-xs py-2 px-3.5"
                          >
                            <UserMinus size={14} />
                            <span>{isConfirming ? 'Cancelar' : 'Demitir'}</span>
                          </MotionButton>
                        </div>
                      </div>

                      <AnimatePresence initial={false}>
                        {isConfirming && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={springLayout}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="rounded-xl bg-black/35 border border-white/[0.08] p-4 flex flex-col justify-between gap-3">
                                <div>
                                  <h6 className="text-sm font-semibold text-white">
                                    Demissão Legal (Pagar Rescisão)
                                  </h6>
                                  <p className="text-xs text-[#EBEBF5]/60 mt-1 leading-relaxed tabular-nums">
                                    Desconta{' '}
                                    <strong className="text-white">{formatBRL(severanceCost)}</strong>{' '}
                                    (1,5x salário) imediatamente. Sai da folha com risco zero.
                                  </p>
                                </div>
                                <MotionButton
                                  onClick={() => {
                                    onFireEmployee(emp.id, 'legal');
                                    setConfirmingFireId(null);
                                  }}
                                  disabled={game.cash < severanceCost}
                                  variant="secondary"
                                  className="w-full text-xs py-2"
                                >
                                  Pagar Rescisão ({formatBRL(severanceCost)})
                                </MotionButton>
                              </div>

                              <div className="rounded-xl bg-[#FF453A]/[0.07] border border-[#FF453A]/30 p-4 flex flex-col justify-between gap-3">
                                <div>
                                  <h6 className="text-sm font-semibold text-[#FF453A]">
                                    Demitir Sem Pagar (Calote)
                                  </h6>
                                  <p className="text-xs text-[#EBEBF5]/70 mt-1 leading-relaxed tabular-nums">
                                    Custo <strong className="text-white">R$ 0</strong> na hora. Nos
                                    próximos 10 dias há{' '}
                                    <strong className="text-[#FF453A]">55% de chance</strong> de
                                    Processo Trabalhista no TRT ({formatBRL(lawsuitEstimate)} — 3x salário).
                                  </p>
                                </div>
                                <MotionButton
                                  onClick={() => {
                                    onFireEmployee(emp.id, 'unpaid');
                                    setConfirmingFireId(null);
                                  }}
                                  variant="danger"
                                  className="w-full text-xs py-2"
                                >
                                  Demitir Sem Pagar (R$ 0)
                                </MotionButton>
                              </div>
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
        </div>
      </section>

      {/* === 4. AUTOMAÇÃO & AGENTES DE IA === */}
      <section>
        <h3 className="text-xl font-semibold tracking-tight text-white mb-4 flex items-center gap-2">
          <Cpu size={20} className="text-[#0A84FF]" />
          <span>Automação & Agentes de IA</span>
        </h3>

        <div className={`${theme.surfaceElevated} rounded-2xl p-6 space-y-5`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#0A84FF]/15 rounded-xl flex items-center justify-center shrink-0">
                <Cpu size={24} className="text-[#0A84FF]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="font-semibold text-lg text-white">Agente de IA Autônomo</h4>
                  <span className="text-sm font-semibold tabular-nums text-[#0A84FF]">
                    {game.aiAgents}/{currentOffice.maxAiAgents} ativos
                  </span>
                </div>
                <p className="text-sm text-[#EBEBF5]/60 mt-1 max-w-xl leading-relaxed">
                  Adiciona{' '}
                  <strong className="text-white">+{WORKFORCE_COSTS.aiCapacity} clientes/dia</strong>{' '}
                  ({formatBRL(WORKFORCE_COSTS.aiMonthlyCost)}/mês de API). Exige especialista de{' '}
                  <strong className="text-white">Tech/IA</strong> ({WORKFORCE_COSTS.aiDeployDays} dias).
                </p>
              </div>
            </div>

            {!game.activeAiProject && (
              <div className="shrink-0">
                <MotionButton
                  onClick={onStartAiDeployment}
                  disabled={
                    aiLimitReached ||
                    aiReqEval.status !== 'ready' ||
                    game.cash < WORKFORCE_COSTS.aiDeployCost
                  }
                  variant="primary"
                  className="text-sm w-full md:w-auto"
                >
                  {aiLimitReached || aiReqEval.status !== 'ready' ? (
                    <Lock size={15} />
                  ) : (
                    <Cpu size={15} />
                  )}
                  <span>
                    Implantar IA ({formatBRL(WORKFORCE_COSTS.aiDeployCost)} · {WORKFORCE_COSTS.aiDeployDays}d)
                  </span>
                </MotionButton>
              </div>
            )}
          </div>

          {game.activeAiProject && (
            <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#0A84FF] font-medium flex items-center gap-1.5">
                  <Clock size={14} />
                  <span>Configurando Agente de IA em produção...</span>
                </span>
                <span className="text-[#EBEBF5]/75">
                  Dia {game.activeAiProject.elapsedDays} de {game.activeAiProject.totalDays} · Restam{' '}
                  {Math.max(0, game.activeAiProject.totalDays - game.activeAiProject.elapsedDays)} dias
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#0A84FF]"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(game.activeAiProject.elapsedDays / game.activeAiProject.totalDays) * 100}%`,
                  }}
                  transition={{ duration: 0.45, ease: shareBarEase }}
                />
              </div>
            </div>
          )}

          {!game.activeAiProject && (
            <div className="space-y-1.5">
              {aiLimitReached && (
                <p className="text-xs text-[#FF9F0A] flex items-center gap-1.5">
                  <AlertTriangle size={13} className="shrink-0" />
                  <span>Limite da sede atingido — faça upgrade de estrutura</span>
                </p>
              )}
              {!aiLimitReached && aiReqEval.status === 'fraud_blocked' && (
                <p className="text-xs text-[#FF453A] font-medium flex items-center gap-1.5">
                  <AlertTriangle size={13} className="shrink-0" />
                  <span>
                    Projeto travado: {aiReqEval.blockedByName} não tem domínio técnico real
                  </span>
                </p>
              )}
              {!aiLimitReached && aiReqEval.status === 'missing' && (
                <p className="text-xs text-[#FF9F0A] flex items-center gap-1.5">
                  <Lock size={13} className="shrink-0" />
                  <span>
                    Bloqueado: falta contratar {aiReqEval.missingLabels.join(' + ')} para configurar o projeto.
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* === 5. CADEIA DE SUPRIMENTOS (SE PRODUTO) === */}
      {businessModel === 'produto' && (
        <section>
          <h3 className="text-xl font-semibold tracking-tight text-white mb-4 flex items-center gap-2">
            <Box size={20} className="text-[#BF5AF2]" />
            <span>Cadeia de Suprimentos</span>
          </h3>
          <div
            className={`${theme.surfaceElevated} rounded-2xl p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5`}
          >
            {(['grey', 'premium'] as SupplierType[]).map((type) => {
              const sup = SUPPLIER_META[type];
              const unitCmv = type === 'grey' ? game.cmvGrey : game.cmvPremium;
              const isSelected = game.supplier === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onToggleSupplier(type)}
                  className={`p-4 rounded-xl text-left transition-all duration-200 outline-none flex items-start gap-3.5 cursor-pointer ${
                    isSelected ? 'bg-[#2C2C2E] ring-1 ring-white/10' : 'hover:bg-white/5 opacity-65'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-[#0A84FF]' : 'border-white/25'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-[#0A84FF]" />}
                  </div>
                  <div>
                    <h4 className="font-medium text-white text-sm mb-1">
                      {sup.name} · <span className="tabular-nums">{formatBRL(unitCmv)}/un</span>
                    </h4>
                    <p className="text-xs text-[#EBEBF5]/60 leading-relaxed">{sup.riskNote}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
