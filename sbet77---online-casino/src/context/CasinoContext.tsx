import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserAccount, BetHistory, TokenRequest, GameType } from '../types';
import { sound } from '../utils/sound';

export const ADMIN_EMAIL = 'aintlife9@gmail.com';
export const ADMIN_PASSWORD = 'banteng1689';

interface CasinoContextType {
  users: UserAccount[];
  currentUser: UserAccount;
  isAdmin: boolean;
  betHistories: BetHistory[];
  tokenRequests: TokenRequest[];
  soundEnabled: boolean;
  toggleSound: () => void;
  switchUser: (email: string) => void;
  signUpUser: (email: string, name: string, password?: string) => { success: boolean; message: string; user?: UserAccount };
  loginUser: (email: string, password?: string) => { success: boolean; message: string; user?: UserAccount };
  logout: () => void;
  updateUserBalance: (amountDelta: number) => void;
  recordGameBet: (
    game: GameType,
    betAmount: number,
    payoutAmount: number,
    multiplier: number,
    details?: string
  ) => boolean;
  // Admin Methods (Only executable or effective if current user is aintlife9@gmail.com)
  adminAddTokens: (userId: string, amount: number) => void;
  adminDecreaseTokens: (userId: string, amount: number) => void;
  adminSetBalance: (userId: string, newBalance: number) => void;
  adminToggleBan: (userId: string) => void;
  adminToggleForceLoss: (userId: string) => void;
  adminDeleteUser: (userId: string) => void;
  adminApproveTokenRequest: (requestId: string) => void;
  adminRejectTokenRequest: (requestId: string) => void;
  submitTokenRequest: (amount: number, reason: string) => void;
  clearAllHistory: () => void;
}

const INITIAL_USERS: UserAccount[] = [
  {
    id: 'user-admin',
    email: ADMIN_EMAIL,
    name: 'SBET77 Owner (aintlife9)',
    password: ADMIN_PASSWORD,
    balance: 10000000,
    isAdmin: true,
    isBanned: false,
    forceLoss: false,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    createdAt: Date.now() - 10000000,
    totalWon: 5000000,
    totalLost: 100000,
    gamesPlayed: 342,
  },
  {
    id: 'user-lucky',
    email: 'player1@sbet77.com',
    name: 'Vegas_King99',
    password: '123',
    balance: 0,
    isAdmin: false,
    isBanned: false,
    forceLoss: false,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    createdAt: Date.now() - 5000000,
    totalWon: 0,
    totalLost: 17500,
    gamesPlayed: 88,
  },
  {
    id: 'user-vip',
    email: 'highroller@sbet77.com',
    name: 'HighRoller_VIP',
    password: '123',
    balance: 0,
    isAdmin: false,
    isBanned: false,
    forceLoss: false,
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    createdAt: Date.now() - 2000000,
    totalWon: 0,
    totalLost: 43000,
    gamesPlayed: 150,
  },
];

const CasinoContext = createContext<CasinoContextType | undefined>(undefined);

