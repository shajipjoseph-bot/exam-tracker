import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

// Pages
import LoginPage from './pages/LoginPage';
import CategorySelector from './pages/CategorySelector';
import Dashboard from './pages/Dashboard';
import ExamTracker from './pages/ExamTracker';
import ExamCenterInput from './pages/ExamCenterInput';
import CollegeBrowser from './pages/CollegeBrowser';
import ExamCalendar from './pages/ExamCalendar';
import DocumentStorage from './pages/DocumentStorage';
import ResultsAnalysis from './pages/ResultsAnalysis';
import CounselingTracker from './pages/CounselingTracker';
import ProbabilityCalculator from './pages/ProbabilityCalculator';
import ComparisonView from './pages/ComparisonView';

// Components
import Navigation from './components/Navigation';
import Loading from './components/Loading';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userCategory, setUserCategory] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        // Check if user has selected a category
        // This will be implemented with Firestore user profile
        const savedCategory = localStorage.getItem(`user_${currentUser.uid}_category`);
        setUserCategory(savedCategory);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <Loading />;
  }

  // Wrapper component for content with responsive margins
  const ResponsivePageWrapper = ({ children }) => (
    <div className="md:ml-20 lg:ml-64 transition-all min-h-screen">
      {children}
    </div>
  );

  return (
    <Router>
      {user && <Navigation />}
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        {user ? (
          <>
            {!userCategory ? (
              <>
                <Route path="*" element={<CategorySelector setUserCategory={setUserCategory} />} />
              </>
            ) : (
              <>
                <Route path="/" element={<ResponsivePageWrapper><Dashboard /></ResponsivePageWrapper>} />
                <Route path="/exams" element={<ResponsivePageWrapper><ExamTracker /></ResponsivePageWrapper>} />
                <Route path="/centers" element={<ResponsivePageWrapper><ExamCenterInput /></ResponsivePageWrapper>} />
                <Route path="/colleges" element={<ResponsivePageWrapper><CollegeBrowser /></ResponsivePageWrapper>} />
                <Route path="/calendar" element={<ResponsivePageWrapper><ExamCalendar /></ResponsivePageWrapper>} />
                <Route path="/documents" element={<ResponsivePageWrapper><DocumentStorage /></ResponsivePageWrapper>} />
                <Route path="/results" element={<ResponsivePageWrapper><ResultsAnalysis /></ResponsivePageWrapper>} />
                <Route path="/counseling" element={<ResponsivePageWrapper><CounselingTracker /></ResponsivePageWrapper>} />
                <Route path="/probability" element={<ResponsivePageWrapper><ProbabilityCalculator /></ResponsivePageWrapper>} />
                <Route path="/compare" element={<ResponsivePageWrapper><ComparisonView /></ResponsivePageWrapper>} />
              </>
            )}
          </>
        ) : (
          <Route path="*" element={<Navigate to="/login" />} />
        )}
      </Routes>
    </Router>
  );
}

export default App;
