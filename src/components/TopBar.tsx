import { Hammer, LogIn, LogOut } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { PageTab } from '../lib/types';

interface TopBarProps {
  activePage: PageTab;
  onNavigate: (page: PageTab) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function TopBar({
  activePage,
  onNavigate,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const navItems: { id: PageTab; label: string }[] = [
    { id: 'jobs', label: 'Jobs' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'earnings', label: 'Earnings' },
    { id: 'profile', label: 'Profile' },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin' });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08080b]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b] rounded-lg"
        >
          <Hammer className="h-5 w-5 text-[#ff3f9b]" aria-hidden="true" />
          <span className="font-display text-2xl italic font-bold tracking-tight text-[#ff3f9b]">
            Pretty Tough
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b] rounded ${
                  isActive
                    ? 'text-white'
                    : 'text-[#aaa4ae] hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#ff3f9b]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-[#141419] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:border-[#ff3f9b]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#ff3f9b]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#ff3f9b] px-4 py-2 text-xs font-bold text-[#180813] whitespace-nowrap shrink-0 hover:bg-[#ff62ae] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
