import React, { useState, useEffect, useRef } from 'react';
import { useCasino } from '../../context/CasinoContext';
import { sound } from '../../utils/sound';
import ChipSelector from './ChipSelector';
import confetti from 'canvas-confetti';
import { Plane, Play, LogOut, Flame, Sparkles } from 'lucide-react';

export default function Aviamaster() {
  const { recordGameBet, currentUser } = useCasino();
  const [betAmount, setBetAmount] = useState<number>(1000);
  const [gameState, setGameState] = useState<'idle' | 'flying' | 'cashed_out' | 'crashed'>('idle');
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [crashMultiplier, setCrashMultiplier] = useState<number>(2.0);
  const [cashedOutAt, setCashedOutAt] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const startFlight = () => {
    if (gameState === 'flying') return;
    if (currentUser.balance < betAmount) {
      alert('Insufficient tokens! Request tokens from Admin.');
      return;
    }

    // Determine crash point with 1/50 probability
    let targetCrash: number;
    const isWinRoll = !currentUser.forceLoss && Math.random() < (1 / 50);

    if (isWinRoll) {
      // 1/50 High flight multiplier
      targetCrash = 2.5 + Math.random() * 47.5; // (2.5x - 50.0x)
    } else {
      // Immediate crash (1.01x - 1.05x)
      targetCrash = 1.01 + Math.random() * 0.04;
    }

    setCrashMultiplier(targetCrash);
    setMultiplier(1.0);
    setGameState('flying');
    setCashedOutAt(null);
    sound.playChip();
  };

  const cashOut = () => {
    if (gameState !== 'flying') return;

    const currentMult = multiplier;
    const payout = Math.floor(betAmount * currentMult);

    setGameState('cashed_out');
    setCashedOutAt(currentMult);

    recordGameBet('aviamaster', betAmount, payout, currentMult, `Cashed out at ${currentMult.toFixed(2)}x Altitude`);
    sound.playWin();

    if (currentMult >= 5.0) {
      confetti();
    }
  };

  useEffect(() => {
    if (gameState !== 'flying') return;

    let startTime = Date.now();
    let currentVal = 1.0;

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      currentVal = parseFloat((1.0 + Math.pow(elapsed, 1.6) * 0.15).toFixed(2));

      if (currentVal >= crashMultiplier) {
        clearInterval(interval);
        setMultiplier(crashMultiplier);
        setGameState('crashed');

        if (gameState !== 'cashed_out') {
          recordGameBet('aviamaster', betAmount, 0, 0, `Plane crashed at ${crashMultiplier.toFixed(2)}x`);
          sound.playExplosion();
        }
      } else {
        setMultiplier(currentVal);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [gameState, crashMultiplier]);

  // Canvas Flight Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 600);
    let height = (canvas.height = 300);

    ctx.clearRect(0, 0, width, height);

    // Background sky gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(1, '#111827');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (gameState === 'flying' || gameState === 'cashed_out' || gameState === 'crashed') {
      const progress = Math.min(1, (multiplier - 1) / (crashMultiplier + 1));
      const planeX = 40 + progress * (width - 120);
      const planeY = height - 40 - Math.pow(progress, 0.8) * (height - 100);

      // Trailing flight curve
      ctx.beginPath();
      ctx.moveTo(40, height - 40);
      ctx.quadraticCurveTo(width * 0.4, height - 40, planeX, planeY);
      ctx.strokeStyle = gameState === 'crashed' ? '#ef4444' : '#eab308';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Plane icon
      ctx.save();
      ctx.translate(planeX, planeY);
      ctx.rotate(-Math.PI / 8);

      if (gameState === 'crashed') {
        ctx.fillStyle = '#ef4444';
        ctx.font = '28px sans-serif';
        ctx.fillText('💥', -14, 10);
      } else {
        ctx.fillStyle = '#facc15';
        ctx.font = '24px sans-serif';
        ctx.fillText('✈️', -12, 8);
      }
      ctx.restore();
    }
  }, [multiplier, gameState, crashMultiplier]);

  return (
    <div id="aviamaster-game" className="flex flex-col items-center max-w-4xl mx-auto w-full space-y-5 p-2 sm:p-4">
      <div className="w-full text-center space-y-1">
        <h2 className="text-2xl font-black text-yellow-300 tracking-wider flex items-center justify-center gap-2 font-mono">
          <Plane className="w-6 h-6 text-yellow-400 animate-pulse" />
          SBET77 AVIAMASTER CRASH FLIGHT
        </h2>
        <p className="text-xs text-slate-400">Cash out before the jet crashes to claim multiplier earnings!</p>
      </div>

      {/* Flight Canvas Box */}
      <div className="w-full bg-slate-950 border-4 border-yellow-500/50 rounded-3xl p-4 shadow-2xl relative overflow-hidden flex flex-col items-center">
        {/* Realtime Multiplier Overlay */}
        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20 text-center">
          <div
            className={`text-5xl sm:text-7xl font-black font-mono tracking-tight drop-shadow-xl ${
              gameState === 'crashed'
                ? 'text-red-500 animate-bounce'
                : gameState === 'cashed_out'
                ? 'text-emerald-400'
                : 'text-yellow-400'
            }`}
          >
            {multiplier.toFixed(2)}x
          </div>

          {gameState === 'crashed' && (
            <div className="text-xs font-black text-red-400 uppercase tracking-widest bg-red-950/80 px-4 py-1 rounded-full border border-red-500/50 mt-2">
              CRASHED AT {crashMultiplier.toFixed(2)}X!
            </div>
          )}

          {gameState === 'cashed_out' && cashedOutAt && (
            <div className="text-xs font-black text-emerald-300 uppercase tracking-widest bg-emerald-950/80 px-4 py-1 rounded-full border border-emerald-500/50 mt-2">
              CASHED OUT AT {cashedOutAt.toFixed(2)}X! (+
              {Math.floor(betAmount * cashedOutAt).toLocaleString()} TOKENS)
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="w-full h-[280px] sm:h-[320px] rounded-2xl block z-10" />

        {/* Flight Controls Bar */}
        <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 mt-4 space-y-3 z-20">
          {gameState === 'flying' ? (
            <button
              onClick={cashOut}
              className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-xl shadow-emerald-950/50 flex items-center justify-center gap-2 transition-transform active:scale-95 font-mono"
            >
              <LogOut className="w-6 h-6" />
              CASH OUT NOW (+{Math.floor(betAmount * multiplier).toLocaleString()} TOKENS)
            </button>
          ) : (
            <div className="space-y-3">
              <ChipSelector currentBet={betAmount} onSelectBet={setBetAmount} />

              <button
                onClick={startFlight}
                className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 shadow-xl shadow-yellow-950/50 flex items-center justify-center gap-2 transition-transform active:scale-95 font-mono"
              >
                <Play className="w-6 h-6 fill-slate-950" />
                LAUNCH JET (${betAmount.toLocaleString()} TOKENS)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
