import { useState, useEffect } from 'react';
import api from '../lib/api';
import { 
  Users, Briefcase, IndianRupee, BookOpen, 
  TrendingUp, Megaphone, Calendar, CheckCircle2 
} from 'lucide-react';

interface DashboardStats {
  stats: {
    totalStudents: number;
    activeStudents: number;
    totalEmployees: number;
    totalClasses: number;
    totalFeeCollected: number;
    pendingFees: number;
    totalBooks: number;
    totalRoutes: number;
  };
  recentAnnouncements: Array<{ id: string; title: string; priority: string; createdAt: string }>;
  recentStudents: Array<any>;
}

import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-100 mb-6">Dashboard Overview</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card p-6 h-32 flex flex-col justify-center">
              <div className="skeleton h-4 w-24 mb-3"></div>
              <div className="skeleton h-8 w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const { stats, recentAnnouncements, recentStudents } = data!;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Dashboard Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm text-slate-400 bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-800">
          <Calendar className="w-4 h-4 text-blue-400" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>
      
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card-hover p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">Total Students</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">{stats.totalStudents.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5 mr-1" />
            <span>{stats.activeStudents} Active</span>
          </div>
        </div>

        <div className="glass-card-hover p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">Total Staff</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">{stats.totalEmployees}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            <span>All departments active</span>
          </div>
        </div>

        {user?.role?.toUpperCase() === 'ADMIN' && (
          <div className="glass-card-hover p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Revenue (YTD)</p>
                <p className="text-3xl font-bold text-slate-100 mt-2">₹{(stats.totalFeeCollected / 1000).toFixed(1)}k</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
                <IndianRupee className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-amber-400">
              <TrendingUp className="w-3.5 h-3.5 mr-1" />
              <span>{stats.pendingFees} Pending Invoices</span>
            </div>
          </div>
        )}

        <div className="glass-card-hover p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">Active Classes</p>
              <p className="text-3xl font-bold text-slate-100 mt-2">{stats.totalClasses}</p>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-slate-400">
            <span>Across all grades</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Recent Students */}
        <div className="lg:col-span-2 glass-card overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-base font-semibold text-slate-200">Recent Admissions</h3>
            <button className="text-sm text-blue-400 hover:text-blue-300">View All</button>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="table-dark">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Admission No</th>
                  <th>Class</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 border border-slate-700">
                          {s.firstName[0]}
                        </div>
                        <span className="font-medium text-slate-200">{s.firstName} {s.lastName}</span>
                      </div>
                    </td>
                    <td className="text-slate-400 font-mono text-xs">{s.admissionNumber}</td>
                    <td><span className="badge bg-slate-800 text-slate-300 border border-slate-700">{s.section ? `${s.section.class?.name ?? 'N/A'}-${s.section.name}` : 'Not Assigned'}</span></td>
                    <td>
                      <span className={s.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentStudents.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-500">No recent students found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Noticeboard Widget */}
        <div className="glass-card overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              Noticeboard
            </h3>
          </div>
          <div className="p-2 flex-1 overflow-y-auto">
            <div className="space-y-1">
              {recentAnnouncements.map((ann) => (
                <div key={ann.id} className="p-4 rounded-xl hover:bg-slate-800/40 transition-colors cursor-pointer border border-transparent hover:border-slate-800">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="text-sm font-medium text-slate-200 leading-snug">{ann.title}</h4>
                    {ann.priority === 'HIGH' && (
                      <span className="badge-danger text-[10px] py-0.5 ml-2">URGENT</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {recentAnnouncements.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">No recent announcements</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

