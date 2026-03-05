import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import {
  Home,
  BookOpen,
  MapPin,
  Building2,
  Calendar,
  FileText,
  BarChart3,
  Users,
  Calculator,
  GitCompare,
  LogOut,
  Menu,
  X
} from 'lucide-react';

export default function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [windowSize, setWindowSize] = useState(window.innerWidth);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => setWindowSize(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const isMobile = windowSize < 768;
  const isTablet = windowSize >= 768 && windowSize < 1024;
  const isDesktop = windowSize >= 1024;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/exams', label: 'Exams', icon: BookOpen },
    { path: '/centers', label: 'Test Centers', icon: MapPin },
    { path: '/colleges', label: 'Colleges', icon: Building2 },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/documents', label: 'Documents', icon: FileText },
    { path: '/results', label: 'Results', icon: BarChart3 },
    { path: '/counseling', label: 'Counseling', icon: Users },
    { path: '/probability', label: 'Probability', icon: Calculator },
    { path: '/compare', label: 'Compare', icon: GitCompare },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const isActive = (path) => location.pathname === path;

  // MOBILE: Hamburger menu + overlay sidebar
  if (isMobile) {
    return (
      <>
        {/* Mobile header */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 px-4 py-3 flex justify-between items-center">
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h1 className="text-lg font-bold text-primary-600">examtracker</h1>
          <div className="w-10"></div>
        </div>

        {/* Mobile sidebar overlay */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        {/* Mobile sidebar */}
        <aside
          className={`fixed left-0 top-0 h-screen w-64 bg-white z-30
                       transform transition-transform duration-300
                       ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="p-6 pt-20 border-b border-slate-200">
            <h1 className="text-2xl font-bold text-primary-600 mb-2">examtracker</h1>
            <p className="text-sm text-slate-600">Engineering Admission Guide</p>
          </div>

          <nav className="mt-4">
            {navItems.map(({ path, label, icon: Icon }) => (
              <button
                key={path}
                onClick={() => handleNavigation(path)}
                className={`w-full flex items-center gap-3 px-6 py-4 text-left text-sm font-medium transition
                           ${
                             isActive(path)
                               ? 'bg-primary-50 text-primary-600 border-l-4 border-primary-600'
                               : 'text-slate-700 hover:bg-slate-50'
                           }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="absolute bottom-4 left-4 right-4 flex items-center gap-2 px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-medium transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </aside>

        {/* Content offset for mobile */}
        <div className="h-16" />
      </>
    );
  }

  // TABLET: Collapsed sidebar with icons only
  if (isTablet) {
    return (
      <>
        <aside className="fixed left-0 top-0 h-screen w-20 bg-white border-r border-slate-200 flex flex-col items-center py-4 z-20">
          <div className="text-center mb-8">
            <div className="text-2xl font-bold text-primary-600">GT</div>
            <div className="text-xs text-slate-500 mt-1">Tracker</div>
          </div>

          <nav className="flex flex-col gap-2 flex-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <button
                key={path}
                onClick={() => handleNavigation(path)}
                className={`flex justify-center items-center p-4 rounded-lg text-xl transition
                           ${
                             isActive(path)
                               ? 'bg-primary-100 text-primary-600'
                               : 'text-slate-600 hover:bg-slate-100'
                           }`}
                title={label}
              >
                <Icon size={24} />
              </button>
            ))}
          </nav>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="p-3 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </aside>

        {/* Content offset for tablet */}
        <div className="ml-20" />
      </>
    );
  }

  // DESKTOP: Full sidebar
  if (isDesktop) {
    return (
      <>
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col py-6 z-20">
          <div className="px-6 mb-8">
            <h1 className="text-2xl font-bold text-primary-600 mb-2">examtracker</h1>
            <p className="text-sm text-slate-600">Engineering Admission Guide</p>
          </div>

          <nav className="flex-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <button
                key={path}
                onClick={() => handleNavigation(path)}
                className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium text-left transition
                           ${
                             isActive(path)
                               ? 'bg-primary-50 text-primary-600 border-l-4 border-primary-600'
                               : 'text-slate-700 hover:bg-slate-50'
                           }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="mx-6 flex items-center gap-2 px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-medium transition w-full"
          >
            <LogOut size={18} />
            Logout
          </button>
        </aside>

        {/* Content offset for desktop */}
        <div className="ml-64" />
      </>
    );
  }

  return null;
}
