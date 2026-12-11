import { useEffect, useState } from 'react';
import { LogIn, LogOut, ShieldCheck, User } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { TRADES, type Trade, type WorkerProfile } from '../lib/types';

interface ProfileViewProps {
  user: FirebaseUser | null;
  isAdmin: boolean;
  workerProfile: WorkerProfile | null;
  profileLoading: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (input: { name: string; trade: Trade; location: string }) => Promise<void>;
  onOpenAdmin: () => void;
}

export function ProfileView({
  user,
  isAdmin,
  workerProfile,
  profileLoading,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onOpenAdmin,
}: ProfileViewProps) {
  const [name, setName] = useState('');
  const [trade, setTrade] = useState<Trade>('General Labor');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (workerProfile) {
      setName(workerProfile.name || '');
      setTrade(workerProfile.trade || 'General Labor');
      setLocation(workerProfile.location || '');
    } else if (user) {
      setName(user.displayName || '');
      setTrade('General Labor');
      setLocation('');
    }
  }, [workerProfile, user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="rounded-2xl border border-[#38303a] bg-[#141419] p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#37172d] text-[#ff3f9b]">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            Your Worker Profile
          </h1>
          <p className="mt-2 text-sm text-[#c7c1ca]">
            Your skills. Your schedule. Your next opportunity. Sign in to save your trade profile and book daily shifts.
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      await onSaveProfile({ name, trade, location });
      setFeedback({ type: 'success', text: 'Worker profile saved.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const displayTitle = workerProfile?.name || name || user.displayName || 'Your Worker Profile';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col items-center text-center py-4">
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={displayTitle}
            referrerPolicy="no-referrer"
            className="h-20 w-20 rounded-full border border-[#ff3f9b]/60 object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#37172d] text-[#ff3f9b]">
            <User className="h-9 w-9" aria-hidden="true" />
          </div>
        )}
        <h1 className="mt-4 font-display text-2xl font-bold text-white">{displayTitle}</h1>
        <p className="mt-1 text-xs text-[#aaa4ae]">
          {user.email} · {trade}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#38303a] bg-[#141419] p-6 space-y-4"
      >
        <div>
          <label htmlFor="worker-name" className="block text-xs font-semibold text-[#aaa4ae] mb-1.5">
            Full name
          </label>
          <input
            id="worker-name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            disabled={profileLoading}
            className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7c7682] focus:border-[#ff3f9b] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="worker-trade" className="block text-xs font-semibold text-[#aaa4ae] mb-1.5">
            Trade / primary skill
          </label>
          <select
            id="worker-trade"
            value={trade}
            onChange={(e) => setTrade(e.target.value as Trade)}
            disabled={profileLoading}
            className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2.5 text-sm text-white focus:border-[#ff3f9b] focus:outline-none"
          >
            {TRADES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="worker-location" className="block text-xs font-semibold text-[#aaa4ae] mb-1.5">
            Home city / state
          </label>
          <input
            id="worker-location"
            type="text"
            maxLength={120}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, State"
            disabled={profileLoading}
            className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0d0d12] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7c7682] focus:border-[#ff3f9b] focus:outline-none"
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
          disabled={saving || profileLoading}
          className="min-h-[48px] w-full rounded-xl bg-[#ff3f9b] px-5 py-3 text-sm font-bold text-[#180813] hover:bg-[#ff62ae] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? 'Saving Profile...' : 'Save Profile'}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {isAdmin ? (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#ff3f9b]/60 bg-[#3a1730]/50 px-4 py-2 text-xs font-bold text-[#ff78bd] hover:bg-[#3a1730] transition-colors cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Open Administrator Portal</span>
          </button>
        ) : (
          <span className="text-xs text-[#7c7682]">
            Verified account synced across devices
          </span>
        )}

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[#d5d0d8] hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
