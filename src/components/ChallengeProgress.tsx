import React from 'react';
import { Calendar, ChevronLeft, ChevronRight, Lock, CheckCircle2 } from 'lucide-react';
import {
  addDays,
  calculateCorePracticesScore,
  calculateStreaks,
  getDayStatus,
} from '../utils/storage';
import { ChallengeData, DailyLog } from '../types';

interface ChallengeProgressProps {
  dayNumber: number;
  totalDays: number;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  currentLog: DailyLog;
  todayDate: string;
  data: ChallengeData;
}

const MILESTONES = [
  { day: 7, label: '7 Days', title: 'Inertia Shattered' },
  { day: 21, label: '21 Days', title: 'Habit Rebirth' },
  { day: 40, label: '40 Days', title: '1 Mandala Purified' },
  { day: 90, label: '90 Days', title: 'Ojas Radiance' },
  { day: 180, label: '180 Days', title: 'Brahmacharya Siddhi' },
];

export const ChallengeProgress: React.FC<ChallengeProgressProps> = ({
  dayNumber,
  totalDays,
  selectedDate,
  onSelectDate,
  currentLog,
  todayDate,
  data,
}) => {
  const streaks = calculateStreaks(data);
  const { adheredCount, totalCount, percent } = calculateCorePracticesScore(currentLog);
  const dayStatus = getDayStatus(currentLog);

  const handlePrevDay = () => {
    onSelectDate(addDays(selectedDate, -1));
  };

  const handleNextDay = () => {
    if (selectedDate >= todayDate) return;
    onSelectDate(addDays(selectedDate, 1));
  };

  const isToday = selectedDate === todayDate;
  const isAtOrAfterToday = selectedDate >= todayDate;
  const earnedPercent = Math.min(100, (streaks.totalCompletedDays / totalDays) * 100);
  const elapsedPercent = Math.min(100, (streaks.totalDaysElapsed / totalDays) * 100);

  return (
    <section className="bg-stone-900/80 border border-stone-800 rounded-2xl p-4 md:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Timeline Position & Honest Earned Context */}
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="font-display text-2xl md:text-3xl font-extrabold text-amber-400 tabular-nums">
              Day {dayNumber} / {totalDays}
            </span>
            <span className="text-xs font-mono text-stone-400 tabular-nums">
              Calendar Day since {data.startDate}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 mt-1 font-mono tabular-nums">
            <span className="text-amber-300 font-semibold">
              {streaks.totalCompletedDays} Complete
            </span>
            <span aria-hidden="true">·</span>
            <span>{streaks.totalPartialDays} Partial</span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-300">{streaks.totalMissedDays} Missed</span>
          </div>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800 self-start sm:self-auto">
          <button
            onClick={handlePrevDay}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70"
            title="Previous Day"
            aria-label="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 px-2.5 text-xs font-mono tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="text-stone-200 whitespace-nowrap">{selectedDate}</span>
            {isToday && (
              <span className="text-amber-400 font-semibold whitespace-nowrap">· Today</span>
            )}
          </div>

          <button
            onClick={handleNextDay}
            disabled={isAtOrAfterToday}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70"
            title={isAtOrAfterToday ? 'Cannot navigate past today' : 'Next Day'}
            aria-label="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {!isToday && (
            <button
              onClick={() => onSelectDate(todayDate)}
              className="text-xs text-amber-400 hover:text-amber-300 px-2.5 min-h-[36px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Back to Today
            </button>
          )}
        </div>
      </div>

      {/* Earned Sadhana Progress Bar (Never advances on missed days) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-stone-200">
            Earned Sadhana Progress:{' '}
            <strong className="text-amber-400">
              {streaks.totalCompletedDays} / {totalDays} Complete Days ({streaks.overallCompletionRate}%)
            </strong>
          </span>
          <span className="text-stone-400">
            Time Elapsed: {streaks.totalDaysElapsed} / {totalDays}d ({Math.round(elapsedPercent)}%)
          </span>
        </div>

        {/* Dual Track: visible gray = calendar time elapsed; bright amber = earned complete days */}
        <div
          className="relative w-full bg-stone-950 rounded-full h-3 overflow-hidden border border-stone-700/80"
          title={`Earned Sadhana: ${streaks.totalCompletedDays}/${totalDays} complete days · Calendar Elapsed: ${streaks.totalDaysElapsed}/${totalDays} days`}
        >
          <div
            className="absolute inset-y-0 left-0 bg-stone-700/65 border-r border-stone-400/70 transition-all duration-500"
            style={{ width: `${elapsedPercent}%` }}
          />
          <div
            className="relative bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400 h-full transition-all duration-500 rounded-full"
            style={{ width: `${earnedPercent}%` }}
          />
        </div>
        <p className="text-[11px] text-stone-400 font-mono tabular-nums">
          Amber: Complete Days ({streaks.totalCompletedDays}) · Gray: Calendar Elapsed ({streaks.totalDaysElapsed}d) · Dark: Remaining
        </p>

        {/* Milestones: Strictly unlocked ONLY by earned unbroken complete-day streak */}
        <div className="pt-1 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-stone-400">
            <span>Habit Milestones (Unlocked strictly by consecutive complete-day streaks)</span>
            <span className="font-mono tabular-nums text-stone-300">
              Best Streak: {streaks.longestStreak}d
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {MILESTONES.map((m) => {
              const reached = streaks.longestStreak >= m.day;
              const progressToMilestone = Math.min(streaks.longestStreak, m.day);
              return (
                <div
                  key={m.day}
                  className={`p-2 rounded-xl border text-left transition-colors ${
                    reached
                      ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                      : 'bg-stone-950/60 border-stone-800/80 text-stone-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-mono tabular-nums font-semibold">
                    <span className={reached ? 'text-amber-300' : 'text-stone-400'}>
                      {m.label}
                    </span>
                    {reached ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-stone-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-medium truncate mt-0.5 text-stone-300">
                    {m.title}
                  </div>
                  <div className="text-[10px] font-mono tabular-nums text-stone-500 mt-0.5">
                    {reached ? 'Unlocked' : `${progressToMilestone}/${m.day}d streak`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Day Status Strip */}
      <div className="pt-2.5 border-t border-stone-800/70 flex flex-wrap items-center justify-between text-xs gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-stone-400">Selected Day:</span>
          <span className="font-mono tabular-nums font-bold text-amber-300 text-sm">
            {adheredCount}/{totalCount} Practices ({percent}%)
          </span>
          <span className="text-stone-400">
            ·{' '}
            {dayStatus === 'complete'
              ? 'Complete Day'
              : dayStatus === 'partial'
              ? adheredCount >= 5
                ? 'Partial (Seal both Morning & Evening reviews to complete)'
                : 'Partial Progress'
              : 'Missed / Pending'}
          </span>
        </div>

        <div className="flex items-center gap-4 text-stone-400 text-xs">
          <span className={currentLog.morningReviewCompleted ? 'text-emerald-400 font-medium' : 'text-stone-400'}>
            Morning Review: {currentLog.morningReviewCompleted ? 'Sealed' : 'Pending'}
          </span>
          <span aria-hidden="true">·</span>
          <span className={currentLog.eveningReviewCompleted ? 'text-emerald-400 font-medium' : 'text-stone-400'}>
            Evening Review: {currentLog.eveningReviewCompleted ? 'Sealed' : 'Pending'}
          </span>
        </div>
      </div>
    </section>
  );
};
