export type GameType = 'blackjack' | 'slots' | 'aviamaster' | 'poker' | 'roulette' | 'mines';

export interface UserAccount {
  id: string;
  email: string;
  password?: string;
  name: string;
  balance: number;
  isAdmin: boolean;
  isBanned: boolean;
  forceLoss: boolean; // Rigged loss toggle set by aintlife9@gmail.com
  avatarUrl: string;
  createdAt: number;
  totalWon: number;
  totalLost: number;
  gamesPlayed: number;
}

export interface BetHistory {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  game: GameType;
  betAmount: number;
  payoutAmount: number;
  multiplier: number;
  isWin: boolean;
  timestamp: number;
  details?: string;
}

export interface TokenRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  requestedAmount: number;
  reason: string;
  timestamp: number;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PlayingCard {
  suit: 'spades' | 'hearts' | 'diamonds' | 'clubs';
  value: number; // 1 (Ace) - 13 (King)
  id: string;
}
