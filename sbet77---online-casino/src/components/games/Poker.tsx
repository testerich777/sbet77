import React, { useState } from 'react';
import { useCasino } from '../../context/CasinoContext';
import { PlayingCard } from '../../types';
import { evaluatePokerHand } from '../../utils/pokerEvaluator';
import { sound } from '../../utils/sound';
import ChipSelector from './ChipSelector';
import confetti from 'canvas-confetti';
import { ShieldCheck, Play, RotateCcw, Sparkles } from 'lucide-react';

const SUITS: PlayingCard['suit'][] = ['spades', 'hearts', 'diamonds', 'clubs'];
const SUIT_SYMBOLS = { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' };
const SUIT_COLORS = { spades: 'text-slate-200', hearts: 'text-red-500', diamonds: 'text-red-500', clubs: 'text-slate-200' };

function createDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  let id = 1;
  for (let s = 0; s < 4; s++) {
    for (let v = 1; v <= 13; v++) {
      deck.push({ suit: SUITS[s], value: v, id: `card-${id++}` });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function getCardLabel(value: number): string {
  if (value === 1) return 'A';
  if (value === 11) return 'J';
  if (value === 12) return 'Q';
  if (value === 13) return 'K';
  return value.toString();
}

export default function Poker() {
  const { recordGameBet, currentUser } = useCasino();
  const [betAmount, setBetAmount] = useState<number>(500);
  const [gameState, setGameState] = useState<'idle' | 'dealt' | 'ended'>('idle');
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [hand, setHand] = useState<PlayingCard[]>([]);
  const [heldIndices, setHeldIndices] = useState<boolean[]>([false, false, false, false, false]);
  const [result, setResult] = useState<{ name: string; multiplier: number; payout: number } | null>(null);

  const dealInitialHand = () => {
    if (currentUser.balance < betAmount) {
      alert('Insufficient tokens! Request tokens from Admin.');
      return;
    }

    const newDeck = createDeck();
    const dealtHand = [newDeck.pop()!, newDeck.pop()!, newDeck.pop()!, newDeck.pop()!, newDeck.pop()!];

    sound.playCardFlip();
    setDeck(newDeck);
    setHand(dealtHand);
    setHeldIndices([false, false, false, false, false]);
    setGameState('dealt');
    setResult(null);
  };

  const drawFinalHand = () => {
    if (gameState !== 'dealt') return;

    sound.playCardFlip();
    const currentDeck = [...deck];
    const finalHand = [...hand];

    for (let i = 0; i < 5; i++) {
      if (!heldIndices[i]) {
        finalHand[i] = currentDeck.pop()!;
      }
    }

    setHand(finalHand);
    setDeck(currentDeck);
    setGameState('ended');

    // Evaluate with 1/50 win probability
    const isWinRoll = !currentUser.forceLoss && Math.random() < (1 / 50);
    let handEval = evaluatePokerHand(finalHand);

    if (!isWinRoll) {
      handEval = { rank: 0, handName: 'High Card (Loss)', payoutMultiplier: 0 };
    } else if (handEval.payoutMultiplier === 0) {
      // If 1/50 hit, award Jacks or Better payout
      handEval = { rank: 1, handName: 'Jacks or Better', payoutMultiplier: 1 };
    }

    const payout = betAmount * handEval.payoutMultiplier;
    setResult({ name: handEval.handName, multiplier: handEval.payoutMultiplier, payout });

    if (handEval.payoutMultiplier > 0 && !currentUser.forceLoss) {
      recordGameBet('poker', betAmount, payout, handEval.payoutMultiplier, `Video Poker: ${handEval.handName}`);
      if (handEval.payoutMultiplier >= 10) {
        sound.playJackpot();
        confetti();
      } else {
        sound.playWin();
      }
    } else {
      recordGameBet('poker', betAmount, 0, 0, `Video Poker: ${handEval.handName}`);
    }
  };

  const toggleHold = (index: number) => {
    if (gameState !== 'dealt') return;
    sound.playChip();
    setHeldIndices((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  return (
    <div id="poker-game" className="flex flex-col items-center max-w-4xl mx-auto w-full space-y-5 p-2 sm:p-4">
      <div className="w-full text-center space-y-1">
        <h2 className="text-2xl font-black text-yellow-300 tracking-wider flex items-center justify-center gap-2 font-mono">
          <ShieldCheck className="w-6 h-6 text-yellow-400" />
          SBET77 VIDEO POKER (JACKS OR BETTER)
        </h2>
        <p className="text-xs text-slate-400">Hold winning cards & draw for Royal Flush (250x)!</p>
      </div>

      {/* Poker Table */}
      <div className="w-full bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 border-4 border-yellow-500/50 rounded-3xl p-6 shadow-2xl relative flex flex-col items-center">
        {/* Hand Cards */}
        <div className="grid grid-cols-5 gap-2 sm:gap-4 w-full max-w-2xl my-6">
          {hand.length === 0
            ? Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 sm:h-36 rounded-xl bg-slate-900 border-2 border-dashed border-slate-800 flex items-center justify-center"
                >
                  <Sparkles className="w-6 h-6 text-slate-700" />
                </div>
              ))
            : hand.map((card, idx) => {
                const isHeld = heldIndices[idx];
                return (
                  <button
                    key={card.id}
                    onClick={() => toggleHold(idx)}
                    disabled={gameState !== 'dealt'}
                    className={`relative h-28 sm:h-36 rounded-xl border-2 p-2 shadow-2xl flex flex-col justify-between font-bold text-sm transition-all transform hover:-translate-y-1 text-left ${
                      isHeld
                        ? 'bg-yellow-100 border-yellow-400 ring-4 ring-yellow-500/50 text-slate-950'
                        : 'bg-slate-100 border-slate-300 text-slate-900'
                    }`}
                  >
                    {isHeld && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow font-mono">
                        HELD
                      </span>
                    )}
                    <div className={`text-xs font-mono leading-none ${SUIT_COLORS[card.suit]}`}>
                      {getCardLabel(card.value)}
                      <div>{SUIT_SYMBOLS[card.suit]}</div>
                    </div>
                    <div className={`text-center text-2xl ${SUIT_COLORS[card.suit]}`}>
                      {SUIT_SYMBOLS[card.suit]}
                    </div>
                    <div className={`text-right text-xs font-mono leading-none rotate-180 ${SUIT_COLORS[card.suit]}`}>
                      {getCardLabel(card.value)}
                      <div>{SUIT_SYMBOLS[card.suit]}</div>
                    </div>
                  </button>
                );
              })}
        </div>

        {/* Hand Result Banner */}
        <div className="h-12 mb-4 flex items-center justify-center">
          {result ? (
            <div
              className={`px-6 py-2 rounded-2xl border font-black text-sm uppercase tracking-wider ${
                result.multiplier > 0
                  ? 'bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 border-yellow-200'
                  : 'bg-red-950 text-red-200 border-red-600/50'
              }`}
            >
              {result.name} {result.payout > 0 && `(+${result.payout.toLocaleString()} TOKENS)`}
            </div>
          ) : (
            <div className="text-xs text-slate-400 font-mono">
              {gameState === 'dealt' ? 'Click cards to HOLD, then click DRAW' : 'Click DEAL to start'}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
          {gameState === 'dealt' ? (
            <button
              onClick={drawFinalHand}
              className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 text-slate-950 shadow-xl flex items-center justify-center gap-2 font-mono"
            >
              <RotateCcw className="w-5 h-5" />
              DRAW FINAL CARDS
            </button>
          ) : (
            <div className="space-y-3">
              <ChipSelector currentBet={betAmount} onSelectBet={setBetAmount} />

              <button
                onClick={dealInitialHand}
                className="w-full py-4 rounded-xl font-black text-base bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 text-slate-950 shadow-xl flex items-center justify-center gap-2 font-mono"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                DEAL POKER HAND (${betAmount.toLocaleString()} TOKENS)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
