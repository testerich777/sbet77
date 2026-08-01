import React, { useState } from 'react';
import { useCasino } from '../../context/CasinoContext';
import { sound } from '../../utils/sound';
import ChipSelector from './ChipSelector';
import confetti from 'canvas-confetti';
import { Play, Sparkles, Trophy } from 'lucide-react';

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

type BetType = 'red' | 'black' | 'even' | 'odd' | '1-18' | '19-36' | 'single';

export default function Roulette() {
  const { recordGameBet, currentUser } = useCasino();
  const [betAmount, setBetAmount] = useState<number>(500);
  const [betType, setBetType] = useState<BetType>('red');
  const [selectedNumber, setSelectedNumber] = useState<number>(7);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const [result, setResult] = useState<{ isWin: boolean; payout: number; multiplier: number } | null>(null);

  const spinWheel = () => {
    if (spinning) return;
    if (currentUser.balance < betAmount) {
      alert('Insufficient tokens! Request tokens from Admin.');
      return;
    }

    setSpinning(true);
    setWinningNumber(null);
    setResult(null);

    let counter = 0;
    const interval = setInterval(() => {
      sound.playSlotTick();
      setWinningNumber(Math.floor(Math.random() * 37));
      counter++;

      if (counter > 20) {
        clearInterval(interval);

        let finalNum: number;

        // 10/25 randomized win probability
        const isWinRoll = !currentUser.forceLoss && Math.random() < (10 / 25);

        if (!isWinRoll) {
          // Force loss result
          if (betType === 'red') finalNum = 2; // Black 2
          else if (betType === 'black') finalNum = 1; // Red 1
          else if (betType === 'even') finalNum = 3; // Odd 3
          else if (betType === 'odd') finalNum = 4; // Even 4
          else if (betType === '1-18') finalNum = 20;
          else if (betType === '19-36') finalNum = 10;
          else finalNum = (selectedNumber + 1) % 37;
        } else {
          // Force winning number
          if (betType === 'single') finalNum = selectedNumber;
          else if (betType === 'red') finalNum = RED_NUMBERS[0];
          else if (betType === 'black') finalNum = 2;
          else if (betType === 'even') finalNum = 4;
          else if (betType === 'odd') finalNum = 3;
          else if (betType === '1-18') finalNum = 5;
          else finalNum = 25;
        }

        setWinningNumber(finalNum);
        setSpinning(false);

        // Check win conditions
        let isWin = false;
        let mult = 0;

        const isRed = RED_NUMBERS.includes(finalNum);
        const isEven = finalNum !== 0 && finalNum % 2 === 0;

        if (betType === 'single' && finalNum === selectedNumber) {
          isWin = true;
          mult = 36;
        } else if (betType === 'red' && isRed) {
          isWin = true;
          mult = 2;
        } else if (betType === 'black' && !isRed && finalNum !== 0) {
          isWin = true;
          mult = 2;
        } else if (betType === 'even' && isEven) {
          isWin = true;
          mult = 2;
        } else if (betType === 'odd' && !isEven && finalNum !== 0) {
          isWin = true;
          mult = 2;
        } else if (betType === '1-18' && finalNum >= 1 && finalNum <= 18) {
          isWin = true;
          mult = 2;
        } else if (betType === '19-36' && finalNum >= 19 && finalNum <= 36) {
          isWin = true;
          mult = 2;
        }

        const payout = isWin ? betAmount * mult : 0;
        setResult({ isWin, payout, multiplier: mult });

        if (isWin && !currentUser.forceLoss) {
          recordGameBet('roulette', betAmount, payout, mult, `Roulette Win on ${finalNum}`);
          sound.playWin();
          if (mult >= 36) confetti();
        } else {
          recordGameBet('roulette', betAmount, 0, 0, `Roulette Loss on ${finalNum}`);
        }
      }
    }, 80);
  };

  return (
    <div id="roulette-game" className="flex flex-col items-center max-w-4xl mx-auto w-full space-y-5 p-2 sm:p-4">
      <div className="w-full text-center space-y-1">
        <h2 className="text-2xl font-black text-yellow-300 tracking-wider flex items-center justify-center gap-2 font-mono">
          <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
          SBET77 EUROPEAN ROULETTE
        </h2>
        <p className="text-xs text-slate-400">Bet Red/Black (2x) or Straight Number (36x Multiplier)!</p>
      </div>

      {/* Wheel Display Box */}
      <div className="w-full bg-gradient-to-b from-slate-900 via-emerald-950 to-slate-950 border-4 border-yellow-500/50 rounded-3xl p-6 shadow-2xl relative flex flex-col items-center">
        {/* Animated Number Circle */}
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-slate-950 border-4 border-yellow-500 flex flex-col items-center justify-center shadow-2xl my-4">
          <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">Winning Slot</div>
          <div
            className={`text-4xl sm:text-5xl font-black font-mono my-1 ${
              winningNumber === null
                ? 'text-slate-600'
                : winningNumber === 0
                ? 'text-emerald-400'
                : RED_NUMBERS.includes(winningNumber)
                ? 'text-red-500'
                : 'text-slate-200'
            }`}
          >
            {winningNumber !== null ? winningNumber : '?'}
          </div>
          <div className="text-[10px] font-bold text-yellow-400 uppercase font-mono">
            {winningNumber !== null
              ? winningNumber === 0
                ? 'GREEN ZERO'
                : RED_NUMBERS.includes(winningNumber)
                ? 'RED'
                : 'BLACK'
              : 'READY TO SPIN'}
          </div>
        </div>

        {/* Win Banner */}
        <div className="h-10 mb-4 flex items-center justify-center">
          {result && (
            <div
              className={`px-6 py-2 rounded-xl font-black text-xs uppercase tracking-wider ${
                result.isWin
                  ? 'bg-yellow-500 text-slate-950'
                  : 'bg-red-950 text-red-200 border border-red-600/50'
              }`}
            >
              {result.isWin ? `WINNER! +${result.payout.toLocaleString()} TOKENS (${result.multiplier}X)` : 'NO WIN'}
            </div>
          )}
        </div>

        {/* Betting Types Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full max-w-xl mb-4">
          {[
            { id: 'red', label: 'RED (2X)', color: 'bg-red-600 hover:bg-red-500' },
            { id: 'black', label: 'BLACK (2X)', color: 'bg-slate-800 hover:bg-slate-700' },
            { id: 'even', label: 'EVEN (2X)', color: 'bg-purple-900 hover:bg-purple-800' },
            { id: 'odd', label: 'ODD (2X)', color: 'bg-purple-900 hover:bg-purple-800' },
            { id: '1-18', label: '1 - 18 (2X)', color: 'bg-blue-900 hover:bg-blue-800' },
            { id: '19-36', label: '19 - 36 (2X)', color: 'bg-blue-900 hover:bg-blue-800' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setBetType(item.id as BetType)}
              className={`py-2.5 px-3 rounded-xl font-bold text-xs text-white border transition-all ${item.color} ${
                betType === item.id ? 'border-yellow-400 ring-2 ring-yellow-400/50' : 'border-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Straight Number Picker */}
        <div className="w-full max-w-xl p-3 bg-slate-950 rounded-xl border border-slate-800 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase font-mono">Or Bet Straight Number (36x):</span>
            <button
              onClick={() => setBetType('single')}
              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                betType === 'single' ? 'bg-yellow-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              Select Number #{selectedNumber}
            </button>
          </div>
          <div className="grid grid-cols-12 gap-1 max-h-24 overflow-y-auto">
            {Array.from({ length: 37 }).map((_, n) => (
              <button
                key={n}
                onClick={() => {
                  setSelectedNumber(n);
                  setBetType('single');
                }}
                className={`py-1 rounded font-mono font-bold text-[10px] ${
                  n === 0
                    ? 'bg-emerald-600 text-white'
                    : RED_NUMBERS.includes(n)
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-800 text-slate-200'
                } ${selectedNumber === n && betType === 'single' ? 'ring-2 ring-yellow-400' : ''}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Action Bar */}
        <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
          <ChipSelector currentBet={betAmount} onSelectBet={setBetAmount} disabled={spinning} />

          <button
            onClick={spinWheel}
            disabled={spinning}
            className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 text-slate-950 shadow-xl flex items-center justify-center gap-2 font-mono"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            {spinning ? 'SPINNING ROULETTE WHEEL...' : `SPIN ROULETTE ($${betAmount.toLocaleString()} TOKENS)`}
          </button>
        </div>
      </div>
    </div>
  );
}
