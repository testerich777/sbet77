import React, { useState } from 'react';
import { useCasino, ADMIN_EMAIL } from '../context/CasinoContext';
import {
  ShieldAlert,
  X,
  Users,
  Coins,
  Inbox,
  BarChart3,
  Ban,
  Trash2,
  CheckCircle,
  XCircle,
  Sparkles,
  Search,
  Lock,
  Zap,
  Flame,
  KeyRound,
} from 'lucide-react';

export const ADMIN_PIN = '8899';

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const {
    users,
    currentUser,
    isAdmin,
    tokenRequests,
    betHistories,
    adminAddTokens,
    adminDecreaseTokens,
    adminSetBalance,
    adminToggleBan,
    adminToggleForceLoss,
    adminDeleteUser,
    adminApproveTokenRequest,
    adminRejectTokenRequest,
  } = useCasino();

  const [activeTab, setActiveTab] = useState<'users' | 'requests' | 'mint' | 'stats'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWinnerId, setSelectedWinnerId] = useState(users[0]?.id || '');
  const [mintAmount, setMintAmount] = useState<number>(50000);
  const [mintReason, setMintReason] = useState('Winner Payout Bonus');
  const [customBalanceInput, setCustomBalanceInput] = useState<Record<string, string>>({});

  const [pinInput, setPinInput] = useState('');
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [pinError, setPinError] = useState('');

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
        <div className="max-w-md w-full bg-slate-900 border border-red-500/50 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-red-400 uppercase tracking-wider">ADMIN ACCESS RESTRICTED</h2>
          <p className="text-xs text-slate-300">
            Only <strong className="text-yellow-300 font-mono">{ADMIN_EMAIL}</strong> has master authority to add/decrease tokens, force account losses, take down accounts, or manage winners.
          </p>
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 font-mono">
            Current Email: <span className="text-white">{currentUser.email}</span>
          </div>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
          >
            Close Panel
          </button>
        </div>
      </div>
    );
  }

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setIsPinVerified(true);
      setPinError('');
    } else {
      setPinError('Incorrect Admin PIN! Please try again.');
    }
  };

  if (!isPinVerified) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
        <div className="relative max-w-md w-full bg-slate-900 border border-purple-500/50 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-5">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center shrink-0">
              <KeyRound className="w-6 h-6 text-yellow-300 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white uppercase tracking-wider">ADMIN CONTROL PIN</h2>
              <p className="text-xs text-slate-400">Security PIN required to access Master Controls</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
            Welcome <strong className="text-yellow-300 font-mono">{ADMIN_EMAIL}</strong>. Please enter the secret Admin Security PIN to unlock control features.
          </p>

          <form onSubmit={handleVerifyPin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Admin Security PIN
              </label>
              <input
                type="password"
                maxLength={8}
                required
                autoFocus
                placeholder="Enter Secret PIN"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-500 focus:outline-none text-center text-lg font-mono tracking-widest text-yellow-300"
              />
            </div>

            {pinError && (
              <p className="text-xs text-red-400 font-semibold text-center bg-red-950/40 border border-red-500/30 p-2.5 rounded-xl">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider bg-gradient-to-r from-purple-600 via-indigo-500 to-yellow-500 text-slate-950 hover:from-purple-500 hover:to-yellow-400 shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" /> Verify PIN & Unlock Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingRequests = tokenRequests.filter((r) => r.status === 'pending');

  const handleMintToWinner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWinnerId || mintAmount <= 0) return;
    adminAddTokens(selectedWinnerId, mintAmount);
    alert(`Successfully granted ${mintAmount.toLocaleString()} tokens to winner!`);
  };

  const handleSetExactBalance = (userId: string) => {
    const val = Number(customBalanceInput[userId]);
    if (isNaN(val) || val < 0) return;
    adminSetBalance(userId, val);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl h-[90vh] rounded-2xl bg-slate-900 border border-purple-500/40 p-5 shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-500 to-yellow-500 p-0.5 shadow-lg shadow-purple-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-yellow-300 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white uppercase tracking-wider font-mono">
                  SBET77 MASTER ADMIN CONTROL
                </h2>
                <span className="text-[10px] bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 px-2 py-0.5 rounded-full font-mono font-bold">
                  {ADMIN_EMAIL}
                </span>
              </div>
              <p className="text-xs text-purple-300/80">
                Exclusive Token Minting, Force Account Losses, Takedowns & Winner Management
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 mb-4">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'users'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" /> Manage Accounts ({users.length})
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'requests'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Inbox className="w-4 h-4" /> Refuel Requests Inbox
            {pendingRequests.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-bounce">
                {pendingRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('mint')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'mint'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-yellow-300" /> Grant Tokens to Winners
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'stats'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> House Statistics
          </button>
        </div>

        {/* Tab 1: User Accounts Management & Rigging */}
        {activeTab === 'users' && (
          <div className="flex-1 flex flex-col min-h-0 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Search by name or email address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {filteredUsers.map((u) => {
                const isRootAdmin = u.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

                return (
                  <div
                    key={u.id}
                    className={`p-4 rounded-xl border transition-all ${
                      u.isBanned
                        ? 'bg-red-950/20 border-red-500/50 opacity-80'
                        : isRootAdmin
                        ? 'bg-purple-950/40 border-purple-500/60 shadow-lg'
                        : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatarUrl}
                          alt={u.name}
                          className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-white">{u.name}</span>
                            {isRootAdmin && (
                              <span className="text-[10px] bg-yellow-500/20 text-yellow-300 font-mono px-2 py-0.5 rounded border border-yellow-500/40 font-bold flex items-center gap-1">
                                <Flame className="w-3 h-3 text-red-500" /> MASTER ADMIN
                              </span>
                            )}
                            {u.isBanned && (
                              <span className="text-[10px] bg-red-500/20 text-red-400 font-mono px-2 py-0.5 rounded border border-red-500/40 font-bold">
                                TAKEN DOWN / SUSPENDED
                              </span>
                            )}
                            {u.forceLoss && (
                              <span className="text-[10px] bg-orange-500/20 text-orange-300 font-mono px-2 py-0.5 rounded border border-orange-500/40 font-bold flex items-center gap-1">
                                <Zap className="w-3 h-3 text-orange-400" /> RIGGED FORCE LOSS
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">{u.email}</div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] uppercase text-slate-400 font-semibold">Token Balance</div>
                        <div className="text-lg font-black text-yellow-400 font-mono">
                          {u.balance.toLocaleString()} <span className="text-xs text-yellow-600 font-normal">TOKENS</span>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Controls Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-3 border-t border-slate-800/80 text-xs">
                      {/* Add Tokens */}
                      <div className="flex items-center gap-1 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 font-semibold text-[10px]">Add:</span>
                        <button
                          onClick={() => adminAddTokens(u.id, 1000)}
                          className="flex-1 py-1 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60 font-bold text-[10px]"
                        >
                          +1k
                        </button>
                        <button
                          onClick={() => adminAddTokens(u.id, 10000)}
                          className="flex-1 py-1 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60 font-bold text-[10px]"
                        >
                          +10k
                        </button>
                        <button
                          onClick={() => adminAddTokens(u.id, 100000)}
                          className="flex-1 py-1 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60 font-bold text-[10px]"
                        >
                          +100k
                        </button>
                      </div>

                      {/* Sub Tokens */}
                      <div className="flex items-center gap-1 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 font-semibold text-[10px]">Sub:</span>
                        <button
                          onClick={() => adminDecreaseTokens(u.id, 1000)}
                          className="flex-1 py-1 rounded bg-red-950 hover:bg-red-900 text-red-300 border border-red-800/60 font-bold text-[10px]"
                        >
                          -1k
                        </button>
                        <button
                          onClick={() => adminDecreaseTokens(u.id, 10000)}
                          className="flex-1 py-1 rounded bg-red-950 hover:bg-red-900 text-red-300 border border-red-800/60 font-bold text-[10px]"
                        >
                          -10k
                        </button>
                        <button
                          onClick={() => adminDecreaseTokens(u.id, 100000)}
                          className="flex-1 py-1 rounded bg-red-950 hover:bg-red-900 text-red-300 border border-red-800/60 font-bold text-[10px]"
                        >
                          -100k
                        </button>
                      </div>

                      {/* Set Exact Balance */}
                      <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                        <input
                          type="number"
                          placeholder="Exact balance..."
                          value={customBalanceInput[u.id] || ''}
                          onChange={(e) =>
                            setCustomBalanceInput({ ...customBalanceInput, [u.id]: e.target.value })
                          }
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] text-white font-mono"
                        />
                        <button
                          onClick={() => handleSetExactBalance(u.id)}
                          className="px-2 py-1 bg-purple-900 hover:bg-purple-800 text-purple-200 rounded font-bold text-[11px]"
                        >
                          Set
                        </button>
                      </div>

                      {/* Force Loss & Takedown Actions */}
                      {!isRootAdmin ? (
                        <div className="flex items-center justify-end gap-1.5 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                          {/* Force Loss Toggle */}
                          <button
                            onClick={() => adminToggleForceLoss(u.id)}
                            className={`px-2 py-1 rounded border font-bold text-[10px] flex items-center gap-1 transition-colors ${
                              u.forceLoss
                                ? 'bg-orange-600 text-white border-orange-400'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                            }`}
                            title="Force this account to lose in all games"
                          >
                            <Zap className="w-3 h-3" />
                            {u.forceLoss ? 'Loss Enabled' : 'Force Loss'}
                          </button>

                          {/* Take Down / Ban */}
                          <button
                            onClick={() => adminToggleBan(u.id)}
                            className={`p-1.5 rounded border transition-colors ${
                              u.isBanned
                                ? 'bg-emerald-900/60 border-emerald-700 text-emerald-300'
                                : 'bg-red-900/60 border-red-700 text-red-300'
                            }`}
                            title={u.isBanned ? 'Reactivate Account' : 'Take Down Account'}
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Account */}
                          <button
                            onClick={() => adminDeleteUser(u.id)}
                            className="p-1.5 rounded bg-slate-800 border border-slate-700 text-slate-400 hover:text-red-400"
                            title="Delete Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center bg-slate-900 p-1.5 rounded-lg border border-slate-800 text-[10px] text-yellow-400 font-bold">
                          Root Owner Protected
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Token Requests Inbox */}
        {activeTab === 'requests' && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {tokenRequests.length === 0 ? (
              <div className="text-center py-16 text-slate-500">No token requests in queue.</div>
            ) : (
              tokenRequests.map((req) => (
                <div
                  key={req.id}
                  className={`p-4 rounded-xl border transition-all ${
                    req.status === 'pending'
                      ? 'bg-slate-950 border-yellow-500/40 shadow-lg shadow-yellow-950/20'
                      : 'bg-slate-950/50 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{req.userName}</span>
                        <span className="text-xs text-slate-400 font-mono">({req.userEmail})</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 italic">"{req.reason}"</p>
                      <div className="text-[10px] text-slate-500 mt-1">
                        {new Date(req.timestamp).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-[10px] uppercase text-slate-400">Request Amount</div>
                        <div className="text-base font-black text-yellow-400 font-mono">
                          +{req.requestedAmount.toLocaleString()} TOKENS
                        </div>
                      </div>

                      {req.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => adminApproveTokenRequest(req.id)}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-1 shadow-md"
                          >
                            <CheckCircle className="w-4 h-4" /> Approve & Grant
                          </button>
                          <button
                            onClick={() => adminRejectTokenRequest(req.id)}
                            className="px-3 py-2 bg-red-900 hover:bg-red-800 text-red-200 rounded-xl font-bold text-xs flex items-center gap-1"
                          >
                            <XCircle className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`text-xs font-bold uppercase px-3 py-1 rounded-lg ${
                            req.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {req.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Direct Token Minting to Winners */}
        {activeTab === 'mint' && (
          <div className="flex-1 overflow-y-auto pr-1">
            <form
              onSubmit={handleMintToWinner}
              className="max-w-xl mx-auto space-y-4 p-6 bg-slate-950 border border-purple-500/40 rounded-2xl shadow-xl"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <Sparkles className="w-6 h-6 text-yellow-400" />
                <div>
                  <h3 className="text-base font-bold text-white">Direct Token Minting for Winners</h3>
                  <p className="text-xs text-slate-400">
                    Only <strong className="text-yellow-300 font-mono">{ADMIN_EMAIL}</strong> can add tokens directly to any winner's account.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Select Winner Account
                </label>
                <select
                  value={selectedWinnerId}
                  onChange={(e) => setSelectedWinnerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none font-mono"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email}) - Current: {u.balance.toLocaleString()} TOKENS
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Token Amount to Grant
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[25000, 50000, 100000, 250000, 500000, 1000000].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setMintAmount(preset)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold border ${
                        mintAmount === preset
                          ? 'bg-yellow-500/20 border-yellow-500 text-yellow-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      +{preset.toLocaleString()}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  value={mintAmount}
                  onChange={(e) => setMintAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Grant Note / Description
                </label>
                <input
                  type="text"
                  value={mintReason}
                  onChange={(e) => setMintReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl font-extrabold text-xs bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 shadow-lg shadow-yellow-950/50 flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <Coins className="w-4 h-4" />
                Mint {mintAmount.toLocaleString()} Tokens to Winner Account
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: House Stats */}
        {activeTab === 'stats' && (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs uppercase text-slate-400">Total Registered Users</div>
                <div className="text-2xl font-black text-white">{users.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs uppercase text-slate-400">Total Games Logged</div>
                <div className="text-2xl font-black text-yellow-400">{betHistories.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs uppercase text-slate-400">Tokens Circulating</div>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  {users.reduce((acc, u) => acc + u.balance, 0).toLocaleString()}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs uppercase text-slate-400">Pending Refuel Requests</div>
                <div className="text-2xl font-black text-purple-400">{pendingRequests.length}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <h4 className="text-xs uppercase font-bold text-slate-400 mb-3">SBET77 Owner Security Protocols</h4>
              <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside">
                <li>
                  Root Admin Email: <strong className="text-yellow-300 font-mono">{ADMIN_EMAIL}</strong>
                </li>
                <li>Only logins matching this email address are granted administrative token and user control.</li>
                <li>Force loss toggles instantly affect live games for targeted user accounts.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
