import {
  Fan,
  Flame,
  Hammer,
  HardHat,
  Home,
  Layers,
  Paintbrush,
  Truck,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Trade } from './types';

export const TRADE_ICONS: Record<Trade, LucideIcon> = {
  'General Labor': HardHat,
  Carpentry: Hammer,
  Roofing: Home,
  Electrical: Zap,
  Plumbing: Wrench,
  Welding: Flame,
  Concrete: Layers,
  HVAC: Fan,
  Painting: Paintbrush,
  'Heavy Equipment': Truck,
};

export function formatShiftDate(dateStr: string): string {
  if (!dateStr) return 'Date to be confirmed';
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatFullShiftDate(dateStr: string): string {
  if (!dateStr) return 'Date to be confirmed';
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDateBadgeParts(dateStr: string): { month: string; day: string } {
  if (!dateStr) return { month: 'TBD', day: '--' };
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return { month: 'TBD', day: '--' };
  const month = parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const day = String(parsed.getDate());
  return { month, day };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
