import React, { useState } from 'react';
import { useCasino } from '../context/CasinoContext';
import { X, History, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { GameType } from '../types';

export default function BetHistoryModal({ onClose }: { onClose: () => void }) {
  const { betHistories, currentUser, isAdmin, clearAllHistory } = useCasino();
  const [filterGame, setFilterGame] = useState<string>('all');
  const [onlyUser, setOnlyUser] = useState<boolean>(!isAdmin);

  const filteredBets = betHistories.filter((bet) => {
    if (onlyUser && bet.userId !== currentUser.id) return false;
    if (filterGame !== 'all' && bet.game !== filterGame) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-slate-100 max-h-[85vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Casino Bet History Log</h2>
            <p className="text-xs text-slate-400">Real-time audit trail of games played</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400 font-semibold">Game:</label>
            <select
              value={filterGame}
              onChange={(e) => setFilterGame(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none"
            >
              <option value="all">All Games</option>
              <option value="blackjack">Blackjack</option>
              <option value="slots">Slots</option>
              <option value="aviamaster">Aviamaster</option>
              <option value="poker">Poker</option>
              <option value="roulette">Roulette</option>
              <option value="mines">Mines</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUser}
                onChange={(e) => setOnlyUser(e.target.checked)}
                className="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-0"
              />
              Only My Bets
            </label>

            {isAdmin && (
              <button
                onClick={clearAllHistory}
                className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-[11px] font-semibold text-red-300 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear History
              </button>
            )}
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filteredBets.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No bet records found for selected filters.
            </div>
          ) : (
            filteredBets.map((bet) => (
              <div
                key={bet.id}
                className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-colors ${
                  bet.isWin
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                    : 'bg-red-950/20 border-red-500/20 text-red-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs uppercase ${
                      bet.isWin ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {bet.isWin ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-bold text-white flex items-center gap-2">
                      <span className="uppercase tracking-wider text-amber-300 font-mono">
                        {bet.game}
                      </span>
                      <span className="text-slate-400 font-normal">by {bet.userName}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {new Date(bet.timestamp).toLocaleTimeString()} {bet.details && `• ${bet.details}`}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-bold text-sm">
                    {bet.isWin ? (
                      <span className="text-emerald-400">+{bet.payoutAmount.toLocaleString()} TOKENS</span>
                    ) : (
                      <span className="text-red-400">-{bet.betAmount.toLocaleString()} TOKENS</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Bet: {bet.betAmount.toLocaleString()} | Multiplier: {bet.multiplier.toFixed(2)}x
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
