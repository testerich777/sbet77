import React from 'react';
import { sound } from '../../utils/sound';

interface ChipSelectorProps {
  currentBet: number;
  onSelectBet: (amount: number) => void;
  disabled?: boolean;
}

const CHIP_VALUES = [50, 100, 500, 1000, 5000, 25000];

export default function ChipSelector({ currentBet, onSelectBet, disabled }: ChipSelectorProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-2">
      <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-full text-center">
        Select Chip Bet Amount
      </span>
      {CHIP_VALUES.map((value) => {
        const isSelected = currentBet === value;
        return (
          <button
            key={value}
            disabled={disabled}
            onClick={() => {
              sound.playChip();
              onSelectBet(value);
            }}
            className={`relative group px-3.5 py-2 rounded-full font-black text-xs transition-all transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${
              isSelected
                ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-yellow-600 text-slate-950 scale-110 shadow-lg shadow-amber-500/40 border-2 border-yellow-200'
                : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/30'
            }`}
          >
            <span className="flex items-center gap-1 font-mono">
              ${value >= 1000 ? `${value / 1000}k` : value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
