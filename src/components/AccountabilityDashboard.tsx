import React from 'react';
import { Flame, Award, ArrowRight, Info, CalendarOff, CheckCircle2 } from 'lucide-react';
import { ChallengeData } from '../types';
import { calculateStreaks } from '../utils/storage';

interface AccountabilityDashboardProps {
  data: ChallengeData;
  onViewCalendar?: () => void;
}

export const AccountabilityDashboard: React.FC<AccountabilityDashboardProps> = ({
  data,
  onViewCalendar,
}) => {
  const streaks = calculateStreaks(data);
  const totalDays = data.targetDays || 180;

  return (
    <section className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
        <div>
          <p className="text-xs text-amber-400 font-mono font-medium">
            Started {data.startDate} · Day {streaks.totalDaysElapsed} of {totalDays} Elapsed
          </p>
          <h2 className="font-display text-lg font-bold text-stone-100">
            Accountability Overview
          </h2>
        </div>

        {onViewCalendar && (
          <button
            onClick={onViewCalendar}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 rounded-lg px-2 -mx-2"
          >
            <span>View 6-Month Calendar &amp; Backups</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 4 Honest Core Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* 1. Earned Completion */}
        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800/90 space-y-1.5">
          <span className="text-xs text-amber-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Earned Completion</span>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-3xl font-extrabold text-stone-100">
              {streaks.overallCompletionRate}%
            </span>
            <span className="text-xs font-mono tabular-nums text-stone-400">
              {streaks.totalCompletedDays}/{totalDays}d
            </span>
          </div>
          <div className="w-full bg-stone-900 rounded-full h-1.5 overflow-hidden mt-1">
            <div
              className="bg-gradient-to-r from-amber-600 to-amber-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${streaks.overallCompletionRate}%` }}
            />
          </div>
          <p className="text-[11px] text-stone-400 font-mono tabular-nums pt-0.5">
            {streaks.elapsedConsistencyRate}% consistency across {streaks.totalDaysElapsed}d elapsed
          </p>
        </div>

        {/* 2. Missed & Partial Days */}
        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800/90 space-y-1.5">
          <span className="text-xs text-stone-300 font-medium flex items-center gap-1.5">
            <CalendarOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Days Skipped / Missed</span>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-3xl font-extrabold text-rose-300">
              {streaks.totalMissedDays}
            </span>
            <span className="text-xs font-mono tabular-nums text-stone-400">
              Missed · {streaks.totalPartialDays} Partial
            </span>
          </div>
          <p className="text-[11px] text-stone-400 pt-1">
            Honest count out of {streaks.totalDaysElapsed} elapsed days since {data.startDate}
          </p>
        </div>

        {/* 3. Current Consecutive-Day Streak */}
        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800/90 space-y-1.5">
          <span className="text-xs text-orange-400 font-medium flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>Current Streak</span>
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-3xl font-extrabold text-orange-300">
              {streaks.currentStreak}
            </span>
            <span className="text-xs font-mono text-stone-400">Days Unbroken</span>
          </div>
          <p className="text-[11px] text-stone-400 pt-1">
            {streaks.currentStreak > 0
              ? 'Unbroken chain of complete days'
              : 'Complete today’s Dincharya to start a streak'}
          </p>
        </div>

        {/* 4. Longest Streak Achieved */}
        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800/90 space-y-1.5">
          <span className="text-xs text-indigo-400 font-medium flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span>Longest Streak</span>
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-3xl font-extrabold text-indigo-300">
              {streaks.longestStreak}
            </span>
            <span className="text-xs font-mono text-stone-400">Days Peak</span>
          </div>
          <p className="text-[11px] text-stone-400 pt-1">
            Unlocks habit milestones (7d, 21d, 40d, 90d, 180d)
          </p>
        </div>
      </div>

      {/* Transparent "Complete Day" Definition */}
      <div className="pt-2 border-t border-stone-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            A day counts as Complete only when ≥ 5 of 7 core practices are fulfilled and both Morning &amp; Evening reviews are sealed.
          </span>
        </div>
      </div>
    </section>
  );
};
