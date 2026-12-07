import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Download,
  Upload,
  Award,
  Flame,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  X,
  Edit3,
} from 'lucide-react';
import { ChallengeData, DailyLog } from '../types';
import {
  getDayStatus,
  calculateStreaks,
  getWeeklyPerformance,
  calculateNiyamConsistency,
  calculateFailurePatterns,
  calculateCurrentDayNumber,
  getTodayDateString,
  calculateSadhanaScore,
} from '../utils/storage';
import { SixMonthHeatmap } from './SixMonthHeatmap';

interface CalendarHistoryProps {
  data: ChallengeData;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onImportData: (data: ChallengeData) => void;
  onUpdateLogForDate: (date: string, updated: Partial<DailyLog>) => void;
  onUpdateStartDate: (startDate: string) => void;
  onGoToTodayDincharya?: () => void;
}

export const CalendarHistory: React.FC<CalendarHistoryProps> = ({
  data,
  selectedDate,
  onSelectDate,
  onImportData,
  onUpdateLogForDate,
  onUpdateStartDate,
  onGoToTodayDincharya,
}) => {
  const todayStr = getTodayDateString();
  const currentDayNumber = calculateCurrentDayNumber(data.startDate, todayStr);
  const totalDays = data.targetDays || 180;

  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [editingStartDate, setEditingStartDate] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(data.startDate);

  // Unified metrics from the exact same daily records
  const streakInfo = calculateStreaks(data);
  const weeklyData = getWeeklyPerformance(data);
  const niyamConsistency = calculateNiyamConsistency(data, 30);
  const failurePatterns = calculateFailurePatterns(data);

  // Selected date log
  const selectedLog = data.dailyLogs[selectedDate];
  const selectedStatus = getDayStatus(selectedLog);
  const selectedScore = selectedLog ? calculateSadhanaScore(selectedLog) : 0;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brahmacharya-sadhana-backup-${data.startDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        if (parsed.startDate && parsed.dailyLogs) {
          onImportData(parsed);
          setTempStartDate(parsed.startDate);
          setImportStatus({ type: 'success', message: 'Sadhana records restored successfully.' });
        } else {
          setImportStatus({ type: 'error', message: 'Invalid backup file format. Expected startDate and dailyLogs.' });
        }
      } catch {
        setImportStatus({ type: 'error', message: 'Failed to parse backup JSON file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveStartDate = () => {
    if (tempStartDate && tempStartDate <= todayStr) {
      onUpdateStartDate(tempStartDate);
      setEditingStartDate(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. Header with Prominent Challenge Day Counter & Unified Streaks */}
      <section className="bg-stone-900/90 border border-stone-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-2xl md:text-3xl font-extrabold text-amber-400 tabular-nums">
                Day {currentDayNumber} / {totalDays}
              </span>
              <span className="text-xs font-mono text-stone-400">
                · 6-Month Mahavrat
              </span>
            </div>

            {editingStartDate ? (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <label className="text-xs text-stone-400" htmlFor="start-date-input">
                  Start Date:
                </label>
                <input
                  id="start-date-input"
                  type="date"
                  max={todayStr}
                  value={tempStartDate}
                  onChange={(e) => setTempStartDate(e.target.value)}
                  className="bg-stone-950 border border-stone-700 rounded-lg px-2.5 py-1 text-xs font-mono text-stone-100 focus:outline-none focus:border-amber-500"
                />
                <button
                  onClick={handleSaveStartDate}
                  className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs cursor-pointer"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setTempStartDate(data.startDate);
                    setEditingStartDate(false);
                  }}
                  className="px-2 py-1 text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 mt-1">
                <span>Started on <strong className="font-mono text-stone-200">{data.startDate}</strong></span>
                <button
                  onClick={() => {
                    setTempStartDate(data.startDate);
                    setEditingStartDate(true);
                  }}
                  className="text-amber-400/80 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                  title="Edit challenge start date"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Start Date</span>
                </button>
              </div>
            )}
          </div>

          {/* Backup & Restore */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
            <label className="px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>Restore (.json)</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        {/* Inline Import Feedback Banner (replaces window.alert) */}
        {importStatus && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
              importStatus.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-600/50 text-emerald-200'
                : 'bg-red-950/60 border-red-700/60 text-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{importStatus.message}</span>
            </div>
            <button
              onClick={() => setImportStatus(null)}
              className="p-1 text-stone-400 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Unified Accountability Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Earned Completion */}
          <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-1">
            <span className="text-xs text-amber-400 font-medium block">
              Earned Completion
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono tabular-nums text-2xl font-extrabold text-stone-100">
                {streakInfo.overallCompletionRate}%
              </span>
              <span className="text-xs font-mono tabular-nums text-stone-400">
                ({streakInfo.totalCompletedDays}/{totalDays}d)
              </span>
            </div>
            <p className="text-[11px] text-stone-400 font-mono tabular-nums">
              {streakInfo.elapsedConsistencyRate}% of {streakInfo.totalDaysElapsed}d elapsed
            </p>
          </div>

          {/* Days Missed / Skipped */}
          <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-1">
            <span className="text-xs text-rose-400 font-medium flex items-center gap-1">
              <CalendarOff className="w-3.5 h-3.5" />
              <span>Skipped / Missed</span>
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono tabular-nums text-2xl font-extrabold text-rose-300">
                {streakInfo.totalMissedDays}
              </span>
              <span className="text-xs font-mono tabular-nums text-stone-400">
                Missed · {streakInfo.totalPartialDays} Partial
              </span>
            </div>
            <p className="text-[11px] text-stone-400 font-mono tabular-nums">
              Out of {streakInfo.totalDaysElapsed}d since start
            </p>
          </div>

          {/* Current Streak */}
          <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-1">
            <span className="text-xs text-orange-400 font-medium flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>Current Streak</span>
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-mono tabular-nums text-2xl font-extrabold text-orange-300">
                {streakInfo.currentStreak}
              </span>
              <span className="text-xs font-mono text-stone-400">Days</span>
            </div>
            <p className="text-[11px] text-stone-400">
              Consecutive complete days
            </p>
          </div>

          {/* Longest Streak */}
          <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-1">
            <span className="text-xs text-indigo-400 font-medium flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              <span>Longest Streak</span>
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-mono tabular-nums text-2xl font-extrabold text-indigo-300">
                {streakInfo.longestStreak}
              </span>
              <span className="text-xs font-mono text-stone-400">Days</span>
            </div>
            <p className="text-[11px] text-stone-400">
              Peak unbroken streak
            </p>
          </div>
        </div>
      </section>

      {/* 2. 6-Month Calendar Heatmap (All 180 Days) */}
      <SixMonthHeatmap
        data={data}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
      />

      {/* 3. Granular Selected Day Inspector */}
      <section className="bg-stone-900/90 border border-stone-800 rounded-3xl p-6 md:p-8 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2.5">
            <CalendarIcon className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-xs text-amber-400 font-mono">
                Daily Record Inspector · Day {calculateCurrentDayNumber(data.startDate, selectedDate)}
              </p>
              <h3 className="font-display text-lg font-bold text-stone-100 font-mono tabular-nums">
                {selectedDate}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`text-xs font-mono tabular-nums font-semibold capitalize ${
                selectedStatus === 'complete'
                  ? 'text-emerald-300'
                  : selectedStatus === 'partial'
                  ? 'text-amber-300'
                  : 'text-rose-300'
              }`}
            >
              Status: {selectedStatus} ({selectedScore}%)
            </span>

            {onGoToTodayDincharya && (
              <button
                onClick={onGoToTodayDincharya}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
              >
                <span>Open in Dincharya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Selected Day Quick Checklist Overview */}
        {selectedLog ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-stone-950 border border-stone-800">
              <span className="text-stone-400 block text-[11px]">Brahmamuhurta</span>
              <strong className={selectedLog.brahmamuhurtaWakeUp ? 'text-emerald-400' : 'text-stone-400'}>
                {selectedLog.brahmamuhurtaWakeUp ? 'Awakened' : 'Not Logged'}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-stone-950 border border-stone-800">
              <span className="text-stone-400 block text-[11px]">Bath Without Hot Water</span>
              <strong className={selectedLog.bathWithoutHotWater || selectedLog.coldWaterBath ? 'text-emerald-400' : 'text-stone-400'}>
                {selectedLog.bathWithoutHotWater || selectedLog.coldWaterBath ? 'Completed' : 'Not Logged'}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-stone-950 border border-stone-800">
              <span className="text-stone-400 block text-[11px]">Dhyana (Siddhasana)</span>
              <strong className={`font-mono tabular-nums ${selectedLog.dhyanaMinutes >= 48 ? 'text-emerald-400' : 'text-amber-300'}`}>
                {selectedLog.dhyanaMinutes}m logged
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-stone-950 border border-stone-800">
              <span className="text-stone-400 block text-[11px]">Naam Jap</span>
              <strong className="text-amber-300 font-mono tabular-nums">
                {selectedLog.malasCount || Math.floor((selectedLog.japCount || 0) / 108)} Malas ({selectedLog.japCount || 0})
              </strong>
            </div>
          </div>
        ) : (
          <p className="text-xs text-stone-400">
            No entries were logged for {selectedDate}.
          </p>
        )}

        {/* Missed / Slip Reflection Note (wires up missedDayReason for any past/current missed or partial day) */}
        {selectedStatus !== 'complete' && selectedDate <= todayStr && (
          <div className="pt-2 border-t border-stone-800/80 space-y-1.5">
            <label
              htmlFor="missed-day-reason"
              className="text-xs text-stone-300 font-medium block"
            >
              Why was this day missed or incomplete? (Optional honest note)
            </label>
            <input
              id="missed-day-reason"
              type="text"
              value={selectedLog?.missedDayReason || ''}
              onChange={(e) => onUpdateLogForDate(selectedDate, { missedDayReason: e.target.value })}
              placeholder="e.g. Drifted into YouTube/overthinking, skipped morning check-in, travel..."
              className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3.5 py-2.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500"
            />
          </div>
        )}
      </section>

      {/* 4. Weekly Performance (Last 7 Days) */}
      <section className="bg-stone-900/90 border border-stone-800 rounded-3xl p-6 md:p-8 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            <div>
              <p className="text-xs text-amber-400 font-mono">7-Day Momentum</p>
              <h3 className="font-display text-lg font-bold text-stone-100">
                Weekly Performance (Last 7 Days)
              </h3>
            </div>
          </div>
          <span className="text-xs text-stone-400 font-mono">
            Naam Jap Malas &amp; Dhyana Minutes
          </span>
        </div>

        {/* 7-day Bar/Card Layout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 pt-1">
          {weeklyData.map((w) => {
            const isToday = w.date === todayStr;
            return (
              <button
                key={w.date}
                onClick={() => onSelectDate(w.date)}
                className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isToday
                    ? 'bg-amber-950/50 border-amber-600/70'
                    : 'bg-stone-950 border-stone-800 hover:border-stone-700'
                }`}
              >
                <span className={`text-xs font-mono font-bold ${isToday ? 'text-amber-300' : 'text-stone-300'}`}>
                  {w.dayLabel}
                </span>

                <div className="space-y-1 my-1 font-mono tabular-nums">
                  <div className="text-xs font-extrabold text-amber-400">
                    {w.malas} <span className="text-[11px] font-normal text-stone-400">Mala</span>
                  </div>
                  <div className="text-xs font-bold text-indigo-300">
                    {w.dhyanaMinutes}m
                  </div>
                </div>

                <span
                  className={`text-[11px] capitalize font-mono font-medium ${
                    w.status === 'complete'
                      ? 'text-emerald-400'
                      : w.status === 'partial'
                      ? 'text-amber-300'
                      : 'text-stone-500'
                  }`}
                >
                  {w.status}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Monthly Niyam Consistency (Individual Niyam Adherence) */}
      <section className="bg-stone-900/90 border border-stone-800 rounded-3xl p-6 md:p-8 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
          <div>
            <p className="text-xs text-amber-400 font-mono">
              {niyamConsistency[0]?.totalDays || 30}-Day Diagnostic
            </p>
            <h3 className="font-display text-lg font-bold text-stone-100">
              Monthly Niyam Consistency
            </h3>
          </div>
          <p className="text-xs text-stone-400">
            Identifies which specific Niyams are consistently honored vs. repeatedly missed
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {niyamConsistency.map((item) => {
            const isHigh = item.percent >= 80;
            const isLow = item.percent < 50;

            return (
              <div
                key={item.key}
                className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-stone-200">
                    {item.label}
                  </span>
                  <span
                    className={`font-mono tabular-nums font-bold shrink-0 ${
                      isHigh ? 'text-amber-400' : isLow ? 'text-rose-400' : 'text-stone-300'
                    }`}
                  >
                    {item.percent}% ({item.completedDays}/{item.totalDays}d)
                  </span>
                </div>

                {/* Progress bar (true 0% when 0 completed) */}
                <div className="w-full bg-stone-900 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHigh ? 'bg-amber-500' : isLow ? 'bg-rose-500' : 'bg-stone-400'
                    }`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Failure Pattern Tracking (Recurring Root Cause Analysis) */}
      <section className="bg-stone-900/90 border border-red-950/60 rounded-3xl p-6 md:p-8 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <div>
              <p className="text-xs text-red-400 font-mono">Root Cause Recurrence</p>
              <h3 className="font-display text-lg font-bold text-stone-100">
                Failure Pattern Tracking
              </h3>
            </div>
          </div>
          <p className="text-xs text-stone-400">
            Frequency of logged mental traps across the challenge
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
          {failurePatterns.map((f) => (
            <div
              key={f.trap}
              className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-1.5"
            >
              <span className="text-xs font-semibold text-stone-200 block">
                {f.label}
              </span>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs text-stone-400">Past 30 Days:</span>
                <span className={`font-mono tabular-nums text-sm font-bold ${f.count30Days > 0 ? 'text-red-400' : 'text-stone-400'}`}>
                  {f.count30Days} times
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-stone-900 pt-1">
                <span className="text-xs text-stone-400">All-Time Total:</span>
                <span className="font-mono tabular-nums text-xs text-stone-300 font-semibold">
                  {f.countTotal} times
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
