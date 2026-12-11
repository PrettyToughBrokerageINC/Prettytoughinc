import { useMemo, useState } from 'react';
import { Bookmark, Hammer, Heart, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { formatCurrency, formatShiftDate, TRADE_ICONS } from '../lib/trades';
import { TRADES, type Job, type Trade } from '../lib/types';

interface JobsViewProps {
  jobs: Job[];
  jobsLoading: boolean;
  bookedJobIds: Set<string>;
  savedJobIds: Set<string>;
  workerLocation?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  onSelectJob: (job: Job) => void;
  onSeedJobs: () => Promise<void>;
}

const WORKFLOW_STEPS = [
  { num: '01.', title: 'Find Daily Jobs', sub: 'in your area' },
  { num: '02.', title: 'Book Shifts', sub: 'that fit your schedule' },
  { num: '03.', title: 'Get Paid', sub: 'for your hard work' },
  { num: '04.', title: 'Build Your Future', sub: 'one job at a time' },
];

export function JobsView({
  jobs,
  jobsLoading,
  bookedJobIds,
  savedJobIds,
  workerLocation,
  isSignedIn,
  isAdmin,
  onSelectJob,
  onSeedJobs,
}: JobsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<'All' | 'Saved' | Trade>('All');
  const [seeding, setSeeding] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [craftImgFailed, setCraftImgFailed] = useState(false);
  const [showcaseImgFailed, setShowcaseImgFailed] = useState(false);

  const existingIds = useMemo(() => new Set(jobs.map((j) => j.id)), [jobs]);
  const missingSeedCount = useMemo(
    () =>
      [
        'seed-labor-charlotte',
        'seed-labor-dc',
        'seed-labor-arlington',
        'seed-concrete-1',
        'seed-carpentry-2',
        'seed-roofing-3',
        'seed-labor-4',
        'seed-electrical-5',
      ].filter((id) => !existingIds.has(id)).length,
    [existingIds],
  );

  const openJobs = useMemo(() => jobs.filter((job) => job.status === 'open'), [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return openJobs.filter((job) => {
      const matchesTrade =
        selectedTrade === 'All'
          ? true
          : selectedTrade === 'Saved'
            ? savedJobIds.has(job.id)
            : job.trade === selectedTrade;
      const matchesSearch =
        !q ||
        [job.title, job.city, job.trade, job.requirements].join(' ').toLowerCase().includes(q);
      return matchesTrade && matchesSearch;
    });
  }, [openJobs, savedJobIds, searchQuery, selectedTrade]);

  const handleSeedClick = async () => {
    setSeeding(true);
    try {
      await onSeedJobs();
    } finally {
      setSeeding(false);
    }
  };

  const handleFilterNearMe = () => {
    if (!workerLocation?.trim()) return;
    const cityPart = workerLocation.split(',')[0].trim();
    setSearchQuery((prev) => (prev.toLowerCase() === cityPart.toLowerCase() ? '' : cityPart));
  };

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch pt-1">
        <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#543047] bg-[#110e15] p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2.5">
              <Hammer className="h-5 w-5 text-[#ff3f9b]" aria-hidden="true" />
              <div>
                <div className="font-display text-2xl italic font-bold leading-none text-[#ff3f9b]">
                  Pretty Tough
                </div>
                <div className="mt-1 text-[10px] font-semibold tracking-[0.4em] text-[#aaa4ae]">
                  BROKERAGE
                </div>
              </div>
            </div>

            <div className="mt-5 text-sm font-extrabold tracking-wide text-[#ff3f9b]">
              WORK. BOOK. BUILD.
            </div>
            <h1
              className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Find Work That Works for{' '}
              <span className="font-display italic font-bold text-[#ff3f9b]">You</span>
            </h1>
            <p className="mt-3 text-sm text-[#d5d0d8] leading-relaxed max-w-lg">
              Built for blue-collar workers of every background who make our world work—helping you book honest shifts the day you need them to provide for your family.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa4ae]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jobs by city, state, or zip"
                  aria-label="Search jobs by city, state, or zip"
                  className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0a090d] pl-10 pr-4 text-sm text-white placeholder:text-[#7c7682] focus:border-[#ff3f9b] focus:outline-none transition-colors"
                />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="min-h-[48px] rounded-xl border border-white/15 bg-[#19141d] px-4 text-xs font-semibold text-[#d5d0d8] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              )}
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-[#aaa4ae]">
                <MapPin className="h-3.5 w-3.5 text-[#ff78bd]" aria-hidden="true" />
                <span>Near you:</span>
                {workerLocation?.trim() ? (
                  <button
                    type="button"
                    onClick={handleFilterNearMe}
                    className="font-semibold text-[#ff78bd] hover:text-[#ff3f9b] underline-offset-2 hover:underline cursor-pointer"
                  >
                    {workerLocation}
                  </button>
                ) : (
                  <span className="text-[#d5d0d8]">All active job sites</span>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 text-[#c7c1ca]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#ff3f9b]" aria-hidden="true" />
                <span>Exclusive for construction workers</span>
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[340px] rounded-2xl border border-[#543047] overflow-hidden bg-[#141019]">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/diverse_crew_hero_1797018000329.jpg"
              alt="Diverse crew of skilled blue-collar construction workers of all races standing together at a job site"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-8 text-center">
              <Hammer className="h-12 w-12 text-[#ff3f9b]" aria-hidden="true" />
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080b]/90 via-[#08080b]/25 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <p className="text-sm sm:text-base font-bold text-white leading-snug">
              Every trade. Every background. Ready to work today.
            </p>
            <p className="mt-1 text-xs text-[#d5d0d8]">
              Same-day shift access for the builders who keep communities moving forward.
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Workflow Strip */}
      <section
        aria-label="How Pretty Tough Brokerage works"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-white/10 bg-[#110f16] p-4 sm:p-5"
      >
        {WORKFLOW_STEPS.map((step) => (
          <div key={step.num} className="space-y-0.5">
            <div className="text-xs font-bold text-[#ff3f9b] font-mono-num">{step.num}</div>
            <div className="text-sm font-bold text-white">{step.title}</div>
            <div className="text-xs text-[#aaa4ae]">{step.sub}</div>
          </div>
        ))}
      </section>

      {/* Top Trades Filter Grid */}
      <section aria-labelledby="trades-heading">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 id="trades-heading" className="text-base font-bold text-white">
            Top Trades
          </h2>
          <div className="flex items-center gap-4">
            <span className="font-mono-num text-xs text-[#aaa4ae]">
              {filteredJobs.length} {filteredJobs.length === 1 ? 'shift' : 'shifts'} listed
            </span>
            {selectedTrade !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedTrade('All')}
                className="text-xs font-semibold text-[#ff78bd] hover:text-[#ff3f9b] cursor-pointer whitespace-nowrap"
              >
                View all
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          <button
            type="button"
            onClick={() => setSelectedTrade('All')}
            className={`min-h-[68px] flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b] ${
              selectedTrade === 'All'
                ? 'border-[#ff3f9b] bg-[#3a1730]/80 text-white'
                : 'border-[#4a263b] bg-[#100d13] text-[#d5d0d8] hover:border-[#ff3f9b]/60 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#ff3f9b]" aria-hidden="true" />
            <span className="text-xs font-semibold leading-tight">All Jobs</span>
          </button>

          {isSignedIn && savedJobIds.size > 0 && (
            <button
              type="button"
              onClick={() => setSelectedTrade('Saved')}
              className={`min-h-[68px] flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b] ${
                selectedTrade === 'Saved'
                  ? 'border-[#ff3f9b] bg-[#3a1730]/80 text-white'
                  : 'border-[#4a263b] bg-[#100d13] text-[#d5d0d8] hover:border-[#ff3f9b]/60 hover:text-white'
              }`}
            >
              <Bookmark className="h-4 w-4 text-[#ff3f9b]" aria-hidden="true" />
              <span className="text-xs font-semibold leading-tight">
                Saved ({savedJobIds.size})
              </span>
            </button>
          )}

          {TRADES.map((trade) => {
            const Icon = TRADE_ICONS[trade];
            const isActive = selectedTrade === trade;
            return (
              <button
                key={trade}
                type="button"
                onClick={() => setSelectedTrade(trade)}
                className={`min-h-[68px] flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b] ${
                  isActive
                    ? 'border-[#ff3f9b] bg-[#3a1730]/80 text-white'
                    : 'border-[#4a263b] bg-[#100d13] text-[#d5d0d8] hover:border-[#ff3f9b]/60 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 text-[#ff3f9b]" aria-hidden="true" />
                <span className="text-xs font-semibold leading-tight">{trade}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Available Daily Jobs */}
      <section aria-labelledby="jobs-heading">
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h2 id="jobs-heading" className="text-base font-bold text-white">
            Available Daily Jobs
          </h2>
          <span className="text-xs text-[#aaa4ae]">Tap a shift for requirements & booking</span>
        </div>

        {isAdmin && missingSeedCount > 0 && openJobs.length > 0 && (
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#ff3f9b]/50 bg-[#24111e] px-4 py-3.5">
            <p className="text-xs text-[#e5dfe7]">
              {missingSeedCount} featured daily {missingSeedCount === 1 ? 'shift' : 'shifts'} ready to publish (including General Labor Helper in Charlotte, NC, Washington, DC, and Arlington, VA).
            </p>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedClick}
              className="min-h-[40px] rounded-xl bg-[#ff3f9b] px-4 py-2 text-xs font-bold text-[#180813] hover:bg-[#ff62ae] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {seeding ? 'Publishing...' : `Publish ${missingSeedCount} Featured`}
            </button>
          </div>
        )}

        {jobsLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-28 rounded-2xl border border-white/10 bg-[#141419]/70 animate-pulse"
              />
            ))}
          </div>
        ) : filteredJobs.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {filteredJobs.map((job) => {
              const Icon = TRADE_ICONS[job.trade];
              const isBooked = bookedJobIds.has(job.id);
              const isSaved = savedJobIds.has(job.id);
              const isFull = job.slots < 1;

              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => onSelectJob(job)}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-[#543047] bg-[#141219] p-4 text-left transition-colors hover:border-[#ff3f9b] hover:bg-[#191520] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff3f9b]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#32152a] text-[#ff3f9b]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-[15px] font-bold text-white group-hover:text-[#ff78bd] transition-colors">
                        {job.title}
                      </h3>
                      {isSaved && (
                        <Heart
                          className="h-3.5 w-3.5 shrink-0 fill-[#ff3f9b] text-[#ff3f9b]"
                          aria-label="Saved shift"
                        />
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#c7c1ca]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#ff78bd]" aria-hidden="true" />
                        {job.city}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#aaa4ae]">{job.trade}</span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num text-xs text-[#aaa4ae]">
                      <span>{formatShiftDate(job.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.hours}</span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="font-mono-num text-lg font-extrabold text-[#ff3f9b]">
                      {formatCurrency(job.pay)}
                    </div>
                    <div className="text-[11px] text-[#aaa4ae]">per day</div>
                    <div
                      className={`mt-1 font-mono-num text-[11px] font-semibold ${
                        isBooked
                          ? 'text-emerald-400'
                          : isFull
                            ? 'text-amber-300'
                            : 'text-[#d5d0d8]'
                      }`}
                    >
                      {isBooked ? 'Booked' : isFull ? 'Full' : `${job.slots} open`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#141419] px-6 py-12 text-center">
            <p className="text-sm text-[#c7c1ca]">
              {openJobs.length === 0
                ? 'No open daily shifts are published yet.'
                : 'No shifts match your current trade or search filter.'}
            </p>
            {openJobs.length === 0 && isAdmin && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedClick}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#ff3f9b] px-5 py-2.5 text-xs font-bold text-[#180813] hover:bg-[#ff62ae] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {seeding ? 'Publishing Shifts...' : 'Publish Featured Shifts (8)'}
              </button>
            )}
          </div>
        )}
      </section>

      {/* Mission & Community Showcase */}
      <section
        aria-labelledby="mission-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-[#38303a] bg-[#110f16] p-6 sm:p-8"
      >
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <div className="text-xs font-bold tracking-wide text-[#ff3f9b]">
              Our Drive & Mission
            </div>
            <h2
              id="mission-heading"
              className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white"
              style={{ textWrap: 'balance' }}
            >
              Work the day you need it, for the family counting on you
            </h2>
            <p className="mt-3 text-sm text-[#d5d0d8] leading-relaxed">
              Blue-collar tradespeople build every home, bridge, and skyline. Pretty Tough Brokerage connects skilled workers of all backgrounds directly to open daily shifts—with clear day rates, honest site expectations, and zero waiting weeks for an opportunity.
            </p>
          </div>

          <div className="border-t border-white/10 pt-4 text-xs text-[#c7c1ca]">
            Secure. Simple. Built for construction workers.
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          <div className="relative min-h-[200px] rounded-xl overflow-hidden border border-[#543047] bg-[#19141d]">
            {!craftImgFailed ? (
              <img
                src="/src/assets/images/trade_team_craft_1797018001017.jpg"
                alt="Diverse construction tradespeople collaborating on framing and electrical site work"
                referrerPolicy="no-referrer"
                onError={() => setCraftImgFailed(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-xs text-[#aaa4ae]">
                Skilled framing & electrical crew
              </div>
            )}
          </div>

          <div className="relative min-h-[200px] rounded-xl overflow-hidden border border-[#543047] bg-[#19141d]">
            {!showcaseImgFailed ? (
              <img
                src="/assets/aistudio/3206584fed03a22bc67a26a87dd5f76dafda550487927da3d3a3da36f131c7e1_d099de2f.png"
                alt="Pretty Tough Brokerage worker community and daily shift booking experience"
                referrerPolicy="no-referrer"
                onError={() => setShowcaseImgFailed(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-xs text-[#aaa4ae]">
                Pretty Tough Brokerage overview
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
