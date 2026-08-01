import React, { useState } from 'react';
import { useCasino } from '../../context/CasinoContext';
import { sound } from '../../utils/sound';
import ChipSelector from './ChipSelector';
import confetti from 'canvas-confetti';
import { Bomb, Gem, Play, LogOut, Flame } from 'lucide-react';

export default function Mines() {
  const { recordGameBet, currentUser } = useCasino();
  const [betAmount, setBetAmount] = useState<number>(1000);
  const [mineCount, setMineCount] = useState<number>(3);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'cashed_out' | 'busted'>('idle');
  const [minePositions, setMinePositions] = useState<number[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>(Array(25).fill(false));
  const [gemsFound, setGemsFound] = useState<number>(0);

  const calculateCurrentMultiplier = (gems: number) => {
    if (gems === 0) return 1.0;
    return parseFloat((1.0 + gems * 0.45 + (mineCount / 25) * gems).toFixed(2));
  };

  const startMinefield = () => {
    if (currentUser.balance < betAmount) {
      alert('Insufficient tokens! Request tokens from Admin.');
      return;
    }

    // Generate Mines
    const mines: number[] = [];

    // Force Loss set by aintlife9@gmail.com
    if (currentUser.forceLoss) {
      // Put mines on all tiles except 1-2
      for (let i = 0; i < 23; i++) mines.push(i);
    } else {
      while (mines.length < mineCount) {
        const r = Math.floor(Math.random() * 25);
        if (!mines.includes(r)) mines.push(r);
      }
    }

    setMinePositions(mines);
    setRevealed(Array(25).fill(false));
    setGemsFound(0);
    setGameState('playing');
    sound.playChip();
  };

  const revealTile = (index: number) => {
    if (gameState !== 'playing' || revealed[index]) return;

    const newRevealed = [...revealed];
    newRevealed[index] = true;
    setRevealed(newRevealed);

    const isSafePick = !currentUser.forceLoss && Math.random() < (1 / 50);

    if (minePositions.includes(index) || !isSafePick) {
      // Hit a bomb
      setGameState('busted');
      setRevealed(Array(25).fill(true)); // reveal all
      recordGameBet('mines', betAmount, 0, 0, `Hit mine on tile ${index + 1}`);
      sound.playExplosion();
    } else {
      // Found a gem
      const nextGems = gemsFound + 1;
      setGemsFound(nextGems);
      sound.playChip();

      // Check if all safe tiles cleared
      if (nextGems === 25 - mineCount) {
        const finalMult = calculateCurrentMultiplier(nextGems);
        const payout = Math.floor(betAmount * finalMult);
        setGameState('cashed_out');
        recordGameBet('mines', betAmount, payout, finalMult, 'Cleared entire minefield!');
        sound.playJackpot();
        confetti();
      }
    }
  };

  const cashOutMines = () => {
    if (gameState !== 'playing' || gemsFound === 0) return;

    const mult = calculateCurrentMultiplier(gemsFound);
    const payout = Math.floor(betAmount * mult);

    setGameState('cashed_out');
    setRevealed(Array(25).fill(true));

    recordGameBet('mines', betAmount, payout, mult, `Cashed out ${gemsFound} gems at ${mult}x`);
    sound.playWin();

    if (mult >= 5.0) confetti();
  };

  const currentMult = calculateCurrentMultiplier(gemsFound);

  return (
    <div id="mines-game" className="flex flex-col items-center max-w-4xl mx-auto w-full space-y-5 p-2 sm:p-4">
      <div className="w-full text-center space-y-1">
        <h2 className="text-2xl font-black text-yellow-300 tracking-wider flex items-center justify-center gap-2 font-mono">
          <Bomb className="w-6 h-6 text-red-500 animate-pulse" />
          SBET77 MINES (CASH OR EXPLODE)
        </h2>
        <p className="text-xs text-slate-400">Uncover gems & cash out before detonating a mine!</p>
      </div>

      <div className="w-full bg-slate-950 border-4 border-yellow-500/50 rounded-3xl p-6 shadow-2xl relative flex flex-col items-center">
        {/* Realtime Stats Bar */}
        <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 mb-6 flex flex-wrap items-center justify-between gap-2 px-6">
          <div className="flex items-center gap-2">
            <Gem className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-slate-300 font-mono">
              Gems Found: <strong className="text-emerald-400 font-black">{gemsFound}</strong> / {25 - mineCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase font-mono">Current Multiplier:</span>
            <span className="text-lg font-black text-yellow-400 font-mono">{currentMult}x</span>
          </div>
        </div>

        {/* 5x5 Minefield Grid */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3 w-full max-w-md aspect-square mb-6">
          {Array.from({ length: 25 }).map((_, idx) => {
            const isRev = revealed[idx];
            const isBomb = minePositions.includes(idx);

            return (
              <button
                key={idx}
                onClick={() => revealTile(idx)}
                disabled={gameState !== 'playing' || isRev}
                className={`w-full h-full rounded-2xl border-2 flex items-center justify-center text-2xl font-bold transition-all transform active:scale-95 shadow-xl ${
                  isRev
                    ? isBomb
                      ? 'bg-red-600 border-red-400 text-white animate-bounce'
                      : 'bg-emerald-950 border-emerald-500 text-emerald-300'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-700'
                }`}
              >
                {isRev ? (
                  isBomb ? (
                    <Bomb className="w-6 h-6 text-white" />
                  ) : (
                    <Gem className="w-6 h-6 text-emerald-400" />
                  )
                ) : (
                  <span className="text-xs text-slate-700 font-mono">?</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          {gameState === 'playing' ? (
            <button
              onClick={cashOutMines}
              disabled={gemsFound === 0}
              className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 text-slate-950 shadow-xl flex items-center justify-center gap-2 font-mono disabled:opacity-50"
            >
              <LogOut className="w-5 h-5" />
              CASH OUT NOW (+{Math.floor(betAmount * currentMult).toLocaleString()} TOKENS)
            </button>
          ) : (
            <div className="space-y-3">
              {/* Mine selector */}
              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase font-mono">Select Mine Count:</span>
                <div className="flex gap-2">
                  {[1, 3, 5, 10].map((num) => (
                    <button
                      key={num}
                      onClick={() => setMineCount(num)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold font-mono ${
                        mineCount === num ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      {num} {num === 1 ? 'Mine' : 'Mines'}
                    </button>
                  ))}
                </div>
              </div>

              <ChipSelector currentBet={betAmount} onSelectBet={setBetAmount} />

              <button
                onClick={startMinefield}
                className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 text-slate-950 shadow-xl flex items-center justify-center gap-2 font-mono"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                START MINEFIELD (${betAmount.toLocaleString()} TOKENS)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
