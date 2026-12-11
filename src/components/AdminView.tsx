import { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency, formatShiftDate } from '../lib/trades';
import {
  TRADES,
  type Booking,
  type BookingStatus,
  type Job,
  type Trade,
} from '../lib/types';

interface AdminViewProps {
  jobs: Job[];
  allBookings: Booking[];
  onCreateJob: (input: {
    title: string;
    trade: Trade;
    city: string;
    pay: number;
    date: string;
    hours: string;
    slots: number;
    requirements: string;
  }) => Promise<void>;
  onSeedJobs: () => Promise<number>;
  onToggleJobStatus: (job: Job) => Promise<void>;
  onAdjustJobSlots: (job: Job, delta: number) => Promise<void>;
  onDeleteJob: (jobId: string) => Promise<void>;
  onMarkBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
  onExit: () => void;
}

export function AdminView({
  jobs,
  allBookings,
  onCreateJob,
  onSeedJobs,
  onToggleJobStatus,
  onAdjustJobSlots,
  onDeleteJob,
  onMarkBookingStatus,
  onExit,
}: AdminViewProps) {
  const [title, setTitle] = useState('');
  const [trade, setTrade] = useState<Trade>('General Labor');
  const [city, setCity] = useState('');
  const [pay, setPay] = useState('');
  const [date, setDate] = useState('2026-12-18');
  const [hours, setHours] = useState('7:00 AM – 3:30 PM');
  const [slots, setSlots] = useState('4');
  const [requirements, setRequirements] = useState(
    'Hard hat, steel-toe boots, high-visibility vest, reliable transportation',
  );

  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [manageTab, setManageTab] = useState<'shifts' | 'bookings'>('shifts');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await onCreateJob({
        title,
        trade,
        city,
        pay: Number(pay),
        date,
        hours,
        slots: Number(slots),
        requirements,
      });
      setTitle('');
      setCity('');
      setPay('');
      setFeedback({ type: 'success', text: 'Shift published to the live job board.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to create job listing.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSeed = async () => {
    setFeedback(null);
    setSeeding(true);
    try {
      const added = await onSeedJobs();
      setFeedback({
        type: 'success',
        text:
          added > 0
            ? `Published ${added} featured daily shifts to the live board.`
            : 'All featured shifts are already published on the board.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to seed featured shifts.',
      });
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Administrator Portal
          </h1>
          <p className="mt-1 text-sm text-[#aaa4ae]">
            Publish live daily shifts, adjust worker capacity, and verify completed bookings.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeed()}
            className="min-h-[44px] rounded-xl border border-white/15 bg-[#141419] px-4 py-2 text-xs font-semibold text-white hover:border-[#ff3f9b]/60 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {seeding ? 'Publishing...' : 'Publish Featured Shifts'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] rounded-xl border border-[#ff3f9b] px-4 py-2 text-xs font-bold text-[#ff3f9b] hover:bg-[#ff3f9b]/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            Back to Board
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Job Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#543047] bg-[#141219] p-6 space-y-3.5"
        >
          <h2 className="text-base font-bold text-white">Create a job listing</h2>

          <div>
            <label htmlFor="new-title" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
              Job title
            </label>
            <input
              id="new-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Concrete Pour – Day Shift"
              className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2 text-sm text-white placeholder:text-[#7c7682] focus:border-[#ff3f9b] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-trade" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
                Trade
              </label>
              <select
                id="new-trade"
                value={trade}
                onChange={(e) => setTrade(e.target.value as Trade)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3 py-2 text-sm text-white focus:border-[#ff3f9b] focus:outline-none"
              >
                {TRADES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="new-city" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
                City, State
              </label>
              <input
                id="new-city"
                type="text"
                required
                maxLength={100}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pensacola, FL"
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2 text-sm text-white placeholder:text-[#7c7682] focus:border-[#ff3f9b] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-pay" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
                Daily pay ($)
              </label>
              <input
                id="new-pay"
                type="number"
                required
                min={1}
                max={5000}
                value={pay}
                onChange={(e) => setPay(e.target.value)}
                placeholder="185"
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2 font-mono-num text-sm text-white placeholder:text-[#7c7682] focus:border-[#ff3f9b] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="new-slots" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
                Worker slots
              </label>
              <input
                id="new-slots"
                type="number"
                required
                min={0}
                max={500}
                value={slots}
                onChange={(e) => setSlots(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2 font-mono-num text-sm text-white focus:border-[#ff3f9b] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-date" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
                Shift date
              </label>
              <input
                id="new-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2 font-mono-num text-sm text-white focus:border-[#ff3f9b] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="new-hours" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
                Working hours
              </label>
              <input
                id="new-hours"
                type="text"
                required
                maxLength={60}
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="7:00 AM – 3:30 PM"
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2 text-sm text-white focus:border-[#ff3f9b] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-req" className="block text-xs font-semibold text-[#aaa4ae] mb-1">
              Site requirements
            </label>
            <textarea
              id="new-req"
              rows={2}
              required
              maxLength={500}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2.5 text-sm text-white focus:border-[#ff3f9b] focus:outline-none"
            />
          </div>

          {feedback && (
            <p
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                feedback.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full rounded-xl bg-[#ff3f9b] px-5 py-3 text-sm font-bold text-[#180813] hover:bg-[#ff62ae] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting ? 'Publishing Shift...' : 'Publish Shift Live'}
          </button>
        </form>

        {/* Live Listings & Worker Bookings Management */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#141419] p-1">
            <button
              type="button"
              onClick={() => setManageTab('shifts')}
              className={`min-h-[40px] rounded-lg px-4 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                manageTab === 'shifts'
                  ? 'bg-[#ff3f9b] text-[#180813]'
                  : 'text-[#aaa4ae] hover:text-white'
              }`}
            >
              Live Shifts ({jobs.length})
            </button>
            <button
              type="button"
              onClick={() => setManageTab('bookings')}
              className={`min-h-[40px] rounded-lg px-4 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                manageTab === 'bookings'
                  ? 'bg-[#ff3f9b] text-[#180813]'
                  : 'text-[#aaa4ae] hover:text-white'
              }`}
            >
              Worker Bookings ({allBookings.length})
            </button>
          </div>

          {manageTab === 'shifts' ? (
            jobs.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141419] p-8 text-center text-sm text-[#aaa4ae]">
                No shifts created yet. Use the form or click Load Sample Shifts.
              </div>
            ) : (
              <div className="divide-y divide-white/10 rounded-2xl border border-[#38303a] bg-[#141419]">
                {jobs.map((job) => (
                  <div key={job.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white truncate">{job.title}</span>
                        <span
                          className={`text-xs font-semibold ${
                            job.status === 'open' ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          · {job.status === 'open' ? 'Open' : 'Closed'}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#aaa4ae] font-mono-num">
                        <span>{job.city}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShiftDate(job.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#ff3f9b] font-bold">
                          {formatCurrency(job.pay)}/day
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#0d0d12]">
                        <button
                          type="button"
                          aria-label="Decrease slots"
                          onClick={() => void onAdjustJobSlots(job, -1)}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#d5d0d8] hover:text-white cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="px-2 font-mono-num text-xs font-bold text-white">
                          {job.slots} slots
                        </span>
                        <button
                          type="button"
                          aria-label="Increase slots"
                          onClick={() => void onAdjustJobSlots(job, 1)}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#d5d0d8] hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void onToggleJobStatus(job)}
                        className="min-h-[38px] rounded-xl border border-white/15 px-3 text-xs font-semibold text-[#d5d0d8] hover:border-[#ff3f9b] hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        {job.status === 'open' ? 'Close' : 'Reopen'}
                      </button>

                      {confirmDeleteId === job.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            void onDeleteJob(job.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[38px] rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer whitespace-nowrap"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label="Delete shift"
                          onClick={() => setConfirmDeleteId(job.id)}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-white/15 text-[#aaa4ae] hover:border-rose-500/60 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : allBookings.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#141419] p-8 text-center text-sm text-[#aaa4ae]">
              No workers have booked shifts yet.
            </div>
          ) : (
            <div className="divide-y divide-white/10 rounded-2xl border border-[#38303a] bg-[#141419]">
              {allBookings.map((b) => (
                <div key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {b.workerName} · {b.jobTitle}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#aaa4ae] font-mono-num">
                      <span>{b.city}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShiftDate(b.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#ff3f9b] font-bold">{formatCurrency(b.pay)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          b.status === 'Completed' ? 'text-emerald-400 font-semibold' : 'text-[#d5d0d8]'
                        }
                      >
                        {b.status}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {b.status === 'Upcoming' ? (
                      <button
                        type="button"
                        onClick={() => void onMarkBookingStatus(b.id, 'Completed')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Completed</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void onMarkBookingStatus(b.id, 'Upcoming')}
                        className="min-h-[40px] rounded-xl border border-white/15 px-3.5 text-xs font-semibold text-[#aaa4ae] hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        Reopen as Upcoming
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
