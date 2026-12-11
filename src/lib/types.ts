export const TRADES = [
  'General Labor',
  'Carpentry',
  'Roofing',
  'Electrical',
  'Plumbing',
  'Welding',
  'Concrete',
  'HVAC',
  'Painting',
  'Heavy Equipment',
] as const;

export type Trade = (typeof TRADES)[number];

export type PageTab = 'jobs' | 'bookings' | 'earnings' | 'profile' | 'admin';

export type JobStatus = 'open' | 'closed';
export type BookingStatus = 'Upcoming' | 'Completed' | 'Cancelled';

export interface Job {
  id: string;
  title: string;
  trade: Trade;
  city: string;
  pay: number;
  date: string;
  hours: string;
  slots: number;
  requirements: string;
  status: JobStatus;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Booking {
  id: string;
  jobId: string;
  workerId: string;
  workerName: string;
  jobTitle: string;
  trade: Trade;
  city: string;
  pay: number;
  date: string;
  hours: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WorkerProfile {
  uid: string;
  name: string;
  email: string;
  trade: Trade;
  location: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function isValidTrade(value: string): value is Trade {
  return (TRADES as readonly string[]).includes(value);
}

export function validateWorkerInput(input: {
  name: string;
  trade: string;
  location: string;
}): string | null {
  const name = input.name.trim();
  const location = input.location.trim();
  if (name.length < 1 || name.length > 100) {
    return 'Full name must be between 1 and 100 characters.';
  }
  if (!isValidTrade(input.trade)) {
    return 'Please select a valid construction trade.';
  }
  if (location.length > 120) {
    return 'Home city / state must be 120 characters or fewer.';
  }
  return null;
}

export function validateJobInput(input: {
  title: string;
  trade: string;
  city: string;
  pay: number;
  date: string;
  hours: string;
  slots: number;
  requirements: string;
}): string | null {
  const title = input.title.trim();
  const city = input.city.trim();
  const hours = input.hours.trim();
  const requirements = input.requirements.trim();

  if (title.length < 2 || title.length > 120) {
    return 'Job title must be between 2 and 120 characters.';
  }
  if (!isValidTrade(input.trade)) {
    return 'Please select a valid trade.';
  }
  if (city.length < 2 || city.length > 100) {
    return 'City / state must be between 2 and 100 characters.';
  }
  if (!Number.isFinite(input.pay) || input.pay < 1 || input.pay > 5000) {
    return 'Daily pay must be between $1 and $5,000.';
  }
  if (!DATE_PATTERN.test(input.date)) {
    return 'Please choose a valid shift date (YYYY-MM-DD).';
  }
  if (hours.length < 3 || hours.length > 60) {
    return 'Hours must be between 3 and 60 characters.';
  }
  if (!Number.isInteger(input.slots) || input.slots < 0 || input.slots > 500) {
    return 'Worker slots must be a whole number between 0 and 500.';
  }
  if (requirements.length < 2 || requirements.length > 500) {
    return 'Requirements must be between 2 and 500 characters.';
  }
  return null;
}
