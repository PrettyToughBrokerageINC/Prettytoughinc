import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_BOOTSTRAP_EMAIL, auth, db, googleProvider } from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';
import { SAMPLE_JOBS } from './seed-jobs';
import {
  type Booking,
  type BookingStatus,
  type Job,
  type JobStatus,
  type Trade,
  type WorkerProfile,
  validateJobInput,
  validateWorkerInput,
} from './types';

interface CreateJobPayload {
  title: string;
  trade: Trade;
  city: string;
  pay: number;
  date: string;
  hours: string;
  slots: number;
  requirements: string;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  jobs: Job[];
  jobsLoading: boolean;
  bookings: Booking[];
  allBookings: Booking[];
  bookingsLoading: boolean;
  savedJobIds: Set<string>;
  workerProfile: WorkerProfile | null;
  profileLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  bookJob: (job: Job) => Promise<void>;
  cancelBooking: (booking: Booking) => Promise<void>;
  toggleSaveJob: (jobId: string) => Promise<boolean>;
  saveWorkerProfile: (input: { name: string; trade: Trade; location: string }) => Promise<void>;
  createJob: (input: CreateJobPayload) => Promise<void>;
  seedSampleJobs: () => Promise<number>;
  toggleJobStatus: (job: Job) => Promise<void>;
  adjustJobSlots: (job: Job, delta: number) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;
  markBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  const [workerProfile, setWorkerProfile] = useState<WorkerProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const isBootstrap =
        Boolean(nextUser.emailVerified) &&
        nextUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

