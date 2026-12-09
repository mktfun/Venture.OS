import React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Briefcase,
  Check,
  Clock,
  Crown,
  Lock,
  Megaphone,
  Scale,
  ShieldAlert,
  Target,
  TrendingDown,
  Unlock,
} from 'lucide-react';
import {
  ANTI_LEADER_DECAY,
  ANTI_LEADER_THRESHOLD,
  CAMPAIGN_DEFINITIONS,
  CampaignTierId,
  NATURAL_SHARE_DECAY,
  RivalCorpKey,
  TERRITORY_KEYS,
  TerritoryKey,
  formatBRL,
  shareBarEase,
  springTap,
  theme,
} from '../data/constants';
import {
  GameState,
  MA_RIVALS,
  evaluateRoleRequirements,
  getCampaignCost,
} from '../engine/gameLoop';
import { MotionButton } from './MotionButton';

interface MarketTabProps {
  game: GameState;
  onStartCampaign: (tKey: TerritoryKey, tierId: CampaignTierId) => void;
  onToggleDumping: (tKey: TerritoryKey) => void;
  onAcquireRival: (corp: RivalCorpKey) => void;
}

export const MarketTab: React.FC<MarketTabProps> = ({
  game,
  onStartCampaign,
  onToggleDumping,
  onAcquireRival,
}) => {
  const monopolyCount = TERRITORY_KEYS.filter(
    (k) => game.territories[k].unlocked && game.territories[k].shares.player >= 75
  ).length;
  const economyMult = game.economyEffect ? game.economyEffect.multiplier : 1.0;

  return (
    <div className="space-y-6 max-w-4xl pb-16">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-4">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-white mb-1 flex items-center gap-2.5">
            <Target size={22} className="text-[#0A84FF]" />
            <span>Controle de Territórios</span>
          </h3>
          <p className="text-sm text-[#EBEBF5]/60">
            Cada campanha no mesmo território aumenta o próximo custo em +35%. Sem campanha ativa, o share sofre desgaste natural.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#EBEBF5]/80">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0A84FF]" />
            Você
          </span>
          {(
            [
              { key: 'megacorp' as RivalCorpKey, label: 'MegaCorp', color: 'bg-[#FF453A]' },
              { key: 'vortex' as RivalCorpKey, label: 'Vortex', color: 'bg-[#BF5AF2]' },
              { key: 'localpro' as RivalCorpKey, label: 'LocalPro', color: 'bg-[#FF9F0A]' },
            ] as const
          ).map((r) => {
            const acquired = game.acquiredRivals.includes(r.key);
            return (
              <span
                key={r.key}
                className={`flex items-center gap-1.5 ${
                  acquired ? 'opacity-40 line-through' : ''
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-sm ${r.color}`} />
                {r.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* === FUSÕES & AQUISIÇÕES (M&A) === */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h4 className="text-base font-semibold text-white flex items-center gap-2">
              <Briefcase size={16} className="text-[#FFD60A]" />
              <span>Fusões & Aquisições (M&A)</span>
            </h4>
            <p className="text-xs text-[#EBEBF5]/60 mt-0.5">
              Compre concorrentes diretamente para absorver 100% do Market Share deles em todos os territórios e cumprir o requisito de IPO.
            </p>
          </div>
          <span className="text-xs text-[#EBEBF5]/65 tabular-nums">
            Rivais incorporados:{' '}
            <strong className="text-white">
              {game.acquiredRivals.length}/{MA_RIVALS.length}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MA_RIVALS.map((target) => {
            const isAcquired = game.acquiredRivals.includes(target.corp);
            const canAfford = game.cash >= target.cost;
            const totalRivalSharePts = TERRITORY_KEYS.reduce(
              (sum, k) => sum + game.territories[k].shares[target.corp],
              0
            );

            return (
              <div
                key={target.corp}
                className={`${theme.surfaceElevated} rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                  isAcquired ? 'opacity-60 ring-1 ring-[#32D74B]/35' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: target.color }}
                      />
                      <h5 className="font-semibold text-base text-white">{target.name}</h5>
                    </div>
                    {isAcquired ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#32D74B]">
                        <Check size={13} />
                        <span>Adquirida</span>
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[#EBEBF5]/60 tabular-nums">
                        {totalRivalSharePts.toFixed(0)} pts globais
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#EBEBF5]/60 leading-relaxed mb-4">
                    {target.description}
                  </p>
                  <div className="flex items-center justify-between text-xs border-t border-white/[0.06] pt-3 tabular-nums">
                    <span className="text-[#EBEBF5]/55">Valor de Aquisição</span>
                    <span className="font-semibold text-white">{formatBRL(target.cost)}</span>
                  </div>
                </div>

                <MotionButton
                  onClick={() => onAcquireRival(target.corp)}
                  disabled={isAcquired || !canAfford}
                  variant={isAcquired ? 'secondary' : 'primary'}
                  className="w-full text-xs py-2.5"
                >
                  {isAcquired ? (
                    <>
                      <Check size={14} />
                      <span>100% Absorvida</span>
                    </>
                  ) : (
                    <span>Comprar ({formatBRL(target.cost)})</span>
                  )}
                </MotionButton>
              </div>
            );
          })}
        </div>
      </section>

      {/* Alerta CADE Antitruste quando mantiver Monopólio (>= 75%) em 2+ territórios */}
      {monopolyCount >= 2 && (
        <div className="rounded-2xl border border-[#FF453A]/45 bg-[#FF453A]/[0.08] p-4 flex items-start gap-3">
          <Scale size={18} className="text-[#FF453A] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-semibold text-[#FF453A]">
              Radar Antitruste (CADE) Ativado — Monopólio em {monopolyCount} mercados
            </p>
            <p className="text-[#EBEBF5]/75 mt-0.5">
              Manter ≥ 75% de share em 2 ou mais territórios sujeita a empresa a processo regulatório a cada 20 dias (40% de chance de multa de 15% do caixa atual).
            </p>
          </div>
        </div>
      )}

      {TERRITORY_KEYS.map((key, index) => {
        const t = game.territories[key];
        const activeCampaign = game.activeCampaigns[key];
        const prevTerritory = index > 0 ? game.territories[TERRITORY_KEYS[index - 1]] : null;
        const tDemandMax = Math.round(game.demandBase * t.multiplier * economyMult);
        const activeDemand = Math.floor(
          tDemandMax * (t.shares.player / 100) * (game.reputation / 100)
        );
        const isFullyDominated = t.shares.player >= 100;
        const isMonopoly = t.shares.player >= 75;
        const isAntiLeaderCoalition = t.shares.player > ANTI_LEADER_THRESHOLD;

        const availableCampaigns = CAMPAIGN_DEFINITIONS.filter((c) =>
          c.allowedTerritories.includes(t.id)
        );

        return (
          <div
            key={t.id}
            className={`${theme.surfaceElevated} rounded-2xl overflow-hidden transition-opacity duration-300 ${
              !t.unlocked ? 'opacity-45' : ''
            }`}
          >
            {/* Cabeçalho do Território */}
            <div className="p-6 border-b border-white/[0.06] flex flex-wrap justify-between items-center gap-4 bg-black/20">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                    {!t.unlocked ? (
                      <Lock size={16} className="text-[#EBEBF5]/55" />
                    ) : (
                      <Unlock size={16} className="text-[#32D74B]" />
                    )}
                    <span>{t.name}</span>
                  </h4>
                  {isMonopoly && (
                    <span className="text-xs font-medium text-[#FFD60A] flex items-center gap-1">
                      <Crown size={13} />
                      <span>Monopólio (+20% preço)</span>
                    </span>
                  )}
                  {isAntiLeaderCoalition && (
                    <span className="text-xs font-medium text-[#FF453A] flex items-center gap-1">
                      <ShieldAlert size={13} />
                      <span>Coalizão Anti-Líder</span>
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#EBEBF5]/60 tabular-nums">
                  {!t.unlocked && prevTerritory
                    ? `Desbloqueia ao atingir 60% de domínio no ${prevTerritory.name}`
                    : `Demanda Total: ${tDemandMax.toLocaleString('pt-BR')}/dia · Sua fatia: ${activeDemand.toLocaleString('pt-BR')}/dia`}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-[#EBEBF5]/50 mb-0.5">Seu Domínio</p>
                <p className="text-2xl font-bold tabular-nums text-[#0A84FF]">
                  {t.shares.player.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Barra de Progresso do Market Share */}
            <div className="h-3.5 w-full flex bg-black/40 overflow-hidden">
              <motion.div
                className="h-full bg-[#0A84FF]"
                initial={false}
                animate={{ width: `${t.shares.player}%` }}
                transition={{ duration: 0.6, ease: shareBarEase }}
              />
              <motion.div
                className="h-full bg-[#FF453A]"
                initial={false}
                animate={{ width: `${t.shares.megacorp}%` }}
                transition={{ duration: 0.6, ease: shareBarEase }}
              />
              <motion.div
                className="h-full bg-[#BF5AF2]"
                initial={false}
                animate={{ width: `${t.shares.vortex}%` }}
                transition={{ duration: 0.6, ease: shareBarEase }}
              />
              <motion.div
                className="h-full bg-[#FF9F0A]"
                initial={false}
                animate={{ width: `${t.shares.localpro}%` }}
                transition={{ duration: 0.6, ease: shareBarEase }}
              />
            </div>

            {/* Corpo de Ações + Avisos Anti-Snowball */}
            <div className="p-5 space-y-4">
              {/* Indicador de Desgaste / Coalizão */}
              {t.unlocked && t.shares.player > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                  {isAntiLeaderCoalition ? (
                    <span className="text-[#FF453A] flex items-center gap-1.5 font-medium">
                      <AlertTriangle size={13} />
                      <span>
                        Coalizão Anti-Líder (&gt;65%): dreno de -{ANTI_LEADER_DECAY}%/dia sem campanha e 2x chance de contra-ataque
                      </span>
                    </span>
                  ) : !activeCampaign ? (
                    <span className="text-[#EBEBF5]/55">
                      Desgaste natural sem campanha ativa: -{NATURAL_SHARE_DECAY}%/dia
                    </span>
                  ) : (
                    <span className="text-[#32D74B]">
                      Campanha ativa protegendo o território contra desgaste diário
                    </span>
                  )}

                  {t.campaignsRun > 0 && (
                    <span className="text-[#EBEBF5]/50">
                      Saturação local: {t.campaignsRun} {t.campaignsRun === 1 ? 'campanha' : 'campanhas'} (+35%/ação)
                    </span>
                  )}
                </div>
              )}

              {/* Barra de Progresso da Campanha Ativa */}
              {activeCampaign && (
                <div className="rounded-xl bg-[#0A84FF]/[0.08] border border-[#0A84FF]/30 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="text-white font-semibold flex items-center gap-1.5">
                      <Clock size={14} className="text-[#0A84FF]" />
                      <span>Em andamento: {activeCampaign.name}</span>
                    </span>
                    <span className="text-[#EBEBF5]/80">
                      Dia {activeCampaign.elapsedDays} de {activeCampaign.totalDays} · Restam{' '}
                      <strong>
                        {Math.max(0, activeCampaign.totalDays - activeCampaign.elapsedDays)}
                      </strong>{' '}
                      {activeCampaign.totalDays - activeCampaign.elapsedDays === 1 ? 'dia' : 'dias'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[#0A84FF]"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(activeCampaign.elapsedDays / activeCampaign.totalDays) * 100}%`,
                      }}
                      transition={{ duration: 0.45, ease: shareBarEase }}
                    />
                  </div>
                </div>
              )}

              {/* Ações Reais de Aquisição com Escala de Custo (+35%) */}
              <div className="space-y-3">
                {availableCampaigns.map((camp) => {
                  const escalatedCost = getCampaignCost(camp.cost, t.campaignsRun);
                  const reqEval = evaluateRoleRequirements(game.employees, camp.requirements);
                  const hasActiveCamp = Boolean(activeCampaign);
                  const cantAfford = game.cash < escalatedCost;
                  const isDisabled =
                    !t.unlocked ||
                    isFullyDominated ||
                    hasActiveCamp ||
                    reqEval.status !== 'ready' ||
                    cantAfford;

                  return (
                    <div
                      key={`${t.id}-${camp.id}`}
                      className="rounded-xl bg-black/30 border border-white/[0.07] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#0A84FF] tabular-nums">
                            Nível {camp.level}
                          </span>
                          <span className="text-white/25">·</span>
                          <h5 className="font-semibold text-sm text-white">{camp.name}</h5>
                        </div>

                        <p className="text-xs text-[#EBEBF5]/60 tabular-nums">
                          Ganho: +{camp.minShareGain}% a +{camp.maxShareGain}% · {camp.durationDays} dias ·{' '}
                          {camp.requirementSummary}
                        </p>

                        {t.unlocked && !isFullyDominated && reqEval.status === 'fraud_blocked' && (
                          <p className="text-xs text-[#FF453A] font-medium flex items-center gap-1.5 pt-1">
                            <AlertTriangle size={13} className="shrink-0" />
                            <span>
                              Projeto travado: {reqEval.blockedByName} não tem domínio técnico real
                            </span>
                          </p>
                        )}

                        {t.unlocked && !isFullyDominated && reqEval.status === 'missing' && (
                          <p className="text-xs text-[#FF9F0A] flex items-center gap-1.5 pt-1">
                            <Lock size={12} className="shrink-0" />
                            <span>Falta contratar: {reqEval.missingLabels.join(' + ')}</span>
                          </p>
                        )}
                      </div>

                      <MotionButton
                        onClick={() => onStartCampaign(t.id, camp.id)}
                        disabled={isDisabled}
                        variant="primary"
                        className="text-xs py-2.5 px-4 shrink-0"
                      >
                        {reqEval.status !== 'ready' || !t.unlocked ? (
                          <Lock size={14} />
                        ) : (
                          <Megaphone size={14} />
                        )}
                        <span>
                          {isFullyDominated
                            ? '100% Dominado'
                            : hasActiveCamp
                              ? 'Campanha Ativa'
                              : `Iniciar (${formatBRL(escalatedCost)} · ${camp.durationDays}d)`}
                        </span>
                      </MotionButton>
                    </div>
                  );
                })}
              </div>

              {/* Guerra de Preços (Dumping) */}
              <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#EBEBF5]/60 tabular-nums">
                  {t.dumping ? (
                    <span className="text-[#FF453A] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <AlertTriangle size={13} />
                        Subsídio ativo: -{formatBRL(t.dumpingDailyCost)}/dia
                      </span>
                      <span className="text-[#EBEBF5]/40">·</span>
                      <span className="text-[#EBEBF5]/75">
                        Preço -25% · +2% share/dia · {isAntiLeaderCoalition ? '30%' : '15%'} risco/dia de revide
                      </span>
                    </span>
                  ) : (
                    <span>
                      Guerra de Preços: subsídio de {formatBRL(t.dumpingDailyCost)}/dia, margem -25% e
                      +2% share/dia ({isAntiLeaderCoalition ? '30%' : '15%'} risco/dia de revide).
                    </span>
                  )}
                </div>

                <motion.button
                  type="button"
                  onClick={() => t.unlocked && !isFullyDominated && onToggleDumping(t.id)}
                  disabled={!t.unlocked || isFullyDominated}
                  whileHover={
                    t.unlocked && !isFullyDominated ? { filter: 'brightness(1.12)' } : undefined
                  }
                  whileTap={t.unlocked && !isFullyDominated ? { scale: 0.97 } : undefined}
                  transition={springTap}
                  className={`flex items-center justify-center gap-2 font-medium text-xs rounded-xl transition-colors duration-200 outline-none px-4 py-2.5 border whitespace-nowrap shrink-0 ${
                    t.dumping
                      ? 'bg-[#FF453A]/20 border-[#FF453A]/50 text-[#FF453A] cursor-pointer'
                      : !t.unlocked || isFullyDominated
                        ? 'bg-transparent border-white/10 text-[#EBEBF5]/35 opacity-45 cursor-not-allowed'
                        : 'bg-transparent border-white/12 text-[#EBEBF5]/75 hover:bg-[#2C2C2E] cursor-pointer'
                  }`}
                >
                  <TrendingDown size={15} />
                  <span>
                    Guerra de Preços{' '}
                    {t.dumping ? '(Desligar)' : `(${formatBRL(t.dumpingDailyCost)}/dia)`}
                  </span>
                </motion.button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
