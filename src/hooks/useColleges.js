import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { SEED_COLLEGES } from '../utils/seedExams';

/**
 * Hook to fetch colleges from Firestore
 * Falls back to seed data if Firestore is unavailable
 *
 * Usage:
 * const { colleges, loading, error } = useColleges();
 *
 * With filters:
 * const { colleges } = useColleges({ state: 'Karnataka', type: 'Private' });
 */

export function useColleges(filters = {}) {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        setLoading(true);
        let q = collection(db, 'colleges');

        // Build query with filters
        const queryConstraints = [];
        if (filters.state) {
          queryConstraints.push(where('state', '==', filters.state));
        }
        if (filters.type) {
          queryConstraints.push(where('type', '==', filters.type));
        }

        // If no filters, get all colleges
        if (queryConstraints.length > 0) {
          q = query(q, ...queryConstraints);
        }

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          // No data in Firestore, use seed data
          console.log('No colleges in Firestore, using seed data');
          let data = [...SEED_COLLEGES];

          // Apply local filters to seed data
          if (filters.state) {
            data = data.filter(c => c.state === filters.state);
          }
          if (filters.type) {
            data = data.filter(c => c.type === filters.type);
          }

          // Sort by NIRF ranking
          data.sort((a, b) => {
            if (!a.nirf) return 1;
            if (!b.nirf) return -1;
            return a.nirf - b.nirf;
          });

          setColleges(data);
        } else {
          // Use Firestore data
          const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));

          // Sort by NIRF ranking (if available)
          data.sort((a, b) => {
            if (!a.nirf) return 1;
            if (!b.nirf) return -1;
            return a.nirf - b.nirf;
          });

          setColleges(data);
        }
        setError(null);
      } catch (err) {
        console.warn('Firestore fetch failed, using seed data:', err.message);
        // Fall back to seed data on error
        let data = [...SEED_COLLEGES];

        // Apply local filters to seed data
        if (filters.state) {
          data = data.filter(c => c.state === filters.state);
        }
        if (filters.type) {
          data = data.filter(c => c.type === filters.type);
        }

        // Sort by NIRF ranking
        data.sort((a, b) => {
          if (!a.nirf) return 1;
          if (!b.nirf) return -1;
          return a.nirf - b.nirf;
        });

        setColleges(data);
        setError(null); // Don't show error to user
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [JSON.stringify(filters)]);

  return { colleges, loading, error };
}

/**
 * Hook to fetch a single college by ID
 */
export function useCollege(collegeId) {
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCollege = async () => {
      try {
        setLoading(true);
        const snapshot = await getDocs(
          query(collection(db, 'colleges'), where('id', '==', collegeId))
        );

        if (snapshot.empty) {
          throw new Error('College not found');
        }

        const doc = snapshot.docs[0];
        setCollege({
          id: doc.id,
          ...doc.data()
        });
        setError(null);
      } catch (err) {
        console.error('Error fetching college:', err);
        setError(err.message);
        setCollege(null);
      } finally {
        setLoading(false);
      }
    };

    if (collegeId) {
      fetchCollege();
    }
  }, [collegeId]);

  return { college, loading, error };
}

/**
 * Get unique values for filtering
 */
export function useCollegeFilters() {
  const { colleges } = useColleges();

  const filters = {
    states: [...new Set(colleges.map(c => c.state))].sort(),
    types: [...new Set(colleges.map(c => c.type))].sort(),
    nircRanges: [
      { label: 'Top 50', min: 0, max: 50 },
      { label: 'Top 100', min: 51, max: 100 },
      { label: 'Top 200', min: 101, max: 200 },
      { label: 'Unranked', min: null, max: null },
    ]
  };

  return filters;
}
