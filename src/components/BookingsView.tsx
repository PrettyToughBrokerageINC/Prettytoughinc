import { useMemo, useState } from 'react';
import { Bell, CalendarCheck, LogIn, MapPin } from 'lucide-react';
import { formatCurrency, getDateBadgeParts } from '../lib/trades';
import type { Booking, BookingStatus, Job } from '../lib/types';

interface BookingsViewProps {
  isSignedIn: boolean;
  bookings: Booking[];
  jobs: Job[];
  bookingsLoading: boolean;
  onSignIn: () => Promise<void>;
  onCancelBooking: (booking: Booking) => Promise<void>;
  onRebookJob: (job: Job) => Promise<void>;
  onBrowseJobs: () => void;
}

export function BookingsView({
  isSignedIn,
  bookings,
  jobs,
  bookingsLoading,
  onSignIn,
  onCancelBooking,
  onRebookJob,
  onBrowseJobs,
}: BookingsViewProps) {
  const [activeStatus, setActiveStatus] = useState<BookingStatus>('Upcoming');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ptbRemindersEnabled') === 'true';
    } catch {
      return false;
    }
  });
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);

  const jobsById = useMemo(() => {
    const map = new Map<string, Job>();
    jobs.forEach((j) => map.set(j.id, j));
    return map;
  }, [jobs]);

  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="rounded-2xl border border-[#38303a] bg-[#141419] p-8 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-[#ff3f9b]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            Sign in to view your bookings
          </h1>
          <p className="mt-2 text-sm text-[#c7c1ca]">
            Track upcoming shifts, inspect site hours, and manage cancellations across devices.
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

  const upcomingCount = bookings.filter((b) => b.status === 'Upcoming').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;

  const filteredBookings = bookings.filter((b) => b.status === activeStatus);

  const handleConfirmCancel = async (booking: Booking) => {
    setBusyId(booking.id);
    try {
      await onCancelBooking(booking);
      setConfirmingId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleRebook = async (booking: Booking) => {
    const liveJob = jobsById.get(booking.jobId);
    if (!liveJob) return;
    setBusyId(booking.id);
    try {
      await onRebookJob(liveJob);
      setActiveStatus('Upcoming');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleReminders = async () => {
    const next = !remindersEnabled;
    if (next && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'denied') {
          setReminderNotice('Browser notifications are blocked, but in-app shift reminders are active.');
        } else {
          setReminderNotice('Shift reminders enabled for your upcoming bookings.');
        }
      } catch {
        setReminderNotice('In-app shift reminders enabled.');
      }
    } else {
      setReminderNotice(next ? 'Shift reminders enabled.' : 'Shift reminders paused.');
    }

    setRemindersEnabled(next);
    try {
      localStorage.setItem('ptbRemindersEnabled', String(next));
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">My Bookings</h1>
          <p className="mt-1 text-sm text-[#aaa4ae]">
            {upcomingCount} upcoming · {completedCount} completed · {cancelledCount} cancelled
          </p>
        </div>

        <button
          type="button"
          onClick={onBrowseJobs}
          className="min-h-[44px] rounded-xl border border-[#ff3f9b] px-4 py-2 text-xs font-bold text-[#ff3f9b] hover:bg-[#ff3f9b]/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          Browse More Shifts
        </button>
      </div>

      {/* Upcoming / Completed / Cancelled Tabs */}
      <div
        role="tablist"
        aria-label="Filter bookings by status"
        className="inline-flex rounded-xl border border-white/10 bg-[#141419] p-1 gap-1"
      >
        {(
          [
            { id: 'Upcoming', count: upcomingCount },
            { id: 'Completed', count: completedCount },
            { id: 'Cancelled', count: cancelledCount },
          ] as const
        ).map((tab) => {
          const isActive = activeStatus === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => setActiveStatus(tab.id)}
              className={`min-h-[40px] rounded-lg px-4 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#ff3f9b] text-[#180813]'
                  : 'text-[#aaa4ae] hover:text-white'
              }`}
            >
              {tab.id} ({tab.count})
            </button>
          );
        })}
      </div>

      {bookingsLoading ? (
        <div className="space-y-3">
          {[1, 2].map((s) => (
            <div
              key={s}
              className="h-24 rounded-2xl border border-white/10 bg-[#141419]/70 animate-pulse"
            />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141419] px-6 py-12 text-center">
          <p className="text-sm text-[#c7c1ca]">
            {activeStatus === 'Upcoming'
              ? 'No upcoming shifts booked yet. Find a construction shift and book your spot.'
              : activeStatus === 'Completed'
                ? 'No completed shifts yet.'
                : 'No cancelled bookings.'}
          </p>
          {activeStatus === 'Upcoming' && (
            <button
              type="button"
              onClick={onBrowseJobs}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#ff3f9b] px-5 py-2.5 text-xs font-bold text-[#180813] hover:bg-[#ff62ae] transition-colors cursor-pointer"
            >
              Find Available Jobs
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredBookings.map((booking) => {
            const { month, day } = getDateBadgeParts(booking.date);
            const isConfirming = confirmingId === booking.id;
            const isBusy = busyId === booking.id;
            const liveJob = jobsById.get(booking.jobId);
            const canRebook =
              booking.status === 'Cancelled' &&
              Boolean(liveJob && liveJob.status === 'open' && liveJob.slots > 0);

            return (
              <div
                key={booking.id}
                className="rounded-2xl border border-[#543047] bg-[#141219] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-[#543047] bg-[#1e131c]">
                    <span className="text-[10px] font-bold tracking-wider text-[#aaa4ae]">
                      {month}
                    </span>
                    <span className="font-mono-num text-xl font-extrabold leading-tight text-white">
                      {day}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-[15px] font-bold text-white truncate">
                      {booking.jobTitle}
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#c7c1ca]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#ff78bd]" aria-hidden="true" />
                        {booking.city}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#aaa4ae]">{booking.trade}</span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 font-mono-num text-xs text-[#aaa4ae]">
                      <span>{booking.hours}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#ff3f9b]">
                        {formatCurrency(booking.pay)} / Day
                      </span>
                    </div>
                  </div>
                </div>

                {booking.status === 'Upcoming' && (
                  <div className="border-t border-white/10 pt-3 flex items-center justify-end gap-2">
                    {isConfirming ? (
                      <>
                        <span className="mr-auto text-xs text-[#d5d0d8]">
                          Release your spot?
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmingId(null)}
                          className="min-h-[40px] rounded-xl border border-white/15 px-3.5 text-xs font-semibold text-[#d5d0d8] hover:text-white cursor-pointer whitespace-nowrap"
                        >
                          Keep Shift
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleConfirmCancel(booking)}
                          className="min-h-[40px] rounded-xl bg-rose-600 px-3.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                        >
                          {isBusy ? 'Cancelling...' : 'Confirm Cancel'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmingId(booking.id)}
                        className="min-h-[40px] rounded-xl border border-[#ff3f9b]/60 px-4 text-xs font-semibold text-[#ff78bd] hover:bg-[#ff3f9b]/10 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                )}

                {booking.status === 'Cancelled' && (
                  <div className="border-t border-white/10 pt-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#aaa4ae]">
                      {canRebook
                        ? `${liveJob?.slots} open spots remaining`
                        : 'Shift no longer open for re-booking'}
                    </span>
                    {canRebook && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRebook(booking)}
                        className="min-h-[40px] rounded-xl bg-[#ff3f9b] px-4 text-xs font-bold text-[#180813] hover:bg-[#ff62ae] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isBusy ? 'Re-booking...' : 'Re-book Shift'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Stay on Track Reminder Card */}
      <div className="rounded-2xl border border-[#543047] bg-[#22121d] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3a1730] text-[#ff3f9b]">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Stay on Track</h2>
            <p className="mt-0.5 text-xs text-[#d5d0d8]">
              Don&apos;t miss your next opportunity. Set reminders for your bookings.
            </p>
            {reminderNotice && (
              <p className="mt-1.5 text-xs text-[#ff78bd]">{reminderNotice}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleToggleReminders()}
          className={`min-h-[44px] rounded-xl px-5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            remindersEnabled
              ? 'bg-[#ff3f9b] text-[#180813] hover:bg-[#ff62ae]'
              : 'border border-white/20 bg-[#141219] text-white hover:border-[#ff3f9b]'
          }`}
        >
          {remindersEnabled ? 'Reminders Enabled' : 'Enable Reminders'}
        </button>
      </div>
    </div>
  );
}
