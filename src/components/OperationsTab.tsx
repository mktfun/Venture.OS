import React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  Box,
  Building2,
  Check,
  Cpu,
  Home,
  Lock,
  ShoppingCart,
  UserPlus,
  Users,
  Warehouse,
} from 'lucide-react';
import {
  BusinessModelId,
  OFFICE_LEVELS,
  SUPPLIERS,
  SupplierType,
  WORKFORCE_COSTS,
  formatBRL,
  shareBarEase,
  theme,
} from '../data/constants';
import { GameState } from '../engine/gameLoop';
import { MotionButton } from './MotionButton';

interface OperationsTabProps {
  game: GameState;
  businessModel: BusinessModelId;
  onUpgradeOffice: () => void;
  onBuyAsset: (type: 'employee' | 'ai') => void;
  onBuyStock: (units: number) => void;
  onToggleSupplier: (type: SupplierType) => void;
}

const OFFICE_ICONS = [Home, Building2, Warehouse];

export const OperationsTab: React.FC<OperationsTabProps> = ({
  game,
  businessModel,
  onUpgradeOffice,
  onBuyAsset,
  onBuyStock,
  onToggleSupplier,
}) => {
  const currentOffice = OFFICE_LEVELS[game.officeLevel];
  const nextOffice = OFFICE_LEVELS[game.officeLevel + 1] ?? null;

  const employeeLimitReached = game.employees >= currentOffice.maxEmployees;
  const aiLimitReached = game.aiAgents >= currentOffice.maxAiAgents;

  const cmv = SUPPLIERS[game.supplier].cmv;
  const standardBatchCost = 200 * cmv;
  const largeBatchCost = 500 * cmv;

  const employeeUsagePct =
    currentOffice.maxEmployees > 0
      ? Math.min(100, (game.employees / currentOffice.maxEmployees) * 100)
      : 100;
  const aiUsagePct =
    currentOffice.maxAiAgents > 0
      ? Math.min(100, (game.aiAgents / currentOffice.maxAiAgents) * 100)
      : 0;

  return (
    <div className="space-y-10 max-w-4xl pb-10">
      {/* === 1. ESTRUTURA FÍSICA (PORTAS DE CRESCIMENTO) === */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-white">Estrutura Física</h3>
            <p className="text-sm text-[#EBEBF5]/60 mt-0.5">
              Sua sede define o limite máximo de equipe humana, automação por IA e capacidade logística.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#EBEBF5]/70 tabular-nums">
            <span>
              Equipe:{' '}
              <strong className={employeeLimitReached ? 'text-[#FF9F0A]' : 'text-white'}>
                {game.employees}/{currentOffice.maxEmployees}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Agentes IA:{' '}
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

        {/* Trilha de 3 Níveis de Sede */}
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
                      {isPast ? <Check size={18} /> : isLocked ? <Lock size={18} /> : <TierIcon size={18} />}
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
                      <span className="text-[#EBEBF5]/55">Máx. Operadores</span>
                      <span className="text-white font-medium">{tier.maxEmployees}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#EBEBF5]/55">Máx. Agentes IA</span>
                      <span className="text-white font-medium">
                        {tier.maxAiAgents === 0 ? 'Bloqueado' : tier.maxAiAgents}
                      </span>
                    </div>
                    {businessModel === 'produto' && tier.unlocksLargeBatch && (
                      <div className="flex justify-between">
                        <span className="text-[#EBEBF5]/55">Logística</span>
                        <span className="text-[#32D74B] font-medium">Lotes +500 un</span>
                      </div>
                    )}
                  </div>
                </div>

                {isCurrent ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-[11px] text-[#EBEBF5]/60 tabular-nums">
                      <span>Ocupação Humana</span>
                      <span>
                        {game.employees}/{tier.maxEmployees}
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

      {/* === 2. ESTOQUE (SE PRODUTO) === */}
      {businessModel === 'produto' && (
        <section className={`${theme.surfaceElevated} rounded-2xl p-6`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 bg-[#BF5AF2]/15 rounded-xl flex items-center justify-center shrink-0">
                <ShoppingCart size={22} className="text-[#BF5AF2]" />
              </div>
              <div>
                <h4 className="font-semibold text-base text-white">Reposição de Estoque</h4>
                <p className="text-sm text-[#EBEBF5]/60 mt-0.5">
                  Estoque atual:{' '}
                  <strong className={game.stock === 0 ? 'text-[#FF453A]' : 'text-white tabular-nums'}>
                    {game.stock.toLocaleString('pt-BR')} unidades
                  </strong>{' '}
                  · CMV atual: <span className="text-white tabular-nums">{formatBRL(cmv)}/un</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <MotionButton
                onClick={() => onBuyStock(200)}
                disabled={game.cash < standardBatchCost}
                variant="secondary"
                className="text-sm"
              >
                <span>Lote +200 un</span>
                <span className="text-xs text-[#EBEBF5]/70 tabular-nums">
                  ({formatBRL(standardBatchCost)})
                </span>
              </MotionButton>

              <MotionButton
                onClick={() => onBuyStock(500)}
                disabled={!currentOffice.unlocksLargeBatch || game.cash < largeBatchCost}
                variant="primary"
                className="text-sm"
              >
                {!currentOffice.unlocksLargeBatch && <Lock size={14} />}
                <span>Lote +500 un</span>
                <span className="text-xs text-white/80 tabular-nums">
                  ({formatBRL(largeBatchCost)})
                </span>
              </MotionButton>
            </div>
          </div>
          {!currentOffice.unlocksLargeBatch && (
            <p className="text-xs text-[#EBEBF5]/50 mt-3 pt-3 border-t border-white/[0.06]">
              Lotes industriais de +500 un exigem Escritório / Galpão Próprio (Nível 2).
            </p>
          )}
        </section>
      )}

      {/* === 3. FORÇA DE TRABALHO & IA === */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
            <Users size={20} className="text-[#0A84FF]" />
            <span>Força de Trabalho & IA</span>
          </h3>
          <span className="text-xs text-[#EBEBF5]/55 tabular-nums">
            Sede atual: {currentOffice.name}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Operador Humano */}
          <div className={`${theme.surfaceElevated} rounded-2xl p-6 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 bg-[#2C2C2E] rounded-xl flex items-center justify-center">
                  <UserPlus size={22} className="text-[#32D74B]" />
                </div>
                <span className="text-2xl font-semibold tabular-nums text-white">
                  {game.employees}
                  <span className="text-sm font-normal text-[#EBEBF5]/45">
                    /{currentOffice.maxEmployees}
                  </span>
                </span>
              </div>

              <h4 className="font-semibold text-lg text-white mb-1">Operador Humano</h4>
              <p className="text-sm text-[#EBEBF5]/60 mb-5">
                Seguro, previne alucinações críticas da IA e expande a capacidade diária de entregas.
              </p>

              <ul className="text-xs space-y-2.5 mb-6 text-[#EBEBF5]/80 tabular-nums">
                <li className="flex justify-between">
                  <span className="text-[#EBEBF5]/60">Capacidade/dia</span>
                  <span className="font-medium text-white">
                    +{WORKFORCE_COSTS.employeeCapacity} clientes
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#EBEBF5]/60">Salário Base (dia 30)</span>
                  <span className="font-medium text-[#FF453A]">
                    {formatBRL(WORKFORCE_COSTS.employeeMonthlySalary)}/mês
                  </span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              {employeeLimitReached && (
                <p className="text-xs text-[#FF9F0A] flex items-center gap-1.5">
                  <AlertTriangle size={13} className="shrink-0" />
                  <span>Limite da sede atingido — faça upgrade de estrutura</span>
                </p>
              )}
              <MotionButton
                onClick={() => onBuyAsset('employee')}
                disabled={employeeLimitReached || game.cash < WORKFORCE_COSTS.employeeHireCost}
                variant="secondary"
                className="w-full"
              >
                {employeeLimitReached
                  ? 'Limite da Sede Atingido'
                  : `Contratar (${formatBRL(WORKFORCE_COSTS.employeeHireCost)})`}
              </MotionButton>
            </div>
          </div>

          {/* Agente de IA */}
          <div className={`${theme.surfaceElevated} rounded-2xl p-6 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 bg-[#0A84FF]/15 rounded-xl flex items-center justify-center">
                  <Cpu size={22} className="text-[#0A84FF]" />
                </div>
                <span className="text-2xl font-semibold tabular-nums text-white">
                  {game.aiAgents}
                  <span className="text-sm font-normal text-[#EBEBF5]/45">
                    /{currentOffice.maxAiAgents}
                  </span>
                </span>
              </div>

              <h4 className="font-semibold text-lg text-white mb-1 flex items-center gap-2">
                <span>Agente de IA Autônomo</span>
                {game.aiAgents > 0 && game.employees === 0 && (
                  <span
                    className="text-[#FF9F0A]"
                    title="Risco de 15% semanal de alucinação sem supervisão humana"
                  >
                    <AlertTriangle size={16} />
                  </span>
                )}
              </h4>
              <p className="text-sm text-[#EBEBF5]/60 mb-5">
                Altíssima capacidade operacional, mas arriscado sem supervisão humana (15% risco semanal).
              </p>

              <ul className="text-xs space-y-2.5 mb-6 text-[#EBEBF5]/80 tabular-nums">
                <li className="flex justify-between">
                  <span className="text-[#EBEBF5]/60">Capacidade/dia</span>
                  <span className="font-medium text-white">
                    +{WORKFORCE_COSTS.aiCapacity} clientes
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#EBEBF5]/60">API / Servidor (dia 30)</span>
                  <span className="font-medium text-[#FF453A]">
                    {formatBRL(WORKFORCE_COSTS.aiMonthlyCost)}/mês
                  </span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              {aiLimitReached && (
                <p className="text-xs text-[#FF9F0A] flex items-center gap-1.5">
                  <AlertTriangle size={13} className="shrink-0" />
                  <span>Limite da sede atingido — faça upgrade de estrutura</span>
                </p>
              )}
              <MotionButton
                onClick={() => onBuyAsset('ai')}
                disabled={aiLimitReached || game.cash < WORKFORCE_COSTS.aiDeployCost}
                variant="primary"
                className="w-full"
              >
                {aiLimitReached
                  ? 'Limite da Sede Atingido'
                  : `Implantar (${formatBRL(WORKFORCE_COSTS.aiDeployCost)})`}
              </MotionButton>
            </div>
          </div>
        </div>
      </section>

      {/* === 4. CADEIA DE SUPRIMENTOS (FORNECEDOR) === */}
      {businessModel === 'produto' && (
        <section>
          <h3 className="text-xl font-semibold tracking-tight text-white mb-4 flex items-center gap-2">
            <Box size={20} className="text-[#BF5AF2]" />
            <span>Cadeia de Suprimentos</span>
          </h3>
          <div className={`${theme.surfaceElevated} rounded-2xl p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5`}>
            {(['grey', 'premium'] as SupplierType[]).map((type) => {
              const sup = SUPPLIERS[type];
              const isSelected = game.supplier === type;
              return (
                <button
                  key={type}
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
                    <h4 className="font-medium text-white text-sm mb-1">{sup.name}</h4>
                    <p className="text-xs text-[#EBEBF5]/60 leading-relaxed">{sup.description}</p>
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
