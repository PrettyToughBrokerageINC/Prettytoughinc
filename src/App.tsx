import { useEffect, useMemo, useState } from 'react';
import { AdminView } from './components/AdminView';
import { BottomNav } from './components/BottomNav';
import { BookingsView } from './components/BookingsView';
import { EarningsView } from './components/EarningsView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { JobModal } from './components/JobModal';
import { JobsView } from './components/JobsView';
import { ProfileView } from './components/ProfileView';
import { TopBar } from './components/TopBar';
import { FirebaseProvider, useFirebase } from './lib/FirebaseContext';
import type { Job, PageTab } from './lib/types';

function BrokerageShell() {
  const {
    user,
    isAdmin,
    jobs,
    jobsLoading,
    bookings,
    allBookings,
    bookingsLoading,
    savedJobIds,
    workerProfile,
    profileLoading,
    signInWithGoogle,
    signOutUser,
    bookJob,
    cancelBooking,
    toggleSaveJob,
    saveWorkerProfile,
    createJob,
    seedSampleJobs,
    toggleJobStatus,
    adjustJobSlots,
    deleteJob,
    markBookingStatus,
  } = useFirebase();

  const [activePage, setActivePage] = useState<PageTab>('jobs');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const bookedJobIds = useMemo(
    () => new Set(bookings.filter((b) => b.status !== 'Cancelled').map((b) => b.jobId)),
    [bookings],
  );

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    setToast({ text, tone });
  };

  const handleNavigate = (page: PageTab) => {
    if (page === 'admin' && !isAdmin) {
      setActivePage('jobs');
      return;
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in successfully.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sign-in did not complete.', 'error');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    if (activePage === 'admin') {
      setActivePage('jobs');
    }
    showToast('Signed out.');
  };

  const handleBookJob = async (job: Job) => {
    await bookJob(job);
    setSelectedJob(null);
    showToast(`Booked "${job.title}". View it in My Bookings.`);
  };

  const handleCancelBooking = async (booking: (typeof bookings)[number]) => {
    await cancelBooking(booking);
    showToast(`Cancelled "${booking.jobTitle}" and released your spot.`);
  };

  const handleToggleSave = async (jobId: string) => {
    const saved = await toggleSaveJob(jobId);
    showToast(saved ? 'Shift saved to your list.' : 'Removed from saved shifts.');
    return saved;
  };

  const handleSeedJobs = async () => {
    const added = await seedSampleJobs();
    showToast(
      added > 0 ? `Added ${added} sample daily shifts.` : 'Sample shifts are already listed.',
    );
  };

  const activeModalJob = useMemo(() => {
    if (!selectedJob) return null;
    return jobs.find((j) => j.id === selectedJob.id) ?? selectedJob;
  }, [selectedJob, jobs]);

  return (
    <div className="min-h-screen flex flex-col text-white">
      <TopBar
        activePage={activePage}
        onNavigate={handleNavigate}
        user={user}
        isAdmin={isAdmin}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 right-4 left-4 md:left-auto md:w-96 z-50"
        >
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-semibold shadow-xl backdrop-blur-md ${
              toast.tone === 'success'
                ? 'border-[#ff3f9b]/60 bg-[#19111a]/95 text-white'
                : 'border-rose-500/60 bg-[#261116]/95 text-rose-100'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 md:px-6 md:pb-12">
        {activePage === 'jobs' && (
          <JobsView
            jobs={jobs}
            jobsLoading={jobsLoading}
            bookedJobIds={bookedJobIds}
            savedJobIds={savedJobIds}
            workerLocation={workerProfile?.location}
            isSignedIn={Boolean(user)}
            isAdmin={isAdmin}
            onSelectJob={setSelectedJob}
            onSeedJobs={handleSeedJobs}
          />
        )}

        {activePage === 'bookings' && (
          <BookingsView
            isSignedIn={Boolean(user)}
            bookings={bookings}
            jobs={jobs}
            bookingsLoading={bookingsLoading}
            onSignIn={handleSignIn}
            onCancelBooking={handleCancelBooking}
            onRebookJob={bookJob}
            onBrowseJobs={() => handleNavigate('jobs')}
          />
        )}

        {activePage === 'earnings' && (
          <EarningsView
            isSignedIn={Boolean(user)}
            bookings={bookings}
            onSignIn={handleSignIn}
          />
        )}

        {activePage === 'profile' && (
          <ProfileView
            user={user}
            isAdmin={isAdmin}
            workerProfile={workerProfile}
            profileLoading={profileLoading}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveProfile={saveWorkerProfile}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {activePage === 'admin' && isAdmin && (
          <AdminView
            jobs={jobs}
            allBookings={allBookings}
            onCreateJob={createJob}
            onSeedJobs={seedSampleJobs}
            onToggleJobStatus={toggleJobStatus}
            onAdjustJobSlots={adjustJobSlots}
            onDeleteJob={deleteJob}
            onMarkBookingStatus={markBookingStatus}
            onExit={() => handleNavigate('jobs')}
          />
        )}
      </main>

      <BottomNav activePage={activePage} onNavigate={handleNavigate} isAdmin={isAdmin} />

      <JobModal
        job={activeModalJob}
        isBooked={activeModalJob ? bookedJobIds.has(activeModalJob.id) : false}
        isSaved={activeModalJob ? savedJobIds.has(activeModalJob.id) : false}
        isSignedIn={Boolean(user)}
        onClose={() => setSelectedJob(null)}
        onBook={handleBookJob}
        onToggleSave={handleToggleSave}
        onSignIn={handleSignIn}
        onViewBookings={() => {
          setSelectedJob(null);
          handleNavigate('bookings');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <BrokerageShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
