import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Building,
  Check,
  Lock,
  Receipt,
  RefreshCcw,
  ShieldCheck,
  Skull,
} from 'lucide-react';
import {
  BANK_OFFERS,
  CreditOffer,
  SHARK_LOAN,
  TAX_POLICIES,
  TaxPolicyId,
  formatBRL,
  springLayout,
  theme,
} from '../data/constants';
import {
  CfoPaymentMode,
  CfoPolicyConfig,
  GameState,
  hasActiveExecutive,
} from '../engine/gameLoop';
import { MotionButton } from './MotionButton';

interface FinanceTabProps {
  game: GameState;
  onPayBill: (id: number) => void;
  onChangeTaxPolicy: (policy: TaxPolicyId) => void;
  onTakeCredit: (offer: CreditOffer) => void;
  onUpdateCfoPolicy: (patch: Partial<CfoPolicyConfig>) => void;
}

const CFO_MODES: Array<{ id: CfoPaymentMode; title: string; desc: string }> = [
  {
    id: 'auto_all',
    title: 'Automático Total',
    desc: 'Quita automaticamente todas as faturas no dia do vencimento (respeitando sua reserva).',
  },
  {
    id: 'ceo_approval',
    title: 'Com Aval do CEO',
    desc: 'Paga automaticamente apenas Folha e Servidores; Impostos, Bancos, Aluguel e Multas ficam pendentes para seu aval.',
  },
];

