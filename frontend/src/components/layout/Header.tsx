import { Bell, Search, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/students': 'Students Directory',
  '/students/new': 'Add New Student',
  '/fees/collect': 'Fee Collection',
  '/fees/setup': 'Fee Structure Setup',
  '/academics/classes': 'Classes & Sections',
  '/academics/attendance': 'Attendance',
  '/academics/homework': 'Homework & Tutorials',
  '/academics/online-classes': 'Online Classes',
  '/academics/advanced-exams': 'Exams & Grading',
  '/academics/certificates': 'Certificates & Reports',
  '/communication/noticeboard': 'Noticeboard',
  '/communication/inbox': 'Messages',
  '/hr/dashboard': 'HR Dashboard',
  '/hr/payroll': 'Payroll',
  '/infrastructure/transport': 'Transport',
  '/infrastructure/library': 'Library',
};

const Header = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const { user } = useAuth();
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'EduERP';

  const impersonatedTenantId = localStorage.getItem('impersonatedTenantId');
  const impersonatedTenantName = localStorage.getItem('impersonatedTenantName') || 'Other School';

  const handleStopMonitoring = () => {
    localStorage.removeItem('impersonatedTenantId');
    localStorage.removeItem('impersonatedTenantName');
    window.location.href = '/dashboard';
  };

  return (
    <header className="h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden text-slate-400 hover:text-white transition-colors">
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
          {impersonatedTenantId && (
            <span className="flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-400">
              Monitoring: {impersonatedTenantName}
              <button 
                onClick={handleStopMonitoring} 
                className="ml-1 text-[10px] bg-amber-500/20 hover:bg-amber-500/30 px-1.5 py-0.25 rounded text-amber-300 font-bold uppercase transition-colors"
              >
                Stop
              </button>
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-slate-800/50 border border-slate-700/50 rounded-xl px-3 py-2 w-64 focus-within:border-blue-500/40 transition-colors">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent text-sm text-slate-300 placeholder-slate-500 outline-none w-full"
          />
          <kbd className="hidden lg:inline-flex text-[10px] text-slate-600 bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </div>

        {/* Notifications */}
        <button className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800/60 rounded-xl transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full animate-glow" />
        </button>

        {/* User avatar */}
        <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-slate-800">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-200">{user?.email?.split('@')[0] || 'Admin'}</p>
            <p className="text-[11px] text-slate-500">{user?.role || 'Admin'}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-500/20">
            {user?.email?.charAt(0).toUpperCase() || 'A'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