      if (isBootstrap) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Load jobs (open jobs publicly; all jobs when admin)
  useEffect(() => {
    if (!authReady) return;
    setJobsLoading(true);
    const jobsPath = 'jobs';
    const q = isAdmin
      ? query(collection(db, jobsPath), orderBy('date', 'asc'), limit(100))
      : query(collection(db, jobsPath), where('status', '==', 'open'), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextJobs: Job[] = snapshot.docs
          .map((d) => d.data() as Job)
          .sort((a, b) => a.date.localeCompare(b.date));
        setJobs(nextJobs);
        setJobsLoading(false);
      },
      (error) => {
        setJobsLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, jobsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  // Load current worker's bookings
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) {
      setBookings([]);
      setBookingsLoading(false);
      return;
    }

    setBookingsLoading(true);
    const bookingsPath = 'bookings';
    const q = query(collection(db, bookingsPath), where('workerId', '==', uid), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextBookings: Booking[] = snapshot.docs
          .map((d) => d.data() as Booking)
          .sort((a, b) => a.date.localeCompare(b.date));
        setBookings(nextBookings);
        setBookingsLoading(false);
      },
      (error) => {
        setBookingsLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, bookingsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Load current worker's saved jobs
  useEffect(() => {
    if (!authReady || !uid) {
      setSavedJobIds(new Set());
      return;
    }

    const savedPath = `workers/${uid}/saved`;
    const q = query(collection(db, 'workers', uid, 'saved'), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const ids = new Set<string>();
        snapshot.docs.forEach((d) => ids.add(d.id));
        setSavedJobIds(ids);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, savedPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Load all bookings for Admin review & completion management
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setAllBookings([]);
      return;
    }

    const bookingsPath = 'bookings';
    const q = query(collection(db, bookingsPath), orderBy('createdAt', 'desc'), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setAllBookings(snapshot.docs.map((d) => d.data() as Booking));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, bookingsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return unsubscribe;
  }, [authReady, uid, isAdmin]);

  // Load worker profile
  useEffect(() => {
    if (!authReady || !uid) {
      setWorkerProfile(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    const workerDocPath = `workers/${uid}`;
    const unsubscribe = onSnapshot(
      doc(db, 'workers', uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setWorkerProfile(snapshot.data() as WorkerProfile);
        } else {
          setWorkerProfile(null);
        }
        setProfileLoading(false);
      },
      (error) => {
        setProfileLoading(false);
        try {
          handleFirestoreError(error, OperationType.GET, workerDocPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const bookJob = async (job: Job) => {
    if (!user) {
      throw new Error('Please sign in to book a shift.');
    }
    const bookingId = `${job.id}_${user.uid}`;
    const jobRef = doc(db, 'jobs', job.id);
    const bookingRef = doc(db, 'bookings', bookingId);
    const workerName = (workerProfile?.name || user.displayName || user.email?.split('@')[0] || 'Worker')
      .trim()
      .slice(0, 100);

    try {
      await runTransaction(db, async (transaction) => {
        const freshJobSnap = await transaction.get(jobRef);
        if (!freshJobSnap.exists()) {
          throw new Error('This job listing is no longer available.');
        }
        const freshJob = freshJobSnap.data() as Job;
        if (freshJob.status !== 'open' || freshJob.slots < 1) {
          throw new Error('No spots remain for this shift.');
        }
        const existingBookingSnap = await transaction.get(bookingRef);

        if (existingBookingSnap.exists()) {
          const existingBooking = existingBookingSnap.data() as Booking;
          if (existingBooking.status !== 'Cancelled') {
            throw new Error('You have already booked this shift.');
          }

          transaction.update(jobRef, {
            slots: freshJob.slots - 1,
            updatedAt: serverTimestamp(),
          });

          transaction.update(bookingRef, {
            status: 'Upcoming',
            updatedAt: serverTimestamp(),
          });
          return;
        }

        transaction.update(jobRef, {
          slots: freshJob.slots - 1,
          updatedAt: serverTimestamp(),
        });

        transaction.set(bookingRef, {
          id: bookingId,
          jobId: freshJob.id,
          workerId: user.uid,
          workerName,
          jobTitle: freshJob.title,
          trade: freshJob.trade,
          city: freshJob.city,
          pay: freshJob.pay,
          date: freshJob.date,
          hours: freshJob.hours,
          status: 'Upcoming',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('already booked') ||
          error.message.includes('No spots') ||
          error.message.includes('no longer available'))
      ) {
        throw error;
      }
      handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
    }
  };

  const cancelBooking = async (booking: Booking) => {
    if (!user) {
      throw new Error('Please sign in to manage bookings.');
    }
    if (booking.status !== 'Upcoming') {
      throw new Error('Only upcoming shifts can be cancelled.');
    }

    const bookingRef = doc(db, 'bookings', booking.id);
    const jobRef = doc(db, 'jobs', booking.jobId);

    try {
      await runTransaction(db, async (transaction) => {
        const jobSnap = await transaction.get(jobRef);
        if (jobSnap.exists()) {
          const freshJob = jobSnap.data() as Job;
          transaction.update(jobRef, {
            slots: freshJob.slots + 1,
            updatedAt: serverTimestamp(),
          });
        }
        transaction.update(bookingRef, {
          status: 'Cancelled',
          updatedAt: serverTimestamp(),
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  const toggleSaveJob = async (jobId: string): Promise<boolean> => {
    if (!user) {
      throw new Error('Please sign in to save jobs.');
    }
    const savedRef = doc(db, 'workers', user.uid, 'saved', jobId);
    const currentlySaved = savedJobIds.has(jobId);

    try {
      if (currentlySaved) {
        await deleteDoc(savedRef);
        return false;
      }
      await setDoc(savedRef, {
        jobId,
        savedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(
        error,
        currentlySaved ? OperationType.DELETE : OperationType.CREATE,
        `workers/${user.uid}/saved/${jobId}`,
      );
    }
  };

  const saveWorkerProfile = async (input: { name: string; trade: Trade; location: string }) => {
    if (!user) {
      throw new Error('Please sign in to save your profile.');
    }
    const validationError = validateWorkerInput(input);
    if (validationError) {
      throw new Error(validationError);
    }

    const name = input.name.trim();
    const location = input.location.trim();
    const workerRef = doc(db, 'workers', user.uid);

    try {
      const existing = await getDoc(workerRef);
      if (existing.exists()) {
        await updateDoc(workerRef, {
          name,
          trade: input.trade,
          location,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(workerRef, {
          uid: user.uid,
          name,
          email: user.email || '',
          trade: input.trade,
          location,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `workers/${user.uid}`);
    }
  };

  const createJob = async (input: CreateJobPayload) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in required.');
    }
    const validationError = validateJobInput(input);
    if (validationError) {
      throw new Error(validationError);
    }

    const jobRef = doc(collection(db, 'jobs'));
    const jobId = jobRef.id;

    try {
      await setDoc(jobRef, {
        id: jobId,
        title: input.title.trim(),
        trade: input.trade,
        city: input.city.trim(),
        pay: Number(input.pay),
        date: input.date,
        hours: input.hours.trim(),
        slots: Math.trunc(input.slots),
        requirements: input.requirements.trim(),
        status: 'open',
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `jobs/${jobId}`);
    }
  };

  const seedSampleJobs = async (): Promise<number> => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in required.');
    }

    try {
      const batch = writeBatch(db);
      let count = 0;

      for (const sample of SAMPLE_JOBS) {
        const ref = doc(db, 'jobs', sample.id);
        const existing = await getDoc(ref);
        if (!existing.exists()) {
          batch.set(ref, {
            id: sample.id,
            title: sample.title,
            trade: sample.trade,
            city: sample.city,
            pay: sample.pay,
            date: sample.date,
            hours: sample.hours,
            slots: sample.slots,
            requirements: sample.requirements,
            status: 'open',
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          count++;
        }
      }

      if (count > 0) {
        await batch.commit();
      }
      return count;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'jobs');
    }
  };

  const toggleJobStatus = async (job: Job) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in required.');
    }
    const nextStatus: JobStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await updateDoc(doc(db, 'jobs', job.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `jobs/${job.id}`);
    }
  };

  const adjustJobSlots = async (job: Job, delta: number) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in required.');
    }
    const nextSlots = Math.max(0, Math.min(500, job.slots + delta));
    if (nextSlots === job.slots) return;
    try {
      await updateDoc(doc(db, 'jobs', job.id), {
        slots: nextSlots,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `jobs/${job.id}`);
    }
  };

  const deleteJob = async (jobId: string) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in required.');
    }
    try {
      await deleteDoc(doc(db, 'jobs', jobId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `jobs/${jobId}`);
    }
  };

  const markBookingStatus = async (bookingId: string, status: BookingStatus) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in required.');
    }
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const value = useMemo<FirebaseContextValue>(
    () => ({
      authReady,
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
    }),
    [
      authReady,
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
    ],
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
