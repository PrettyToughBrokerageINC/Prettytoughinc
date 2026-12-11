import type { Trade } from './types';

export interface SampleJobSeed {
  id: string;
  title: string;
  trade: Trade;
  city: string;
  pay: number;
  date: string;
  hours: string;
  slots: number;
  requirements: string;
}

export const SAMPLE_JOBS: SampleJobSeed[] = [
  {
    id: 'seed-labor-charlotte',
    title: 'General Labor Helper – Day Shift',
    trade: 'General Labor',
    city: 'Charlotte, NC',
    pay: 175,
    date: '2026-12-12',
    hours: '7:00 AM – 3:30 PM',
    slots: 6,
    requirements: 'Hard hat, steel-toe boots, work gloves, high-visibility vest, reliable transportation',
  },
  {
    id: 'seed-labor-dc',
    title: 'General Labor Helper – Day Shift',
    trade: 'General Labor',
    city: 'Washington, DC',
    pay: 195,
    date: '2026-12-13',
    hours: '7:00 AM – 3:30 PM',
    slots: 5,
    requirements: 'Hard hat, steel-toe boots, work gloves, high-visibility vest, reliable transportation',
  },
  {
    id: 'seed-labor-arlington',
    title: 'General Labor Helper – Day Shift',
    trade: 'General Labor',
    city: 'Arlington, VA',
    pay: 190,
    date: '2026-12-14',
    hours: '7:00 AM – 3:30 PM',
    slots: 5,
    requirements: 'Hard hat, steel-toe boots, work gloves, high-visibility vest, reliable transportation',
  },
  {
    id: 'seed-concrete-1',
    title: 'Concrete Pour – Day Shift',
    trade: 'Concrete',
    city: 'Pensacola, FL',
    pay: 180,
    date: '2026-12-12',
    hours: '7:00 AM – 3:30 PM',
    slots: 5,
    requirements: 'Hard hat, steel-toe boots, high-visibility vest, reliable transportation',
  },
  {
    id: 'seed-carpentry-2',
    title: 'Framing – Day Shift',
    trade: 'Carpentry',
    city: 'Gulf Breeze, FL',
    pay: 190,
    date: '2026-12-13',
    hours: '7:00 AM – 3:30 PM',
    slots: 3,
    requirements: 'Basic framing experience, tool belt, steel-toe boots',
  },
  {
    id: 'seed-roofing-3',
    title: 'Roofing Crew – Day Shift',
    trade: 'Roofing',
    city: 'Pensacola, FL',
    pay: 200,
    date: '2026-12-14',
    hours: '7:00 AM – 3:30 PM',
    slots: 4,
    requirements: 'Roofing experience, fall protection, work boots',
  },
  {
    id: 'seed-labor-4',
    title: 'General Labor – Site Cleanup',
    trade: 'General Labor',
    city: 'Navarre, FL',
    pay: 160,
    date: '2026-12-15',
    hours: '8:00 AM – 4:00 PM',
    slots: 6,
    requirements: 'Ability to lift, work gloves, closed-toe boots',
  },
  {
    id: 'seed-electrical-5',
    title: 'Electrical Helper',
    trade: 'Electrical',
    city: 'Milton, FL',
    pay: 185,
    date: '2026-12-16',
    hours: '7:30 AM – 4:00 PM',
    slots: 2,
    requirements: 'Electrical helper experience, PPE, reliable transportation',
  },
];
