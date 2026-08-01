import React, { useState } from 'react';
import { useCasino } from '../../context/CasinoContext';
import { PlayingCard } from '../../types';
import { sound } from '../../utils/sound';
import ChipSelector from './ChipSelector';
import confetti from 'canvas-confetti';
import { RotateCcw, Play, Hand, ShieldCheck, Sparkles, AlertTriangle } from 'lucide-react';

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

function calculateHandScore(cards: PlayingCard[]): { total: number; isSoft: boolean } {
  let score = 0;
  let aces = 0;

  for (const card of cards) {
    if (card.value === 1) {
      aces++;
      score += 11;
    } else if (card.value >= 10) {
      score += 10;
    } else {
      score += card.value;
    }
  }

  while (score > 21 && aces > 0) {
    score -= 10;
    aces--;
  }

  return { total: score, isSoft: aces > 0 };
}

function getCardLabel(value: number): string {
  if (value === 1) return 'A';
  if (value === 11) return 'J';
  if (value === 12) return 'Q';
  if (value === 13) return 'K';
  return value.toString();
}

export default function Blackjack() {
  const { recordGameBet, currentUser } = useCasino();
  const [betAmount, setBetAmount] = useState<number>(500);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [dealerHand, setDealerHand] = useState<PlayingCard[]>([]);
  const [playerHand, setPlayerHand] = useState<PlayingCard[]>([]);
  const [hideDealerCard, setHideDealerCard] = useState<boolean>(true);
  const [gameResult, setGameResult] = useState<{ message: string; type: 'win' | 'loss' | 'push'; payout: number } | null>(null);

  const startNewGame = () => {
    if (currentUser.balance < betAmount) {
      alert('Insufficient tokens! Request tokens from Admin.');
      return;
    }

    const newDeck = createDeck();
    const p1 = newDeck.pop()!;
    const d1 = newDeck.pop()!;
    const p2 = newDeck.pop()!;
    const d2 = newDeck.pop()!;

    sound.playCardFlip();

    const pHand = [p1, p2];
    const dHand = [d1, d2];

    setDeck(newDeck);
    setPlayerHand(pHand);
    setDealerHand(dHand);
    setHideDealerCard(true);
    setGameResult(null);

    const playerScore = calculateHandScore(pHand);
    const dealerScore = calculateHandScore(dHand);

    if (playerScore.total === 21 && !currentUser.forceLoss) {
      setHideDealerCard(false);
      setGameState('ended');
      if (dealerScore.total === 21) {
        setGameResult({ message: 'Push! Both have Natural Blackjack!', type: 'push', payout: betAmount });
        recordGameBet('blackjack', betAmount, betAmount, 1, 'Natural Blackjack Push');
      } else {
        const payout = Math.floor(betAmount * 2.5);
        setGameResult({ message: 'BLACKJACK 3:2 Payout!', type: 'win', payout });
        recordGameBet('blackjack', betAmount, payout, 2.5, 'Natural Blackjack Win (3:2)');
        sound.playJackpot();
        confetti();
      }
    } else {
      setGameState('playing');
    }
  };

  const hit = () => {
    if (gameState !== 'playing' || deck.length === 0) return;

    sound.playCardFlip();
    const nextDeck = [...deck];

    // If forceLoss is active, draw a card that forces player > 21
    let newCard: PlayingCard;
    if (currentUser.forceLoss) {
      const currentScore = calculateHandScore(playerHand).total;
      const bustMin = 22 - currentScore;
      const highIndex = nextDeck.findIndex((c) => (c.value >= 10 ? 10 : c.value) >= bustMin);
      if (highIndex !== -1) {
        newCard = nextDeck.splice(highIndex, 1)[0];
      } else {
        newCard = nextDeck.pop()!;
      }
    } else {
      newCard = nextDeck.pop()!;
    }

    const newHand = [...playerHand, newCard];
    setDeck(nextDeck);
    setPlayerHand(newHand);

    const score = calculateHandScore(newHand);
    if (score.total > 21) {
      setHideDealerCard(false);
      setGameState('ended');
      setGameResult({ message: 'BUST! Over 21.', type: 'loss', payout: 0 });
      recordGameBet('blackjack', betAmount, 0, 0, 'Player Bust');
      sound.playExplosion();
    }
  };

  const stand = () => {
    if (gameState !== 'playing') return;

    setHideDealerCard(false);
    let currentDeck = [...deck];
    let currentDealerHand = [...dealerHand];

    sound.playCardFlip();

    const playerScore = calculateHandScore(playerHand).total;

    const isWinRoll = !currentUser.forceLoss && Math.random() < (10 / 20);

    // If forceLoss or failed win roll, give dealer cards to beat player without busting
    if (!isWinRoll) {
      currentDealerHand = [
        { suit: 'spades', value: 10, id: 'forced-1' },
        { suit: 'hearts', value: 10, id: 'forced-2' },
      ];
      if (playerScore >= 20) {
        currentDealerHand.push({ suit: 'diamonds', value: 1, id: 'forced-ace' });
      }
    } else {
      while (calculateHandScore(currentDealerHand).total < 17) {
        if (currentDeck.length === 0) break;
        currentDealerHand.push(currentDeck.pop()!);
      }
    }

    setDealerHand(currentDealerHand);
    setGameState('ended');

    const dealerScore = calculateHandScore(currentDealerHand).total;

    if (dealerScore > 21 && !currentUser.forceLoss) {
      const payout = betAmount * 2;
      setGameResult({ message: 'Dealer Busts! You Win!', type: 'win', payout });
      recordGameBet('blackjack', betAmount, payout, 2, 'Dealer Bust');
      sound.playWin();
      confetti();
    } else if (playerScore > dealerScore && !currentUser.forceLoss) {
      const payout = betAmount * 2;
      setGameResult({ message: 'You Win!', type: 'win', payout });
      recordGameBet('blackjack', betAmount, payout, 2, `Player ${playerScore} vs Dealer ${dealerScore}`);
      sound.playWin();
      confetti();
    } else if (playerScore < dealerScore || currentUser.forceLoss) {
      setGameResult({ message: 'Dealer Wins.', type: 'loss', payout: 0 });
      recordGameBet('blackjack', betAmount, 0, 0, `Dealer ${dealerScore} vs Player ${playerScore}`);
    } else {
      setGameResult({ message: 'Push / Tie!', type: 'push', payout: betAmount });
      recordGameBet('blackjack', betAmount, betAmount, 1, 'Push Tie');
    }
  };

  const playerScore = calculateHandScore(playerHand);
  const dealerScore = calculateHandScore(
    hideDealerCard && dealerHand.length > 0 ? [dealerHand[0]] : dealerHand
  );

  return (
    <div id="blackjack-game" className="flex flex-col items-center max-w-4xl mx-auto w-full space-y-5 p-2 sm:p-4">
      {/* Table Header */}
      <div className="w-full text-center space-y-1">
        <h2 className="text-2xl font-black text-yellow-300 tracking-wider flex items-center justify-center gap-2 font-mono">
          <ShieldCheck className="w-6 h-6 text-yellow-400" />
          SBET77 ROYAL BLACKJACK 3:2
        </h2>
        <p className="text-xs text-slate-400">Dealer stands on 17 • Natural Blackjack pays 3 to 2</p>
      </div>

      {/* Felt Playing Table */}
      <div className="w-full min-h-[360px] rounded-3xl bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 border-4 border-yellow-600/40 p-6 shadow-2xl relative flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

        {/* Dealer Side */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">Dealer Hand</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-yellow-300">
              {hideDealerCard ? `${dealerScore.total} + ?` : dealerScore.total}
            </span>
          </div>

          <div className="flex items-center justify-center gap-3 min-h-[110px]">
            {dealerHand.map((card, idx) => {
              const isHidden = idx === 1 && hideDealerCard;
              return (
                <div
                  key={card.id}
                  className={`w-16 h-24 sm:w-20 sm:h-28 rounded-xl shadow-xl flex flex-col justify-between p-2 font-bold text-sm transition-all transform hover:-translate-y-1 ${
                    isHidden
                      ? 'bg-gradient-to-br from-indigo-900 to-purple-950 border-2 border-yellow-400/50 flex items-center justify-center'
                      : 'bg-slate-100 border-2 border-slate-300 text-slate-900'
                  }`}
                >
                  {isHidden ? (
                    <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
                  ) : (
                    <>
                      <div className={`text-left text-xs font-mono leading-none ${SUIT_COLORS[card.suit]}`}>
                        {getCardLabel(card.value)}
                        <div>{SUIT_SYMBOLS[card.suit]}</div>
                      </div>
                      <div className={`text-center text-xl ${SUIT_COLORS[card.suit]}`}>
                        {SUIT_SYMBOLS[card.suit]}
                      </div>
                      <div className={`text-right text-xs font-mono leading-none rotate-180 ${SUIT_COLORS[card.suit]}`}>
                        {getCardLabel(card.value)}
                        <div>{SUIT_SYMBOLS[card.suit]}</div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Banner */}
        <div className="relative z-10 my-4 text-center">
          {gameResult ? (
            <div
              className={`inline-block px-6 py-3 rounded-2xl border shadow-2xl animate-in zoom-in-95 duration-200 ${
                gameResult.type === 'win'
                  ? 'bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 border-yellow-200 font-extrabold'
                  : gameResult.type === 'push'
                  ? 'bg-slate-900 text-yellow-300 border-yellow-500/50 font-bold'
                  : 'bg-red-950 text-red-200 border-red-600/50 font-bold'
              }`}
            >
              <div className="text-base uppercase tracking-wider">{gameResult.message}</div>
              {gameResult.payout > 0 && (
                <div className="text-xs font-mono mt-0.5">Payout: +{gameResult.payout.toLocaleString()} TOKENS</div>
              )}
            </div>
          ) : (
            <div className="text-emerald-300/40 font-serif italic text-xs tracking-widest uppercase">
              {gameState === 'playing' ? 'Select HIT or STAND' : 'Place your bet & deal'}
            </div>
          )}
        </div>

        {/* Player Side */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="flex items-center justify-center gap-3 min-h-[110px] mb-2">
            {playerHand.map((card) => (
              <div
                key={card.id}
                className="w-16 h-24 sm:w-20 sm:h-28 rounded-xl bg-slate-100 border-2 border-slate-300 text-slate-900 shadow-xl flex flex-col justify-between p-2 font-bold text-sm transition-all transform hover:-translate-y-1"
              >
                <div className={`text-left text-xs font-mono leading-none ${SUIT_COLORS[card.suit]}`}>
                  {getCardLabel(card.value)}
                  <div>{SUIT_SYMBOLS[card.suit]}</div>
                </div>
                <div className={`text-center text-xl ${SUIT_COLORS[card.suit]}`}>
                  {SUIT_SYMBOLS[card.suit]}
                </div>
                <div className={`text-right text-xs font-mono leading-none rotate-180 ${SUIT_COLORS[card.suit]}`}>
                  {getCardLabel(card.value)}
                  <div>{SUIT_SYMBOLS[card.suit]}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">Your Hand</span>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-yellow-300">
              Score: {playerScore.total}
            </span>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        {gameState === 'idle' || gameState === 'ended' ? (
          <div className="space-y-3">
            <ChipSelector currentBet={betAmount} onSelectBet={setBetAmount} />

            <button
              onClick={startNewGame}
              className="w-full py-3.5 px-6 rounded-xl font-black text-sm bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 shadow-xl shadow-yellow-950/50 flex items-center justify-center gap-2 transition-transform active:scale-95 font-mono"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              {gameState === 'ended' ? 'DEAL AGAIN' : 'DEAL HAND'} (${betAmount.toLocaleString()} TOKENS)
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={hit}
              className="py-3 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center gap-1.5 transition-transform active:scale-95"
            >
              <Hand className="w-4 h-4" /> HIT
            </button>
            <button
              onClick={stand}
              className="py-3 px-4 rounded-xl font-bold text-xs bg-red-600 hover:bg-red-500 text-white shadow-lg flex items-center justify-center gap-1.5 transition-transform active:scale-95"
            >
              <RotateCcw className="w-4 h-4" /> STAND
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
