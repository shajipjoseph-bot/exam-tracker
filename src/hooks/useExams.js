import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { SEED_EXAMS } from '../utils/seedExams';

/**
 * Hook to fetch all exams from Firestore
 * Falls back to seed data if Firestore is unavailable
 *
 * Usage:
 * const { exams, loading, error } = useExams();
 *
 * Sorted by exam date (upcoming first)
 */

export function useExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        setLoading(true);

        // Try Firestore first
        const q = query(
          collection(db, 'exams'),
          orderBy('examDate', 'asc')
        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          // No data in Firestore, use seed data
          console.log('No exams in Firestore, using seed data');
          const sortedSeedExams = [...SEED_EXAMS].sort((a, b) =>
            new Date(a.examDate) - new Date(b.examDate)
          );
          setExams(sortedSeedExams);
        } else {
          // Use Firestore data
          const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            registrationDeadline: doc.data().registrationDeadline?.toDate?.() || null,
            examDate: doc.data().examDate?.toDate?.() || null,
          }));
          setExams(data);
        }
        setError(null);
      } catch (err) {
        console.warn('Firestore fetch failed, using seed data:', err.message);
        // Fall back to seed data on error
        const sortedSeedExams = [...SEED_EXAMS].sort((a, b) =>
          new Date(a.examDate) - new Date(b.examDate)
        );
        setExams(sortedSeedExams);
        setError(null); // Don't show error to user
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, []);

  return { exams, loading, error };
}

/**
 * Hook to fetch a single exam by ID
 */
export function useExam(examId) {
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        setLoading(true);
        const snapshot = await getDocs(
          query(collection(db, 'exams'), where('id', '==', examId))
        );

        if (snapshot.empty) {
          throw new Error('Exam not found');
        }

        const doc = snapshot.docs[0];
        setExam({
          id: doc.id,
          ...doc.data(),
          registrationDeadline: doc.data().registrationDeadline?.toDate?.() || null,
          examDate: doc.data().examDate?.toDate?.() || null,
        });
        setError(null);
      } catch (err) {
        console.error('Error fetching exam:', err);
        setError(err.message);
        setExam(null);
      } finally {
        setLoading(false);
      }
    };

    if (examId) {
      fetchExam();
    }
  }, [examId]);

  return { exam, loading, error };
}

/**
 * Hook to get exams for a specific college
 */
export function useExamsForCollege(collegeId) {
  const { exams, loading, error } = useExams();

  const collegeExams = exams.filter(exam =>
    exam.linkedColleges?.includes(collegeId)
  );

  return { exams: collegeExams, loading, error };
}

/**
 * Helper to check if exam deadline has passed
 */
export function isDeadlinePassed(registrationDeadline) {
  if (!registrationDeadline) return false;
  return new Date(registrationDeadline) < new Date();
}

/**
 * Helper to format exam date nicely
 */
export function formatExamDate(date) {
  if (!date) return 'TBD';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
