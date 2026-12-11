import { Briefcase, CalendarCheck, DollarSign, ShieldCheck, User } from 'lucide-react';
import type { PageTab } from '../lib/types';

interface BottomNavProps {
  activePage: PageTab;
  onNavigate: (page: PageTab) => void;
  isAdmin: boolean;
}

export function BottomNav({ activePage, onNavigate, isAdmin }: BottomNavProps) {
  const items: { id: PageTab; label: string; icon: typeof Briefcase }[] = [
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'earnings', label: 'Earnings', icon: DollarSign },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  if (isAdmin) {
    items.push({ id: 'admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-white/10 bg-[#0d0d12]/95 backdrop-blur-md pb-safe"
    >
      <div className={`grid ${isAdmin ? 'grid-cols-5' : 'grid-cols-4'} items-center h-16 px-1`}>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] rounded-lg px-1 py-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b] ${
                isActive ? 'text-[#ff3f9b]' : 'text-[#aaa4ae] hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="mt-1 text-[11px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