export const CasinoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('sbet77_users');
    if (saved) {
      try {
        const parsed: UserAccount[] = JSON.parse(saved);
        const hasAdmin = parsed.some((u) => u.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
        if (!hasAdmin) {
          return [...parsed, INITIAL_USERS[0]];
        }
        return parsed.map((u) => {
          if (u.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            return { ...u, isAdmin: true, password: ADMIN_PASSWORD };
          }
          return { ...u, isAdmin: false };
        });
      } catch (e) {
        console.error('Failed to parse saved users:', e);
      }
    }
    return INITIAL_USERS;
  });

  const [currentEmail, setCurrentEmail] = useState<string>(() => {
    const saved = localStorage.getItem('sbet77_current_email');
    return saved !== null ? saved : '';
  });

  const [betHistories, setBetHistories] = useState<BetHistory[]>(() => {
    const saved = localStorage.getItem('sbet77_bets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse bets:', e);
      }
    }
    return [
      {
        id: 'bet-1',
        userId: 'user-lucky',
        userEmail: 'player1@sbet77.com',
        userName: 'Vegas_King99',
        game: 'blackjack',
        betAmount: 1000,
        payoutAmount: 2500,
        multiplier: 2.5,
        isWin: true,
        timestamp: Date.now() - 3600000,
        details: 'Blackjack payout 3:2',
      },
      {
        id: 'bet-2',
        userId: 'user-vip',
        userEmail: 'highroller@sbet77.com',
        userName: 'HighRoller_VIP',
        game: 'aviamaster',
        betAmount: 5000,
        payoutAmount: 21000,
        multiplier: 4.2,
        isWin: true,
        timestamp: Date.now() - 1800000,
        details: 'Cashed out at 4.20x flight multiplier',
      },
    ];
  });

  const [tokenRequests, setTokenRequests] = useState<TokenRequest[]>(() => {
    const saved = localStorage.getItem('sbet77_token_requests');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse token requests:', e);
      }
    }
    return [
      {
        id: 'req-1',
        userId: 'user-lucky',
        userEmail: 'player1@sbet77.com',
        userName: 'Vegas_King99',
        requestedAmount: 25000,
        reason: 'Ran out of tokens on Slots streak!',
        timestamp: Date.now() - 900000,
        status: 'pending',
      },
    ];
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('sbet77_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('sbet77_current_email', currentEmail);
  }, [currentEmail]);

  useEffect(() => {
    localStorage.setItem('sbet77_bets', JSON.stringify(betHistories));
  }, [betHistories]);

  useEffect(() => {
    localStorage.setItem('sbet77_token_requests', JSON.stringify(tokenRequests));
  }, [tokenRequests]);

  // Derive Current User object
  const foundUser = users.find((u) => u.email.toLowerCase() === currentEmail.toLowerCase());
  const currentUser: UserAccount = foundUser || {
    id: 'guest',
    email: '',
    name: 'Guest Player',
    password: '',
    balance: 0,
    isAdmin: false,
    isBanned: false,
    forceLoss: false,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=guest',
    createdAt: Date.now(),
    totalWon: 0,
    totalLost: 0,
    gamesPlayed: 0,
  };

  const isAdmin = currentEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() && currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.setEnabled(next);
  };

  const switchUser = (email: string) => {
    const normalized = email.trim().toLowerCase();
    let target = users.find((u) => u.email.toLowerCase() === normalized);
    if (!target) {
      target = {
        id: `user-${Date.now()}`,
        email: normalized,
        name: normalized.split('@')[0],
        balance: normalized === ADMIN_EMAIL.toLowerCase() ? 10000000 : 0,
        isAdmin: normalized === ADMIN_EMAIL.toLowerCase(),
        isBanned: false,
        forceLoss: false,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(normalized)}`,
        createdAt: Date.now(),
        totalWon: 0,
        totalLost: 0,
        gamesPlayed: 0,
      };
      setUsers((prev) => [...prev, target!]);
    }
    setCurrentEmail(target.email);
  };

  const signUpUser = (email: string, name: string, password?: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return { success: false, message: 'Please enter a valid email.' };

    const existing = users.find((u) => u.email.toLowerCase() === normalized);
    if (existing) {
      return { success: false, message: 'An account with this email already exists! Please log in.' };
    }

    const isAdminEmail = normalized === ADMIN_EMAIL.toLowerCase();

    const newUser: UserAccount = {
      id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: normalized,
      name: name.trim() || normalized.split('@')[0],
      password: password || '',
      balance: isAdminEmail ? 10000000 : 0, // Starting balance is 0 tokens for non-admins
      isAdmin: isAdminEmail,
      isBanned: false,
      forceLoss: false,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(normalized)}`,
      createdAt: Date.now(),
      totalWon: 0,
      totalLost: 0,
      gamesPlayed: 0,
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentEmail(newUser.email);
    sound.playWin();
    return { success: true, message: 'Account registered successfully! Starting balance is 0 tokens.', user: newUser };
  };

  const loginUser = (email: string, password?: string) => {
    const normalized = email.trim().toLowerCase();
    const target = users.find((u) => u.email.toLowerCase() === normalized);

    if (!target) {
      return { success: false, message: 'Account not found! Please sign up first.' };
    }

    if (target.isBanned) {
      return { success: false, message: 'Your account has been TAKEN DOWN / SUSPENDED by SBET77 Owner.' };
    }

    const expectedPassword = normalized === ADMIN_EMAIL.toLowerCase() ? ADMIN_PASSWORD : target.password;
    if (expectedPassword && password !== expectedPassword) {
      return { success: false, message: 'Incorrect password! Please try again.' };
    }

    setCurrentEmail(target.email);
    return { success: true, message: `Welcome back, ${target.name}!`, user: target };
  };

  const logout = () => {
    setCurrentEmail('');
    localStorage.removeItem('sbet77_current_email');
  };

  const updateUserBalance = (amountDelta: number) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return { ...u, balance: Math.max(0, u.balance + amountDelta) };
        }
        return u;
      })
    );
  };

  const recordGameBet = (
    game: GameType,
    betAmount: number,
    payoutAmount: number,
    multiplier: number,
    details?: string
  ): boolean => {
    if (currentUser.isBanned) {
      alert('Your account is currently TAKEN DOWN / SUSPENDED by SBET77 Owner.');
      return false;
    }

    if (currentUser.balance < betAmount) {
      alert('Insufficient SBET77 tokens! Request tokens from Owner (aintlife9@gmail.com).');
      return false;
    }

    const netChange = payoutAmount - betAmount;
    const isWin = payoutAmount > betAmount;

    // Update user stats
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            balance: Math.max(0, u.balance + netChange),
            totalWon: u.totalWon + (isWin ? payoutAmount : 0),
            totalLost: u.totalLost + (!isWin ? betAmount : 0),
            gamesPlayed: u.gamesPlayed + 1,
          };
        }
        return u;
      })
    );

    // Record bet entry
    const newBet: BetHistory = {
      id: `bet-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId: currentUser.id,
      userEmail: currentUser.email,
      userName: currentUser.name,
      game,
      betAmount,
      payoutAmount,
      multiplier,
      isWin,
      timestamp: Date.now(),
      details,
    };

    setBetHistories((prev) => [newBet, ...prev.slice(0, 199)]);

    return true;
  };

  // --- ADMIN ONLY METHODS (Strictly locked to aintlife9@gmail.com) ---
  const checkAdminPermission = (): boolean => {
    if (!isAdmin) {
      alert(`Access Denied! Only SBET77 Owner (${ADMIN_EMAIL}) has authority to grant tokens, alter balances, or take down accounts.`);
      return false;
    }
    return true;
  };

  const adminAddTokens = (userId: string, amount: number) => {
    if (!checkAdminPermission()) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            balance: u.balance + amount,
            totalWon: u.totalWon + amount,
          };
        }
        return u;
      })
    );
    sound.playWin();
  };

  const adminDecreaseTokens = (userId: string, amount: number) => {
    if (!checkAdminPermission()) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            balance: Math.max(0, u.balance - amount),
          };
        }
        return u;
      })
    );
  };

  const adminSetBalance = (userId: string, newBalance: number) => {
    if (!checkAdminPermission()) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            balance: Math.max(0, newBalance),
          };
        }
        return u;
      })
    );
  };

  const adminToggleBan = (userId: string) => {
    if (!checkAdminPermission()) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          if (u.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            alert('Cannot ban SBET77 Owner account!');
            return u;
          }
          return { ...u, isBanned: !u.isBanned };
        }
        return u;
      })
    );
  };

  const adminToggleForceLoss = (userId: string) => {
    if (!checkAdminPermission()) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          if (u.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            alert('Cannot rig Owner account!');
            return u;
          }
          const nextState = !u.forceLoss;
          alert(`Account ${u.name} (${u.email}) is now set to ${nextState ? 'FORCED LOSS / RIGGED LOSE' : 'NORMAL / FAIR PLAY'}.`);
          return { ...u, forceLoss: nextState };
        }
        return u;
      })
    );
  };

  const adminDeleteUser = (userId: string) => {
    if (!checkAdminPermission()) return;
    const target = users.find((u) => u.id === userId);
    if (target?.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      alert('Cannot delete SBET77 Owner account!');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const adminApproveTokenRequest = (requestId: string) => {
    if (!checkAdminPermission()) return;
    const req = tokenRequests.find((r) => r.id === requestId);
    if (!req || req.status !== 'pending') return;

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === req.userId || u.email.toLowerCase() === req.userEmail.toLowerCase()) {
          return { ...u, balance: u.balance + req.requestedAmount };
        }
        return u;
      })
    );

    setTokenRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'approved' } : r))
    );

    sound.playWin();
  };

  const adminRejectTokenRequest = (requestId: string) => {
    if (!checkAdminPermission()) return;
    setTokenRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    );
  };

  const submitTokenRequest = (amount: number, reason: string) => {
    const newReq: TokenRequest = {
      id: `req-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId: currentUser.id,
      userEmail: currentUser.email,
      userName: currentUser.name,
      requestedAmount: amount,
      reason,
      timestamp: Date.now(),
      status: 'pending',
    };
    setTokenRequests((prev) => [newReq, ...prev]);
    sound.playChip();
  };

  const clearAllHistory = () => {
    if (!checkAdminPermission()) return;
    setBetHistories([]);
  };

  return (
    <CasinoContext.Provider
      value={{
        users,
        currentUser,
        isAdmin,
        betHistories,
        tokenRequests,
        soundEnabled,
        toggleSound,
        switchUser,
        signUpUser,
        loginUser,
        logout,
        updateUserBalance,
        recordGameBet,
        adminAddTokens,
        adminDecreaseTokens,
        adminSetBalance,
        adminToggleBan,
        adminToggleForceLoss,
        adminDeleteUser,
        adminApproveTokenRequest,
        adminRejectTokenRequest,
        submitTokenRequest,
        clearAllHistory,
      }}
    >
      {children}
    </CasinoContext.Provider>
  );
};

export const useCasino = () => {
  const context = useContext(CasinoContext);
  if (!context) {
    throw new Error('useCasino must be used within a CasinoProvider');
  }
  return context;
};
