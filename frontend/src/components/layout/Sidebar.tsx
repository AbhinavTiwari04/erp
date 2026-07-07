import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, DollarSign, FileText, BookOpen, ClipboardCheck,
  Megaphone, MessageSquare, Briefcase, CreditCard, Video, ScrollText,
  Award, Bus, Library, LogOut, ChevronDown, ChevronRight, GraduationCap,
  Building2, MessageCircle, UserCog, X, BookOpenCheck, Shield
} from 'lucide-react';

interface NavGroup {
  label: string;
  icon: React.ElementType;
  items: { name: string; icon: React.ElementType; path: string }[];
  allowedRoles?: string[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Main',
    icon: LayoutDashboard,
    items: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'Students', icon: Users, path: '/students' },
    ],
    allowedRoles: ['ADMIN', 'TEACHER']
  },
  {
    label: 'Finance',
    icon: DollarSign,
    items: [
      { name: 'Fee Collection', icon: DollarSign, path: '/fees/collect' },
      { name: 'Fee Setup', icon: FileText, path: '/fees/setup' },
    ],
    allowedRoles: ['ADMIN']
  },
  {
    label: 'Academics',
    icon: GraduationCap,
    items: [
      { name: 'Classes & Sections', icon: BookOpen, path: '/academics/classes' },
      { name: 'Attendance', icon: ClipboardCheck, path: '/academics/attendance' },
      { name: 'Homework', icon: BookOpenCheck, path: '/academics/homework' },
      { name: 'Online Classes', icon: Video, path: '/academics/online-classes' },
      { name: 'Exams & Grading', icon: ScrollText, path: '/academics/advanced-exams' },
      { name: 'Certificates', icon: Award, path: '/academics/certificates' },
    ],
    allowedRoles: ['ADMIN', 'TEACHER']
  },
  {
    label: 'Communication',
    icon: MessageCircle,
    items: [
      { name: 'Noticeboard', icon: Megaphone, path: '/communication/noticeboard' },
      { name: 'Messages', icon: MessageSquare, path: '/communication/inbox' },
    ],
    // Everyone can view communication
  },
  {
    label: 'HR & Payroll',
    icon: UserCog,
    items: [
      { name: 'HR Dashboard', icon: Briefcase, path: '/hr/dashboard' },
      { name: 'Payroll', icon: CreditCard, path: '/hr/payroll' },
    ],
    allowedRoles: ['ADMIN']
  },
  {
    label: 'Infrastructure',
    icon: Building2,
    items: [
      { name: 'Transport', icon: Bus, path: '/infrastructure/transport' },
      { name: 'Library', icon: Library, path: '/infrastructure/library' },
    ],
    allowedRoles: ['ADMIN']
  },
  {
    label: 'System',
    icon: Shield,
    items: [
      { name: 'Admin Management', icon: UserCog, path: '/admin-management' },
    ],
    allowedRoles: ['MASTER']
  },
];

const Sidebar = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const userRole = user?.role?.toUpperCase() || 'ADMIN'; // Default to ADMIN if undefined
  const filteredNavGroups = navGroups.filter(group => !group.allowedRoles || group.allowedRoles.includes(userRole));

  const toggleGroup = (label: string) => {
    setCollapsed(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const isGroupActive = (group: NavGroup) =>
    group.items.some(item => location.pathname.startsWith(item.path));

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-950 border-r border-slate-800/60
        flex flex-col transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">EduERP</h1>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {filteredNavGroups.map((group) => {
            const isActive = isGroupActive(group);
            const isCollapsed = collapsed[group.label] ?? false;

            return (
              <div key={group.label}>
                <button
                  onClick={() => toggleGroup(group.label)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isActive ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <group.icon className="w-3.5 h-3.5" />
                    {group.label}
                  </span>
                  {isCollapsed
                    ? <ChevronRight className="w-3.5 h-3.5" />
                    : <ChevronDown className="w-3.5 h-3.5" />
                  }
                </button>

                {!isCollapsed && (
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                            isActive
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-sm shadow-blue-500/10'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                          }`
                        }
                      >
                        <item.icon className="w-4.5 h-4.5 flex-shrink-0" />
                        <span>{item.name}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-slate-800/60">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.email?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">{user?.email || 'Admin'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role || 'Admin'} · {user?.tenant || 'School'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
