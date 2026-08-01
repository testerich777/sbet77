import React, { useState } from 'react';
import { CasinoProvider, useCasino, ADMIN_EMAIL } from './context/CasinoContext';
import Navbar from './components/Navbar';
import Blackjack from './components/games/Blackjack';
import Slots from './components/games/Slots';
import Aviamaster from './components/games/Aviamaster';
import Poker from './components/games/Poker';
import Roulette from './components/games/Roulette';
import Mines from './components/games/Mines';
import { GameType } from './types';
import {
  ShieldCheck,
  Flame,
  Crown,
  Plane,
  Sparkles,
  Bomb,
  Coins,
  Trophy,
  ArrowRight,
  TrendingUp,
  Zap,
} from 'lucide-react';

import UserLoginModal from './components/UserLoginModal';

function CasinoApp() {
  const [activeGame, setActiveGame] = useState<GameType>('slots');
  const { currentUser, betHistories, isAdmin } = useCasino();

  const GAMES_LIST: { id: GameType; title: string; subtitle: string; icon: React.ReactNode; badge: string; bannerGradient: string }[] = [
    {
      id: 'slots',
      title: 'SBET77 Slots',
      subtitle: 'Triple 7 Jackpot (77x Multiplier)',
      icon: <Sparkles className="w-6 h-6 text-yellow-400" />,
      badge: '77X JACKPOT',
      bannerGradient: 'from-amber-600/30 via-yellow-600/10 to-transparent',
    },
    {
      id: 'blackjack',
      title: 'Royal Blackjack',
      subtitle: 'Classic 21 • Pays 3 to 2',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
      badge: '3:2 PAYOUT',
      bannerGradient: 'from-emerald-600/30 via-teal-600/10 to-transparent',
    },
    {
      id: 'aviamaster',
      title: 'Aviamaster Crash',
      subtitle: 'Realtime Flight Multiplier',
      icon: <Plane className="w-6 h-6 text-blue-400" />,
      badge: '50X HIGH ALTITUDE',
      bannerGradient: 'from-blue-600/30 via-indigo-600/10 to-transparent',
    },
    {
      id: 'poker',
      title: 'Video Poker',
      subtitle: 'Jacks or Better (250x Royal Flush)',
      icon: <Crown className="w-6 h-6 text-purple-400" />,
      badge: '250X ROYAL FLUSH',
      bannerGradient: 'from-purple-600/30 via-pink-600/10 to-transparent',
    },
    {
      id: 'roulette',
      title: 'European Roulette',
      subtitle: 'Single Zero Wheel (36x Straight)',
      icon: <Flame className="w-6 h-6 text-red-500" />,
      badge: '36X STRAIGHT',
      bannerGradient: 'from-red-600/30 via-rose-600/10 to-transparent',
    },
    {
      id: 'mines',
      title: 'Minefield Cashout',
      subtitle: '25-Tile Cash or Explode',
      icon: <Bomb className="w-6 h-6 text-orange-500" />,
      badge: 'HIGH MULTIPLIER',
      bannerGradient: 'from-orange-600/30 via-amber-600/10 to-transparent',
    },
  ];

  return (
    <div id="sbet77-app" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-yellow-500 selection:text-slate-950">
      <Navbar />

      {!currentUser.email && (
        <UserLoginModal mandatory onClose={() => {}} />
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-6">
        {/* Takedown Banner Alert if Banned */}
        {currentUser.isBanned && (
          <div className="p-4 rounded-2xl bg-red-950/90 border-2 border-red-600 text-red-200 flex items-center justify-between gap-3 shadow-2xl animate-pulse">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-red-400 shrink-0" />
              <div>
                <strong className="text-sm uppercase font-black tracking-wider">ACCOUNT TAKEN DOWN BY ADMIN</strong>
                <p className="text-xs text-red-300">
                  This account (<strong className="font-mono">{currentUser.email}</strong>) has been suspended or taken down by <strong className="text-yellow-300 font-mono">{ADMIN_EMAIL}</strong>. Game betting is restricted.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Rigged Loss Warning if Active for User */}
        {currentUser.forceLoss && (
          <div className="p-3 rounded-xl bg-orange-950/80 border border-orange-500/50 text-orange-200 text-xs flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400 shrink-0 animate-bounce" />
            <span>
              Notice: Account is flagged with forced loss parameters set by Admin (<strong className="text-yellow-300 font-mono">{ADMIN_EMAIL}</strong>).
            </span>
          </div>
        )}

        {/* Game Selector Horizontal Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-400" />
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-300 font-mono">
                SBET77 CASINO LOBBY
              </h2>
            </div>
            <span className="text-xs text-slate-500 font-mono font-bold">
              6 OFFICIAL GAMES AVAILABLE
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {GAMES_LIST.map((game) => {
              const isActive = activeGame === game.id;
              return (
                <button
                  key={game.id}
                  onClick={() => setActiveGame(game.id)}
                  className={`relative p-3 rounded-2xl border text-left transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[110px] group ${
                    isActive
                      ? 'bg-slate-900 border-yellow-500 shadow-xl shadow-yellow-950/40 ring-2 ring-yellow-500/30'
                      : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${game.bannerGradient} pointer-events-none`} />

                  <div className="relative z-10 flex items-center justify-between w-full mb-2">
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 group-hover:scale-110 transition-transform">
                      {game.icon}
                    </div>
                    <span className="text-[9px] font-black font-mono px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                      {game.badge}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h3 className={`text-xs font-black font-mono transition-colors ${isActive ? 'text-yellow-300' : 'text-white'}`}>
                      {game.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{game.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Game Stage View */}
        <div className="rounded-3xl bg-slate-900/80 border border-yellow-500/30 p-3 sm:p-6 shadow-2xl backdrop-blur-sm">
          {activeGame === 'slots' && <Slots />}
          {activeGame === 'blackjack' && <Blackjack />}
          {activeGame === 'aviamaster' && <Aviamaster />}
          {activeGame === 'poker' && <Poker />}
          {activeGame === 'roulette' && <Roulette />}
          {activeGame === 'mines' && <Mines />}
        </div>

        {/* Recent SBET77 Winners Ticker */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-black uppercase text-slate-400 font-mono tracking-wider">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Recent SBET77 Winner Feed
            </div>
            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> LIVE AUDIT
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
            {betHistories.slice(0, 4).map((bet) => (
              <div key={bet.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white text-xs truncate max-w-[120px]">{bet.userName}</div>
                  <div className="text-[10px] text-slate-500 uppercase font-mono">{bet.game}</div>
                </div>
                <div className="text-right">
                  <div className={`font-mono font-black ${bet.isWin ? 'text-yellow-400' : 'text-slate-500'}`}>
                    {bet.isWin ? `+${bet.payoutAmount.toLocaleString()}` : `-${bet.betAmount.toLocaleString()}`}
                  </div>
                  <div className="text-[9px] text-slate-400 font-mono">{bet.multiplier}x</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-500 space-y-1">
        <p className="font-mono text-slate-400">
          SBET77 Online Casino Simulator
        </p>
        <p className="text-[11px] text-slate-600">Simulated gaming tokens for entertainment purposes only.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <CasinoProvider>
      <CasinoApp />
    </CasinoProvider>
  );
}
