import React, { useState } from 'react';
import { useCasino, ADMIN_EMAIL } from '../context/CasinoContext';
import { X, Coins, Send, CheckCircle2 } from 'lucide-react';

export default function TokenRequestModal({ onClose }: { onClose: () => void }) {
  const { submitTokenRequest, currentUser } = useCasino();
  const [amount, setAmount] = useState<number>(5000);
  const [reason, setReason] = useState<string>('Won big in Blackjack, need refuel!');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;
    submitTokenRequest(amount, reason);
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-500/40 p-6 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Request Tokens from Admin</h2>
            <p className="text-xs text-slate-400">Sent directly to Admin ({ADMIN_EMAIL})</p>
          </div>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-white">Request Submitted!</h3>
            <p className="text-xs text-slate-300">
              Admin (<strong className="text-amber-300 font-mono">{ADMIN_EMAIL}</strong>) has received your request for {amount.toLocaleString()} tokens.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Requested Token Amount
              </label>
              <div className="grid grid-cols-3 gap-2 mb-2">
                {[1000, 5000, 10000, 25000, 50000, 100000].map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => setAmount(preset)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors ${
                      amount === preset
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                    }`}
                  >
                    +{preset.toLocaleString()}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="100"
                max="1000000"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 focus:outline-none text-sm text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Note / Reason for Admin
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 focus:outline-none text-xs text-white"
                placeholder="Reason..."
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Requesting User:</span>
                <span className="text-white font-mono">{currentUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span>Target Admin:</span>
                <span className="text-amber-400 font-mono">{ADMIN_EMAIL}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Send className="w-4 h-4" />
              Send Token Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
