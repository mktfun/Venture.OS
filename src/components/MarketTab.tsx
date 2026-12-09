import React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Crosshair,
  Crown,
  Lock,
  Target,
  TrendingDown,
  Unlock,
} from 'lucide-react';
import {
  TERRITORY_KEYS,
  TerritoryKey,
  formatBRL,
  shareBarEase,
  springTap,
  theme,
} from '../data/constants';
import { GameState } from '../engine/gameLoop';
import { MotionButton } from './MotionButton';

interface MarketTabProps {
  game: GameState;
  onInvade: (tKey: TerritoryKey) => void;
  onToggleDumping: (tKey: TerritoryKey) => void;
}

export const MarketTab: React.FC<MarketTabProps> = ({
  game,
  onInvade,
  onToggleDumping,
}) => {
  return (
    <div className="space-y-6 max-w-4xl pb-10">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-white mb-1 flex items-center gap-2.5">
            <Target size={22} className="text-[#0A84FF]" />
            <span>Controle de Territórios</span>
          </h3>
          <p className="text-sm text-[#EBEBF5]/60">
            Expanda sua fatia de mercado. Acima de 75% gera Bônus de Monopólio (+20% no ticket).
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-[#EBEBF5]/80">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0A84FF]" />
            Você
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#FF453A]" />
            MegaCorp
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#BF5AF2]" />
            Vortex
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#FF9F0A]" />
            LocalPro
          </span>
        </div>
      </div>

      {TERRITORY_KEYS.map((key, index) => {
        const t = game.territories[key];
        const prevTerritory = index > 0 ? game.territories[TERRITORY_KEYS[index - 1]] : null;
        const tDemandMax = Math.round(game.demandBase * t.multiplier);
        const activeDemand = Math.floor(
          tDemandMax * (t.shares.player / 100) * (game.reputation / 100)
        );
        const isFullyDominated = t.shares.player >= 100;
        const isMonopoly = t.shares.player >= 75;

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
                <div className="flex items-center gap-3 mb-1">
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
                  {Math.floor(t.shares.player)}%
                </p>
              </div>
            </div>

            {/* Barra de Progresso do Market Share (Framer Motion suave) */}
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

            {/* Ações */}
            <div className="p-5 flex flex-col sm:flex-row gap-3">
              <MotionButton
                onClick={() => onInvade(t.id)}
                disabled={!t.unlocked || game.cash < t.cost || isFullyDominated}
                variant="primary"
                className="flex-1"
              >
                <Crosshair size={17} />
                <span>
                  {isFullyDominated
                    ? 'Território 100% Dominado'
                    : `Campanha de Invasão (${formatBRL(t.cost)})`}
                </span>
              </MotionButton>

              <motion.button
                type="button"
                onClick={() => t.unlocked && !isFullyDominated && onToggleDumping(t.id)}
                disabled={!t.unlocked || isFullyDominated}
                whileHover={t.unlocked && !isFullyDominated ? { filter: 'brightness(1.12)' } : undefined}
                whileTap={t.unlocked && !isFullyDominated ? { scale: 0.97 } : undefined}
                transition={springTap}
                className={`flex items-center justify-center gap-2 font-medium text-sm rounded-xl transition-colors duration-200 outline-none px-5 py-2.5 border whitespace-nowrap shrink-0 ${
                  t.dumping
                    ? 'bg-[#FF453A]/20 border-[#FF453A]/50 text-[#FF453A] cursor-pointer'
                    : !t.unlocked || isFullyDominated
                      ? 'bg-transparent border-white/10 text-[#EBEBF5]/35 opacity-45 cursor-not-allowed'
                      : 'bg-transparent border-white/12 text-[#EBEBF5]/75 hover:bg-[#2C2C2E] cursor-pointer'
                }`}
              >
                <TrendingDown size={17} />
                <span>
                  Guerra de Preços{' '}
                  {t.dumping ? '(Ativa)' : `(${formatBRL(t.dumpingDailyCost)}/dia)`}
                </span>
              </motion.button>
            </div>

            {/* Aviso Calibrado de Dumping */}
            {t.dumping && (
              <div className="px-5 pb-4 text-xs text-[#FF453A] flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                <span className="flex items-center gap-1.5 font-medium">
                  <AlertTriangle size={13} />
                  <span>Subsídio ativo: -{formatBRL(t.dumpingDailyCost)}/dia</span>
                </span>
                <span className="text-[#EBEBF5]/45">·</span>
                <span className="text-[#EBEBF5]/75">
                  Preço -25% · +2% share/dia · 15% risco diário de contra-ataque rival · Desliga ao atingir 100%
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
