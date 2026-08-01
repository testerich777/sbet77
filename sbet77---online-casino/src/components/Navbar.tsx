import React, { useState } from 'react';
import { useCasino, ADMIN_EMAIL } from '../context/CasinoContext';
import {
  Coins,
  ShieldAlert,
  Volume2,
  VolumeX,
  History,
  User,
  PlusCircle,
  Crown,
  Sparkles,
  LogOut,
  Flame,
  KeyRound,
} from 'lucide-react';
import UserLoginModal from './UserLoginModal';
import TokenRequestModal from './TokenRequestModal';
import BetHistoryModal from './BetHistoryModal';
import AdminPanel from './AdminPanel';

export default function Navbar() {
  const { currentUser, isAdmin, soundEnabled, toggleSound, tokenRequests, logout } = useCasino();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const pendingRequestsCount = tokenRequests.filter((r) => r.status === 'pending').length;

  return (
    <>
      <header id="sbet77-navbar" className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-lg border-b border-yellow-500/30 px-3 sm:px-6 py-3 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* SBET77 Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-yellow-500 via-amber-400 to-red-600 p-0.5 shadow-lg shadow-yellow-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Crown className="w-6 h-6 text-yellow-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-widest bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent uppercase font-mono">
                  SBET77
                </h1>
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-red-500" /> OFFICIAL
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                <span>Online Casino Simulator</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </p>
            </div>
          </div>

          {/* User Status & Action Bar */}
          <div className="flex items-center flex-wrap gap-2 sm:gap-3">
            {/* Tokens Balance Chip */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-yellow-500/40 shadow-inner">
              <Coins className="w-5 h-5 text-yellow-400 animate-bounce" />
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-bold text-slate-400 leading-none tracking-wider">
                  Token Balance
                </span>
                <span className="text-base font-black text-yellow-300 font-mono tracking-wide leading-tight">
                  {currentUser.balance.toLocaleString()} <span className="text-xs text-yellow-500 font-normal">TOKENS</span>
                </span>
              </div>
            </div>

            {/* Token Request Button */}
            {!isAdmin && (
              <button
                id="request-tokens-btn"
                onClick={() => setShowRequestModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 transition-all hover:scale-105 active:scale-95"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                Request Tokens
              </button>
            )}

            {/* Exclusive Admin Control Panel Button */}
            {isAdmin && (
              <button
                id="admin-control-btn"
                onClick={() => setShowAdminPanel(true)}
                className="relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/50 border border-purple-400/40 transition-all hover:scale-105 active:scale-95"
              >
                <ShieldAlert className="w-4 h-4 text-yellow-300 animate-pulse" />
                <span>Admin Control</span>
                {pendingRequestsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-bounce shadow-md">
                    {pendingRequestsCount}
                  </span>
                )}
              </button>
            )}

            {/* Bet History Log */}
            <button
              id="bet-history-btn"
              onClick={() => setShowHistoryModal(true)}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
              title="Bet History"
            >
              <History className="w-4.5 h-4.5" />
            </button>

            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={toggleSound}
              className={`p-2.5 rounded-xl border transition-colors ${
                soundEnabled
                  ? 'bg-slate-900 border-slate-800 text-yellow-400'
                  : 'bg-slate-900 border-red-900/50 text-slate-600'
              }`}
              title={soundEnabled ? 'Mute SFX' : 'Unmute SFX'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Login / Register Account / Logout Button */}
            {currentUser.email ? (
              <div className="flex items-center gap-1.5">
                <button
                  id="user-account-btn"
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-yellow-500/30 transition-all text-left group"
                >
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg bg-slate-950 object-cover border border-yellow-500/40"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-200 group-hover:text-yellow-300 transition-colors flex items-center gap-1">
                      {currentUser.name}
                      {isAdmin && <Sparkles className="w-3 h-3 text-yellow-400" />}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[110px] font-mono">
                      {currentUser.email}
                    </span>
                  </div>
                </button>
                <button
                  onClick={() => {
                    logout();
                  }}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-red-950/80 border border-slate-800 text-slate-400 hover:text-red-300 transition-colors"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 shadow-lg hover:scale-105 transition-transform"
              >
                <User className="w-4 h-4" /> Sign Up / Log In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modals */}
      {showLoginModal && <UserLoginModal onClose={() => setShowLoginModal(false)} />}
      {showRequestModal && <TokenRequestModal onClose={() => setShowRequestModal(false)} />}
      {showHistoryModal && <BetHistoryModal onClose={() => setShowHistoryModal(false)} />}
      {showAdminPanel && <AdminPanel onClose={() => setShowAdminPanel(false)} />}
    </>
  );
}
