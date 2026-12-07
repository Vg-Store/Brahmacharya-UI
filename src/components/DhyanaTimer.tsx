import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Check, Plus, Minus } from 'lucide-react';
import { playTempleGong } from '../utils/audio';

interface DhyanaTimerProps {
  loggedMinutes: number;
  completed: boolean;
  onUpdateDhyana: (minutes: number, isComplete: boolean) => void;
}

export const DhyanaTimer: React.FC<DhyanaTimerProps> = ({
  loggedMinutes,
  onUpdateDhyana,
}) => {
  const [customInput, setCustomInput] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [justLogged, setJustLogged] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAddSession = (mins: number) => {
    playTempleGong(432, 2.8);
    const newTotal = loggedMinutes + mins;
    onUpdateDhyana(newTotal, newTotal >= 48);
    setJustLogged(`+${mins} min session added (Total: ${newTotal} min)`);
    setTimeout(() => setJustLogged(null), 2500);
  };

  const handleSubtractMinutes = (mins: number) => {
    const next = Math.max(0, loggedMinutes - mins);
    onUpdateDhyana(next, next >= 48);
  };

  const handleSetCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      handleAddSession(parsed);
      setShowInput(false);
      setCustomInput('');
    }
  };

  const handleConfirmReset = () => {
    onUpdateDhyana(0, false);
    setConfirmReset(false);
  };

  const isGoalMet = loggedMinutes >= 48;

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-stone-800 pb-3">
        <div>
          <span className="text-xs text-amber-400 font-medium block font-mono">
            Dhyana Sadhana · Siddhasana
          </span>
          <h3 className="font-display text-lg font-bold text-stone-100">
            Meditation in Siddhasana
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          {isGoalMet && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Goal Met (≥ 48m)</span>
            </span>
          )}
          <button
            onClick={() => setConfirmReset(true)}
            disabled={loggedMinutes === 0}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-stone-800 text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            title="Reset minutes to 0"
            aria-label="Reset minutes to 0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="p-3 bg-stone-950 border border-amber-700/50 rounded-xl flex items-center justify-between gap-3 text-xs">
          <span className="text-stone-200">Reset today’s Dhyana log to 0 minutes?</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmReset}
              className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-semibold cursor-pointer"
            >
              Confirm Reset
            </button>
          </div>
        </div>
      )}

      <p className="text-xs text-stone-400">
        Goal: at least <strong className="text-stone-200">48 minutes</strong> daily in Siddhasana (can be completed in one sitting or split across morning &amp; evening sessions).
      </p>

      {/* Main Status & Multi-Session Logger */}
      <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="text-center sm:text-left space-y-1">
          <span className="text-xs text-stone-400 font-mono block">
            Logged Today
          </span>
          <div className="flex items-baseline justify-center sm:justify-start gap-2">
            <span className="font-mono tabular-nums text-4xl md:text-5xl font-extrabold text-amber-300">
              {loggedMinutes}
            </span>
            <span className="font-display text-base md:text-lg font-semibold text-stone-300 tabular-nums">
              / 48 Min
            </span>
          </div>
          <p className="text-xs text-stone-400 font-mono tabular-nums">
            {isGoalMet
              ? '48-Minute Daily Target Fulfilled'
              : `${48 - loggedMinutes} min remaining to complete 48m goal`}
          </p>
        </div>

        {/* Multi-Session Action Buttons */}
        <div className="flex flex-col gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAddSession(48)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 active:scale-95 text-stone-950 font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>+ 48m Full</span>
            </button>

            <button
              onClick={() => handleAddSession(24)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/80 active:scale-95 text-stone-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
              title="Add 24 minutes (Half Muhurta) for split sessions"
            >
              <Plus className="w-4 h-4" />
              <span>+ 24m Half</span>
            </button>
          </div>

          {/* Quick Adjustments */}
          <div className="flex items-center gap-2 justify-center">
            <button
              onClick={() => handleAddSession(15)}
              className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-stone-300 hover:text-amber-300 text-xs font-mono transition-colors cursor-pointer"
            >
              +15m
            </button>
            <button
              onClick={() => handleSubtractMinutes(12)}
              disabled={loggedMinutes === 0}
              className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:pointer-events-none text-xs flex items-center gap-1 transition-colors cursor-pointer"
              title="Undo 12 minutes"
            >
              <Minus className="w-3 h-3" />
              <span>12m</span>
            </button>
            <button
              onClick={() => setShowInput(!showInput)}
              className="text-xs text-stone-400 hover:text-stone-200 underline px-2 py-1 cursor-pointer"
            >
              Custom
            </button>
          </div>
        </div>
      </div>

      {showInput && (
        <form onSubmit={handleSetCustom} className="p-3 bg-stone-950 rounded-xl border border-stone-800 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-stone-400">Add session minutes:</span>
          <input
            type="number"
            min="1"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="e.g. 30"
            className="w-24 bg-stone-900 border border-stone-700 text-amber-300 font-mono tabular-nums text-center px-2 py-1.5 rounded focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded cursor-pointer"
          >
            Add Session
          </button>
          <button
            type="button"
            onClick={() => setShowInput(false)}
            className="text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {justLogged && (
        <div className="p-2.5 bg-emerald-950/80 border border-emerald-600/50 rounded-xl text-center text-xs text-emerald-300 flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{justLogged}</span>
        </div>
      )}
    </div>
  );
};
