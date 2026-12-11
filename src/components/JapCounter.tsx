import React, { useState } from 'react';
import { Plus, Minus, RotateCcw, Volume2, VolumeX, CheckCircle } from 'lucide-react';
import { playTempleGong } from '../utils/audio';

interface JapCounterProps {
  count: number; // total chants
  malasCount?: number;
  onUpdateCount: (newTotalChants: number, newMalasCount: number) => void;
}

export const JapCounter: React.FC<JapCounterProps> = ({
  count,
  malasCount,
  onUpdateCount,
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [justAddedMala, setJustAddedMala] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Preserve total chants even when individual beads are logged via Urge Interceptor
  const derivedTotal = Math.max(count || 0, (malasCount || 0) * 108);
  const currentMalas = Math.floor(derivedTotal / 108);
  const extraBeads = derivedTotal % 108;

  const handleAddMala = () => {
    const nextTotalChants = derivedTotal + 108;
    const nextMalas = Math.floor(nextTotalChants / 108);
    onUpdateCount(nextTotalChants, nextMalas);

    if (soundEnabled) {
      playTempleGong(528, 3.2);
    }
    setJustAddedMala(true);
    setTimeout(() => setJustAddedMala(false), 2400);
  };

  const handleSubtractMala = () => {
    if (derivedTotal <= 0) return;
    const nextTotalChants = Math.max(0, derivedTotal - 108);
    onUpdateCount(nextTotalChants, Math.floor(nextTotalChants / 108));
  };

  const handleConfirmReset = () => {
    onUpdateCount(0, 0);
    setConfirmReset(false);
  };

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-lg">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-stone-800 pb-3">
        <div>
          <span className="text-xs text-amber-400 font-medium block font-mono">
            Naam Jap Sadhana · Mala Tracker
          </span>
          <h3 className="font-display text-lg font-bold text-stone-100">
            Om Batuk Bhairavaya Namah
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border text-xs transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-amber-950/60 border-amber-600/40 text-amber-300'
                : 'bg-stone-800 border-stone-700 text-stone-400'
            }`}
            title={soundEnabled ? 'Temple chime enabled' : 'Chime muted'}
            aria-label={soundEnabled ? 'Mute temple chime' : 'Enable temple chime'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setConfirmReset(true)}
            disabled={derivedTotal === 0}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-stone-800 text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            title="Reset Malas to 0"
            aria-label="Reset Malas to 0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="p-3 bg-stone-950 border border-amber-700/50 rounded-xl flex items-center justify-between gap-3 text-xs">
          <span className="text-stone-200">Reset today’s Mala count to 0?</span>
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

      {/* Sacred Mantra Focus Display */}
      <div className="text-center py-3 px-4 rounded-xl bg-stone-950/80 border border-amber-900/30">
        <p className="font-display text-xl md:text-2xl text-amber-300 tracking-wide font-semibold">
          ॐ बटुक भैरवाय नमः॥
        </p>
        <p className="text-xs text-stone-400 mt-1 font-serif-prose italic">
          "Om Batuk Bhairavaya Namah" · Fierce Protector of Brahmacharya, Destroyer of Fear &amp; Sensual Bondage
        </p>
      </div>

      {/* Mala Display & Primary Action */}
      <div className="bg-stone-950/90 border border-stone-800 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
        {/* Large Mala Count */}
        <div className="text-center sm:text-left space-y-1">
          <span className="text-xs text-stone-400 font-mono block">
            Completed Today
          </span>
          <div className="flex items-baseline justify-center sm:justify-start gap-2">
            <span className="font-mono tabular-nums text-4xl md:text-5xl font-extrabold text-amber-300">
              {currentMalas}
            </span>
            <span className="font-display text-base md:text-lg font-semibold text-stone-300">
              {currentMalas === 1 ? 'Mala' : 'Malas'}
            </span>
            {extraBeads > 0 && (
              <span className="text-xs font-mono tabular-nums text-amber-400">
                + {extraBeads} beads
              </span>
            )}
          </div>
          <p className="text-xs text-stone-400 font-mono tabular-nums">
            {derivedTotal.toLocaleString()} Sacred Chants (108 per Mala)
          </p>
        </div>

        {/* Primary Action Button & Undo */}
        <div className="flex flex-col gap-2 w-full sm:w-auto">
          <button
            onClick={handleAddMala}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 active:scale-95 text-stone-950 font-bold text-sm shadow-lg shadow-amber-950/50 flex items-center justify-center gap-2 transition-all cursor-pointer select-none whitespace-nowrap"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>Add 1 Complete Mala</span>
          </button>

          <button
            onClick={handleSubtractMala}
            disabled={derivedTotal === 0}
            className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:pointer-events-none text-xs flex items-center justify-center gap-1.5 transition-colors self-center cursor-pointer"
            title="Undo 1 Mala in case of mis-click"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Undo 1 Mala</span>
          </button>
        </div>
      </div>

      {/* Confirmation feedback */}
      {justAddedMala && (
        <div className="p-2.5 bg-emerald-950/80 border border-emerald-600/50 rounded-xl text-center text-xs text-emerald-300 flex items-center justify-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>1 Complete Mala (108 Chants) added.</span>
        </div>
      )}
    </div>
  );
};
