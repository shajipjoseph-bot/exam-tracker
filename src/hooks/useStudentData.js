import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  deleteDoc
} from 'firebase/firestore';

/**
 * Hook to manage student's exam tracking
 *
 * Usage:
 * const { exams, addExam, removeExam, updateExamStatus } = useStudentExams();
 */

export function useStudentExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const fetchExams = async () => {
      try {
        setLoading(true);
        const snapshot = await getDocs(
          query(
            collection(db, `students/${user.uid}/exams`),
            where('userId', '==', user.uid)
          )
        );

        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        setExams(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching student exams:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, [user]);

  const addExam = async (examId, examData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const docRef = doc(db, `students/${user.uid}/exams`, examId);
      await setDoc(docRef, {
        examId,
        userId: user.uid,
        status: 'registered', // registered | appeared | result
        score: null,
        rank: null,
        hallTicket: null,
        notes: '',
        addedAt: new Date(),
        ...examData
      });

      setExams([...exams, { id: examId, examId, userId: user.uid, status: 'registered' }]);
    } catch (err) {
      console.error('Error adding exam:', err);
      throw err;
    }
  };

  const removeExam = async (examId) => {
    if (!user) throw new Error('User not authenticated');

    try {
      await deleteDoc(doc(db, `students/${user.uid}/exams`, examId));
      setExams(exams.filter(e => e.id !== examId));
    } catch (err) {
      console.error('Error removing exam:', err);
      throw err;
    }
  };

  const updateExamStatus = async (examId, status, data = {}) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const docRef = doc(db, `students/${user.uid}/exams`, examId);
      await updateDoc(docRef, {
        status,
        ...data,
        updatedAt: new Date()
      });

      setExams(exams.map(e =>
        e.id === examId ? { ...e, status, ...data } : e
      ));
    } catch (err) {
      console.error('Error updating exam status:', err);
      throw err;
    }
  };

  return { exams, loading, error, addExam, removeExam, updateExamStatus };
}

/**
 * Hook to manage student's college shortlist
 */

export function useStudentColleges() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const fetchColleges = async () => {
      try {
        setLoading(true);
        const snapshot = await getDocs(
          query(
            collection(db, `students/${user.uid}/colleges`),
            where('userId', '==', user.uid)
          )
        );

        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        setColleges(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching shortlist:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [user]);

  const addCollege = async (collegeId, collegeData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const docRef = doc(db, `students/${user.uid}/colleges`, collegeId);
      await setDoc(docRef, {
        collegeId,
        userId: user.uid,
        shortlisted: true,
        notes: '',
        eligibility: 'pending', // pending | eligible | waitlist | not_eligible
        addedAt: new Date(),
        ...collegeData
      });

      setColleges([...colleges, { id: collegeId, collegeId, userId: user.uid }]);
    } catch (err) {
      console.error('Error adding college:', err);
      throw err;
    }
  };

  const removeCollege = async (collegeId) => {
    if (!user) throw new Error('User not authenticated');

    try {
      await deleteDoc(doc(db, `students/${user.uid}/colleges`, collegeId));
      setColleges(colleges.filter(c => c.id !== collegeId));
    } catch (err) {
      console.error('Error removing college:', err);
      throw err;
    }
  };

  const updateCollege = async (collegeId, data) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const docRef = doc(db, `students/${user.uid}/colleges`, collegeId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date()
      });

      setColleges(colleges.map(c =>
        c.id === collegeId ? { ...c, ...data } : c
      ));
    } catch (err) {
      console.error('Error updating college:', err);
      throw err;
    }
  };

  return { colleges, loading, error, addCollege, removeCollege, updateCollege };
}

/**
 * Hook to get student's selected categories
 */

export function useStudentCategories() {
  const [categories, setCategories] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const stored = localStorage.getItem(`user_${user.uid}_categories`);
    if (stored) {
      try {
        setCategories(JSON.parse(stored));
      } catch (err) {
        console.error('Error parsing categories:', err);
      }
    }
  }, [user]);

  const setUserCategories = (newCategories) => {
    if (!user) return;
    localStorage.setItem(`user_${user.uid}_categories`, JSON.stringify(newCategories));
    setCategories(newCategories);
  };

  return { categories, setUserCategories };
}
