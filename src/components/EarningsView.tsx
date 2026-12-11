import { DollarSign, LogIn } from 'lucide-react';
import { formatCurrency, formatShiftDate } from '../lib/trades';
import type { Booking } from '../lib/types';

interface EarningsViewProps {
  isSignedIn: boolean;
  bookings: Booking[];
  onSignIn: () => Promise<void>;
}

export function EarningsView({ isSignedIn, bookings, onSignIn }: EarningsViewProps) {
  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="rounded-2xl border border-[#38303a] bg-[#141419] p-8 text-center">
          <DollarSign className="mx-auto h-10 w-10 text-[#ff3f9b]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            Sign in to view your earnings
          </h1>
          <p className="mt-2 text-sm text-[#c7c1ca]">
            Completed shift payouts and scheduled shift totals appear here once you sign in.
          </p>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#ff3f9b] px-6 py-3 text-sm font-bold text-[#180813] hover:bg-[#ff62ae] transition-colors cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  const completed = bookings.filter((b) => b.status === 'Completed');
  const upcoming = bookings.filter((b) => b.status === 'Upcoming');

  const completedTotal = completed.reduce((sum, b) => sum + Number(b.pay || 0), 0);
  const upcomingTotal = upcoming.reduce((sum, b) => sum + Number(b.pay || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          My Earnings
        </h1>
        <p className="mt-1 text-sm text-[#aaa4ae]">
          Verified payouts from completed shifts and projected upcoming pay.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#543047] bg-[#141219] p-6">
          <div className="text-xs font-semibold text-[#aaa4ae]">Completed job earnings</div>
          <div className="mt-2 font-mono-num text-4xl font-extrabold text-[#ff3f9b]">
            {formatCurrency(completedTotal)}
          </div>
          <p className="mt-2 text-xs text-[#c7c1ca]">
            {completed.length} completed {completed.length === 1 ? 'shift' : 'shifts'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#38303a] bg-[#141419] p-6">
          <div className="text-xs font-semibold text-[#aaa4ae]">Scheduled upcoming pay</div>
          <div className="mt-2 font-mono-num text-4xl font-extrabold text-white">
            {formatCurrency(upcomingTotal)}
          </div>
          <p className="mt-2 text-xs text-[#c7c1ca]">
            {upcoming.length} upcoming {upcoming.length === 1 ? 'shift' : 'shifts'} booked
          </p>
        </div>
      </div>

      <section aria-labelledby="completed-payouts-heading">
        <h2 id="completed-payouts-heading" className="text-base font-bold text-white mb-3">
          Completed Shifts
        </h2>

        {completed.length > 0 ? (
          <div className="divide-y divide-white/10 rounded-2xl border border-[#38303a] bg-[#141419]">
            {completed.map((shift) => (
              <div
                key={shift.id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">{shift.jobTitle}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#aaa4ae]">
                    <span>{shift.city}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{formatShiftDate(shift.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{shift.trade}</span>
                  </div>
                </div>
                <strong className="font-mono-num text-base font-extrabold text-[#ff3f9b] shrink-0">
                  {formatCurrency(shift.pay)}
                </strong>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#141419] px-6 py-10 text-center text-sm text-[#aaa4ae]">
            Completed shifts and payouts will appear here once an administrator marks your shift complete.
          </div>
        )}
      </section>
    </div>
  );
}
