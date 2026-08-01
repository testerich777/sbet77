import React, { useState, useEffect } from 'react';
import { useCasino } from '../../context/CasinoContext';
import { sound } from '../../utils/sound';
import ChipSelector from './ChipSelector';
import confetti from 'canvas-confetti';
import { Trophy, Sparkles, Flame, Play } from 'lucide-react';

const SYMBOLS = [
  { id: '777', symbol: '7️⃣', name: '777 Jackpot', multiplier: 77 },
  { id: 'crown', symbol: '👑', name: 'Royal Crown', multiplier: 25 },
  { id: 'gem', symbol: '💎', name: 'Diamond', multiplier: 15 },
  { id: 'bell', symbol: '🔔', name: 'Gold Bell', multiplier: 10 },
  { id: 'cherry', symbol: '🍒', name: 'Cherry', multiplier: 5 },
  { id: 'lemon', symbol: '🍋', name: 'Lemon', multiplier: 3 },
  { id: 'bar', symbol: '🎰', name: 'BAR', multiplier: 2 },
];

export default function Slots() {
  const { recordGameBet, currentUser } = useCasino();
  const [betAmount, setBetAmount] = useState<number>(500);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [reels, setReels] = useState<number[]>([0, 1, 2]);
  const [winResult, setWinResult] = useState<{ isWin: boolean; payout: number; multiplier: number; symbol?: string } | null>(null);

  const spin = () => {
    if (spinning) return;
    if (currentUser.balance < betAmount) {
      alert('Insufficient tokens! Request tokens from Admin.');
      return;
    }

    setSpinning(true);
    setWinResult(null);

    let counter = 0;
    const interval = setInterval(() => {
      sound.playSlotTick();
      setReels([
        Math.floor(Math.random() * SYMBOLS.length),
        Math.floor(Math.random() * SYMBOLS.length),
        Math.floor(Math.random() * SYMBOLS.length),
      ]);
      counter++;
      if (counter > 18) {
        clearInterval(interval);

        let finalReels: [number, number, number];

        // Rigged Force Loss or 1/50 randomized win probability
        const isWinRoll = !currentUser.forceLoss && Math.random() < (1 / 50);

        if (!isWinRoll) {
          // Loss: Guarantee distinct non-matching reels
          finalReels = [0, 1, 2];
        } else {
          // 1/50 Win Roll hit!
          const matchIdx = Math.floor(Math.random() * SYMBOLS.length);
          finalReels = [matchIdx, matchIdx, matchIdx];
        }

        setReels(finalReels);
        setSpinning(false);

        // Check payouts
        const [r1, r2, r3] = finalReels;
        if (r1 === r2 && r2 === r3 && !currentUser.forceLoss) {
          const sym = SYMBOLS[r1];
          const payout = betAmount * sym.multiplier;
          setWinResult({ isWin: true, payout, multiplier: sym.multiplier, symbol: sym.symbol });
          recordGameBet('slots', betAmount, payout, sym.multiplier, `Triple ${sym.name} Match (3x)`);
          if (sym.multiplier >= 25) {
            sound.playJackpot();
            confetti();
          } else {
            sound.playWin();
          }
        } else if ((r1 === r2 || r2 === r3 || r1 === r3) && !currentUser.forceLoss) {
          const matchedIdx = r1 === r2 ? r1 : r2 === r3 ? r2 : r1;
          const sym = SYMBOLS[matchedIdx];
          const multiplier = Math.max(1.5, Math.floor(sym.multiplier / 3));
          const payout = Math.floor(betAmount * multiplier);
          setWinResult({ isWin: true, payout, multiplier, symbol: sym.symbol });
          recordGameBet('slots', betAmount, payout, multiplier, `Double ${sym.name} Pair (2x)`);
          sound.playWin();
        } else {
          setWinResult({ isWin: false, payout: 0, multiplier: 0 });
          recordGameBet('slots', betAmount, 0, 0, 'No Matching Symbols');
        }
      }
    }, 90);
  };

  return (
    <div id="slots-game" className="flex flex-col items-center max-w-4xl mx-auto w-full space-y-5 p-2 sm:p-4">
      {/* Title */}
      <div className="w-full text-center space-y-1">
        <h2 className="text-2xl font-black text-yellow-300 tracking-wider flex items-center justify-center gap-2 font-mono">
          <Flame className="w-6 h-6 text-red-500 animate-pulse" />
          SBET77 TRIPLE 7 JACKPOT SLOTS
        </h2>
        <p className="text-xs text-slate-400">Match 3 symbols for up to 77x Jackpot multipliers!</p>
      </div>

      {/* Slots Machine Housing */}
      <div className="w-full max-w-2xl bg-gradient-to-b from-slate-900 via-purple-950 to-slate-950 border-4 border-yellow-500/50 rounded-3xl p-6 shadow-2xl relative flex flex-col items-center">
        {/* Machine Header Light */}
        <div className="w-full bg-slate-950 border border-yellow-500/40 rounded-xl p-3 mb-6 flex items-center justify-between px-6 shadow-inner">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400 animate-spin" />
            <span className="text-xs font-black text-yellow-300 tracking-widest font-mono uppercase">
              MAX JACKPOT: 77X
            </span>
          </div>
          <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded font-mono font-bold">
            HIGH PAYOUT
          </span>
        </div>

        {/* Reels Frame */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full bg-slate-950 border-4 border-yellow-500/60 p-4 sm:p-6 rounded-2xl shadow-inner mb-6">
          {reels.map((symbolIdx, colIdx) => {
            const item = SYMBOLS[symbolIdx];
            return (
              <div
                key={colIdx}
                className={`h-28 sm:h-36 rounded-2xl bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border-2 border-yellow-500/30 flex flex-col items-center justify-center p-2 shadow-2xl transition-transform ${
                  spinning ? 'scale-95 blur-[1px]' : 'scale-100'
                }`}
              >
                <div className="text-4xl sm:text-6xl animate-in zoom-in duration-100 drop-shadow-lg">
                  {item.symbol}
                </div>
                <div className="text-[10px] sm:text-xs font-bold text-yellow-300 font-mono mt-1">
                  {item.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* Win Banner */}
        <div className="h-14 mb-4 flex items-center justify-center">
          {winResult ? (
            winResult.isWin ? (
              <div className="px-6 py-2 rounded-2xl bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-sm uppercase tracking-wider border-2 border-yellow-200 shadow-xl animate-bounce flex items-center gap-2">
                <Trophy className="w-5 h-5 text-slate-950" />
                WINNER! +{winResult.payout.toLocaleString()} TOKENS ({winResult.multiplier}X)
              </div>
            ) : (
              <div className="px-4 py-1.5 rounded-xl bg-red-950/80 border border-red-600/50 text-red-200 text-xs font-bold font-mono">
                No match. Spin again!
              </div>
            )
          ) : (
            <div className="text-xs text-slate-500 font-mono uppercase tracking-widest">
              Ready to Spin
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
          <ChipSelector currentBet={betAmount} onSelectBet={setBetAmount} disabled={spinning} />

          <button
            onClick={spin}
            disabled={spinning}
            className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 shadow-xl shadow-yellow-950/50 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50 font-mono"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            {spinning ? 'SPINNING REELS...' : `SPIN SLOT ($${betAmount.toLocaleString()} TOKENS)`}
          </button>
        </div>
      </div>

      {/* Paytable Grid */}
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">
          SBET77 Slot Multipliers Paytable
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {SYMBOLS.map((s) => (
            <div key={s.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-lg">{s.symbol}</span>
              <div>
                <div className="font-bold text-white leading-tight">{s.name}</div>
                <div className="text-yellow-400 font-mono font-bold">{s.multiplier}x Multiplier</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
