import { PlayingCard } from '../types';

export interface PokerResult {
  rank: number; // 0 (High Card) to 9 (Royal Flush)
  handName: string;
  payoutMultiplier: number;
}

export function evaluatePokerHand(cards: PlayingCard[]): PokerResult {
  if (cards.length < 5) {
    return { rank: 0, handName: 'High Card', payoutMultiplier: 0 };
  }

  // Sort by card value ascending (Ace=1, King=13)
  const sorted = [...cards].sort((a, b) => a.value - b.value);
  const values = sorted.map((c) => c.value);
  const suits = sorted.map((c) => c.suit);

  const isFlush = suits.every((s) => s === suits[0]);

  // Check straight (handle Ace high 10,11,12,13,1 or 1,2,3,4,5)
  let isStraight = false;
  if (
    values[4] - values[0] === 4 &&
    new Set(values).size === 5
  ) {
    isStraight = true;
  } else if (
    values[0] === 1 &&
    values[1] === 10 &&
    values[2] === 11 &&
    values[3] === 12 &&
    values[4] === 13
  ) {
    isStraight = true;
  }

  // Value counts
  const counts: Record<number, number> = {};
  values.forEach((v) => {
    counts[v] = (counts[v] || 0) + 1;
  });

  const countArray = Object.values(counts).sort((a, b) => b - a);

  // Royal Flush
  if (
    isFlush &&
    isStraight &&
    values[0] === 1 &&
    values[1] === 10 &&
    values[2] === 11 &&
    values[3] === 12 &&
    values[4] === 13
  ) {
    return { rank: 9, handName: 'Royal Flush', payoutMultiplier: 250 };
  }

  // Straight Flush
  if (isFlush && isStraight) {
    return { rank: 8, handName: 'Straight Flush', payoutMultiplier: 50 };
  }

  // Four of a Kind
  if (countArray[0] === 4) {
    return { rank: 7, handName: 'Four of a Kind', payoutMultiplier: 25 };
  }

  // Full House
  if (countArray[0] === 3 && countArray[1] === 2) {
    return { rank: 6, handName: 'Full House', payoutMultiplier: 9 };
  }

  // Flush
  if (isFlush) {
    return { rank: 5, handName: 'Flush', payoutMultiplier: 6 };
  }

  // Straight
  if (isStraight) {
    return { rank: 4, handName: 'Straight', payoutMultiplier: 4 };
  }

  // Three of a Kind
  if (countArray[0] === 3) {
    return { rank: 3, handName: 'Three of a Kind', payoutMultiplier: 3 };
  }

  // Two Pair
  if (countArray[0] === 2 && countArray[1] === 2) {
    return { rank: 2, handName: 'Two Pair', payoutMultiplier: 2 };
  }

  // Jacks or Better Pair (Pair of Jacks=11, Queens=12, Kings=13, Aces=1)
  if (countArray[0] === 2) {
    const pairValue = Number(
      Object.keys(counts).find((k) => counts[Number(k)] === 2)
    );
    if (pairValue === 1 || pairValue >= 11) {
      return { rank: 1, handName: 'Jacks or Better', payoutMultiplier: 1 };
    }
    return { rank: 0.5, handName: 'Low Pair', payoutMultiplier: 0 };
  }

  return { rank: 0, handName: 'High Card', payoutMultiplier: 0 };
}
