import { useState } from 'react';
import { Calendar, Clock, DollarSign, Heart, MapPin, ShieldCheck, Users, X } from 'lucide-react';
import { formatCurrency, formatFullShiftDate, TRADE_ICONS } from '../lib/trades';
import type { Job } from '../lib/types';

interface JobModalProps {
  job: Job | null;
  isBooked: boolean;
  isSaved: boolean;
  isSignedIn: boolean;
  onClose: () => void;
  onBook: (job: Job) => Promise<void>;
  onToggleSave: (jobId: string) => Promise<boolean>;
  onSignIn: () => Promise<void>;
  onViewBookings: () => void;
}

export function JobModal({
  job,
  isBooked,
  isSaved,
  isSignedIn,
  onClose,
  onBook,
  onToggleSave,
  onSignIn,
  onViewBookings,
}: JobModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  if (!job) return null;

  const TradeIcon = TRADE_ICONS[job.trade];
  const isClosed = job.status !== 'open' || job.slots < 1;

  const handleBookClick = async () => {
    setError(null);
    setSubmitting(true);
    try {
      if (!isSignedIn) {
        await onSignIn();
        return;
      }
      await onBook(job);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book this shift right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveClick = async () => {
    setError(null);
    setSaving(true);
    try {
      if (!isSignedIn) {
        await onSignIn();
        return;
      }
      await onToggleSave(job.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save this shift right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-sm p-0 md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-t-3xl md:rounded-2xl border border-[#5c3450] bg-[#111117] p-6 pb-8 md:pb-6 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/15 md:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#ff78bd]">
            <TradeIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{job.trade}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#c7c1ca]">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {job.city}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shift details"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#211b24] text-white hover:bg-[#2f2633] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!bannerFailed && (
          <div className="mb-4 h-36 w-full overflow-hidden rounded-xl border border-[#543047] bg-[#19141d]">
            <img
              src="/src/assets/images/trade_team_craft_1797018001017.jpg"
              alt="Construction workers collaborating on site"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          </div>
        )}

        <h2 id="job-modal-title" className="font-display text-2xl font-bold text-white">
          {job.title}
        </h2>

        <div className="mt-5 divide-y divide-white/10 border-y border-white/10 text-sm">
          <div className="flex items-center justify-between py-3 gap-4">
            <span className="inline-flex items-center gap-2 text-[#aaa4ae]">
              <Calendar className="h-4 w-4 text-[#ff78bd]" aria-hidden="true" />
              Date
            </span>
            <strong className="font-mono-num font-semibold text-white text-right">
              {formatFullShiftDate(job.date)}
            </strong>
          </div>
          <div className="flex items-center justify-between py-3 gap-4">
            <span className="inline-flex items-center gap-2 text-[#aaa4ae]">
              <Clock className="h-4 w-4 text-[#ff78bd]" aria-hidden="true" />
              Time
            </span>
            <strong className="font-mono-num font-semibold text-white text-right">
              {job.hours}
            </strong>
          </div>
          <div className="flex items-center justify-between py-3 gap-4">
            <span className="inline-flex items-center gap-2 text-[#aaa4ae]">
              <DollarSign className="h-4 w-4 text-[#ff78bd]" aria-hidden="true" />
              Pay
            </span>
            <strong className="font-mono-num text-base font-bold text-[#ff3f9b] text-right">
              {formatCurrency(job.pay)} / Day
            </strong>
          </div>
          <div className="flex items-center justify-between py-3 gap-4">
            <span className="inline-flex items-center gap-2 text-[#aaa4ae]">
              <Users className="h-4 w-4 text-[#ff78bd]" aria-hidden="true" />
              Spots Available
            </span>
            <strong className="font-mono-num font-semibold text-white text-right">
              {job.slots} open
            </strong>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#aaa4ae]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#ff78bd]" aria-hidden="true" />
            Requirements
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#d5d0d8]">{job.requirements}</p>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {isBooked ? (
            <button
              type="button"
              onClick={onViewBookings}
              className="min-h-[48px] w-full rounded-xl border border-[#ff3f9b] bg-[#ff3f9b]/15 px-5 py-3 text-sm font-bold text-[#ff78bd] hover:bg-[#ff3f9b]/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              Already Booked · View My Bookings
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || isClosed}
              onClick={handleBookClick}
              className="min-h-[48px] w-full rounded-xl bg-[#ff3f9b] px-5 py-3 text-sm font-bold text-[#180813] hover:bg-[#ff62ae] disabled:cursor-not-allowed disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
            >
              {submitting
                ? 'Confirming Shift...'
                : !isSignedIn
                  ? 'Sign In to Book This Shift'
                  : isClosed
                    ? 'No Spots Available'
                    : 'Book This Shift'}
            </button>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveClick()}
            className={`min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isSaved
                ? 'border-[#ff3f9b] bg-[#3a1730]/60 text-[#ff78bd] hover:bg-[#3a1730]'
                : 'border-white/20 bg-transparent text-white hover:border-[#ff3f9b]/60'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isSaved ? 'fill-[#ff3f9b] text-[#ff3f9b]' : 'text-[#ff78bd]'}`}
              aria-hidden="true"
            />
            <span>{saving ? 'Updating...' : isSaved ? 'Saved Job' : 'Save Job'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