export const FinanceTab: React.FC<FinanceTabProps> = ({
  game,
  onPayBill,
  onChangeTaxPolicy,
  onTakeCredit,
  onUpdateCfoPolicy,
}) => {
  const hasCFO = hasActiveExecutive(game.employees, 'CFO');
  const hasSharkLoan = game.bills.some((b) => b.type === 'shark');
  const hasBankLoan = game.bills.some((b) => b.type === 'bank');
  const hasOverdueBills = game.bills.some((b) => b.daysOverdue > 0);
  const totalPendingBills = game.bills.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="space-y-10 max-w-4xl pb-10">
      {/* === 0. DELEGAÇÃO REAL — POLÍTICA FINANCEIRA AUTOMÁTICA (CFO) === */}
      <section>
        {hasCFO ? (
          <div
            className={`${theme.surfaceElevated} rounded-2xl p-6 space-y-5 ${
              game.cfoPolicy.enabled ? 'ring-1 ring-[#30D158]/40' : ''
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    game.cfoPolicy.enabled
                      ? 'bg-[#30D158]/20 text-[#30D158]'
                      : 'bg-white/5 text-[#EBEBF5]/60'
                  }`}
                >
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-semibold tracking-tight text-white">
                      Política Financeira Automática (CFO)
                    </h3>
                    <span
                      className={`text-xs font-medium ${
                        game.cfoPolicy.enabled ? 'text-[#30D158]' : 'text-[#EBEBF5]/45'
                      }`}
                    >
                      {game.cfoPolicy.enabled ? '· Tesouraria Ativa' : '· Pausada'}
                    </span>
                  </div>
                  <p className="text-xs text-[#EBEBF5]/60 mt-1 max-w-xl leading-relaxed">
                    Seu CFO executa pagamentos no vencimento para evitar juros diários, sem nunca ultrapassar sua Reserva de Segurança.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={game.cfoPolicy.enabled}
                aria-label="Ativar ou desativar política financeira automática do CFO"
                onClick={() => onUpdateCfoPolicy({ enabled: !game.cfoPolicy.enabled })}
                className={`relative w-12 h-7 rounded-full transition-colors duration-200 cursor-pointer shrink-0 outline-none ${
                  game.cfoPolicy.enabled ? 'bg-[#30D158]' : 'bg-white/15'
                }`}
              >
                <motion.span
                  layout
                  transition={springLayout}
                  className={`block w-5 h-5 rounded-full bg-white shadow-md absolute top-1 ${
                    game.cfoPolicy.enabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            {/* Modo de Pagamento */}
            <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
              <p className="text-xs font-medium text-white">Modo de Pagamento</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {CFO_MODES.map((mode) => {
                  const isSelected = game.cfoPolicy.paymentMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateCfoPolicy({ paymentMode: mode.id })}
                      className={`p-4 rounded-xl text-left transition-all duration-200 outline-none flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#2C2C2E] ring-1 ring-[#30D158]/45'
                          : 'bg-black/30 border border-white/[0.06] hover:bg-white/5 opacity-70'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-[#30D158]' : 'border-white/25'
                        }`}
                      >
                        {isSelected && <div className="w-2 h-2 rounded-full bg-[#30D158]" />}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-white mb-0.5">{mode.title}</h4>
                        <p className="text-xs text-[#EBEBF5]/60 leading-relaxed">{mode.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reserva de Segurança (Slider) */}
            <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <label htmlFor="cfo-safety-reserve" className="font-medium text-white">
                  Reserva de Segurança (Piso de Caixa)
                </label>
                <span className="font-semibold text-[#30D158]">
                  {formatBRL(game.cfoPolicy.safetyReserve)}
                </span>
              </div>
              <input
                id="cfo-safety-reserve"
                type="range"
                min={0}
                max={100000}
                step={2500}
                value={game.cfoPolicy.safetyReserve}
                onChange={(e) =>
                  onUpdateCfoPolicy({ safetyReserve: Number(e.target.value) })
                }
                className="w-full accent-[#30D158] cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#EBEBF5]/55 tabular-nums">
                <span>R$ 0</span>
                <span>
                  O CFO retém pagamentos e avisa na Caixa de Entrada se o saldo ficar abaixo de{' '}
                  <strong className="text-white/85">
                    {formatBRL(game.cfoPolicy.safetyReserve)}
                  </strong>
                  .
                </span>
                <span>R$ 100.000</span>
              </div>
            </div>
          </div>
        ) : (
          <div className={`${theme.surfaceElevated} rounded-2xl p-5 flex items-center justify-between gap-4 opacity-80`}>
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0 text-[#EBEBF5]/50">
                <Lock size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Política Financeira Automática (Bloqueada)
                </h3>
                <p className="text-xs text-[#EBEBF5]/55 mt-0.5">
                  Contrate um <strong className="text-white/80">CFO</strong> em Operações → Diretoria Executiva para automatizar pagamentos com proteção de Reserva de Segurança.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
      {/* === 1. CONTAS A PAGAR === */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Receipt size={20} className="text-[#0A84FF]" />
              <span>Contas a Pagar</span>
            </h3>
            <p className="text-sm text-[#EBEBF5]/60 mt-0.5">
              Impostos vencem a cada 15 dias; folha de pagamento e aluguel da sede todo dia 30.
            </p>
          </div>
          {game.bills.length > 0 && (
            <span className="text-sm text-[#EBEBF5]/75 tabular-nums">
              Total pendente: <strong className="text-white">{formatBRL(totalPendingBills)}</strong>
            </span>
          )}
        </div>

        <div className="space-y-3">
          {game.bills.length === 0 ? (
            <div className={`${theme.surfaceElevated} rounded-2xl p-8 text-center text-[#EBEBF5]/55`}>
              <Check size={28} className="mx-auto mb-2.5 text-[#32D74B] opacity-80" />
              <p className="text-sm font-medium text-white/80">Nenhuma fatura pendente no momento.</p>
              <p className="text-xs text-[#EBEBF5]/50 mt-1 tabular-nums">
                Impostos acumulados para o próximo fechamento: {formatBRL(game.accruedTaxes)}
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {game.bills.map((bill) => (
                <motion.div
                  key={bill.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`${theme.surfaceElevated} rounded-2xl p-4 sm:px-5 flex flex-wrap items-center justify-between gap-4 ${
                    bill.daysOverdue > 0 ? 'border-[#FF453A]/50 bg-[#FF453A]/[0.08]' : ''
                  }`}
                >
                  <div>
                    <h4 className="font-medium text-white">{bill.label}</h4>
                    <div className="text-xs flex flex-wrap items-center gap-2.5 mt-1 tabular-nums text-[#EBEBF5]/60">
                      <span>Vencimento: Dia {bill.dueDay}</span>
                      {bill.daysOverdue > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#FF453A] font-semibold flex items-center gap-1">
                            <AlertCircle size={12} />
                            <span>
                              {bill.daysOverdue} {bill.daysOverdue === 1 ? 'dia' : 'dias'} em atraso
                              (juros diários ativos)
                            </span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-5 ml-auto">
                    <span className="text-lg font-semibold tabular-nums text-white">
                      {formatBRL(bill.amount)}
                    </span>
                    <MotionButton
                      onClick={() => onPayBill(bill.id)}
                      disabled={game.cash < bill.amount}
                      variant="primary"
                      className="py-2 px-5 text-sm"
                    >
                      Pagar
                    </MotionButton>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* === 2. POLÍTICA FISCAL (SONEGAÇÃO) === */}
      <section>
        <h3 className="text-xl font-semibold tracking-tight text-white mb-4 flex items-center gap-2">
          <RefreshCcw size={20} className="text-[#FF9F0A]" />
          <span>Política Fiscal</span>
        </h3>
        <div className={`${theme.surfaceElevated} rounded-2xl p-1.5 grid grid-cols-1 md:grid-cols-3 gap-1.5`}>
          {TAX_POLICIES.map((pol) => {
            const isSelected = game.taxPolicy === pol.id;
            return (
              <button
                key={pol.id}
                onClick={() => onChangeTaxPolicy(pol.id)}
                className={`p-4 rounded-xl text-center transition-all duration-200 outline-none flex flex-col items-center gap-1.5 cursor-pointer ${
                  isSelected ? 'bg-[#2C2C2E] ring-1 ring-white/10' : 'hover:bg-white/5 opacity-65'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center mb-1 ${
                    isSelected ? 'border-[#0A84FF]' : 'border-white/25'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-[#0A84FF]" />}
                </div>
                <h4 className={`font-semibold text-sm ${pol.colorClass}`}>{pol.label}</h4>
                <p className="text-xs text-[#EBEBF5]/60">{pol.desc}</p>
              </button>
            );
          })}
        </div>
        {game.taxEvasionRisk > 0 && (
          <p className="text-xs mt-3 text-[#FF9F0A] flex items-center gap-2 tabular-nums">
            <AlertTriangle size={14} className="shrink-0" />
            <span>
              Risco acumulado de autuação pela Receita Federal:{' '}
              <strong>{Math.round(game.taxEvasionRisk)}%</strong> (verificado todo dia 30).
            </span>
          </p>
        )}
      </section>

      {/* === 3. CRÉDITO BANCÁRIO (BANCOS) === */}
      <section>
        <h3 className="text-xl font-semibold tracking-tight text-white mb-4 flex items-center gap-2">
          <Building size={20} className="text-[#32D74B]" />
          <span>Crédito Bancário PJ</span>
        </h3>
        <div className="space-y-3">
          {BANK_OFFERS.map((offer) => {
            const ineligible = game.reputation < offer.minReputation || hasOverdueBills;
            const disabled = hasBankLoan || ineligible;

            return (
              <div
                key={offer.id}
                className={`${theme.surfaceElevated} rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5`}
              >
                <div>
                  <p className="text-xs text-[#32D74B] font-medium mb-1">
                    {offer.institution} · Vencimento em {offer.termDays} dias
                  </p>
                  <h4 className="font-semibold text-base text-white mb-1">{offer.title}</h4>
                  <p className="text-sm text-[#EBEBF5]/60 max-w-xl leading-relaxed">
                    {offer.description}
                  </p>
                  {ineligible && !hasBankLoan && (
                    <p className="text-xs text-[#FF9F0A] mt-2">
                      Crédito bloqueado: mantenha reputação ≥ {offer.minReputation}% e quite faturas atrasadas.
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-right space-y-1.5">
                  <p className="text-xs text-[#EBEBF5]/55 tabular-nums">
                    Retorno: {formatBRL(offer.repaymentAmount)}
                  </p>
                  <MotionButton
                    onClick={() => onTakeCredit(offer)}
                    variant="secondary"
                    disabled={disabled}
                    className="w-full sm:w-auto"
                  >
                    {hasBankLoan ? 'Contrato Ativo' : `Solicitar ${formatBRL(offer.principal)}`}
                  </MotionButton>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* === 4. CRÉDITO DO SUBMUNDO (AGIOTA) === */}
      <section>
        <h3 className="text-xl font-semibold tracking-tight text-[#FF453A] mb-4 flex items-center gap-2">
          <Skull size={20} />
          <span>Crédito do Submundo (Agiota)</span>
        </h3>
        <div
          className={`${theme.surfaceElevated} rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-[#FF453A]/30 bg-[#FF453A]/[0.05]`}
        >
          <div>
            <h4 className="font-semibold text-base text-white mb-1">{SHARK_LOAN.title}</h4>
            <p className="text-sm text-[#EBEBF5]/65 max-w-xl leading-relaxed">
              {SHARK_LOAN.description}
            </p>
            {game.loanStrikes > 0 && (
              <p className="text-xs text-[#FF453A] font-medium mt-2 tabular-nums">
                Avisos recebidos: {game.loanStrikes}/2 — mais um calote resulta em tomada hostil.
              </p>
            )}
          </div>
          <MotionButton
            onClick={() => onTakeCredit(SHARK_LOAN)}
            variant="danger"
            disabled={hasSharkLoan}
            className="shrink-0"
          >
            {hasSharkLoan ? 'Dívida Ativa' : `Pegar ${formatBRL(SHARK_LOAN.principal)}`}
          </MotionButton>
        </div>
      </section>
    </div>
  );
};
