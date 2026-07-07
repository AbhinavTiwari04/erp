import { useState, useEffect } from 'react';
import { Users, UserCheck, Calendar, FileText, Loader2, Plus, X } from 'lucide-react';
import api from '../../lib/api';

interface Employee { id: string; firstName: string; lastName: string; employeeId: string; department?: string; designation?: string }
interface LeaveReq { id: string; reason: string; status: string; startDate: string; endDate: string; employee: { firstName: string; lastName: string } }

const HrDashboard = () => {
  const [activeTab, setActiveTab] = useState<'EMPLOYEES' | 'LEAVES'>('EMPLOYEES');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<LeaveReq[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({ employeeId: '', startDate: '', endDate: '', reason: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [empRes, leaveRes] = await Promise.all([
        api.get('/hr/attendance').catch(() => ({ data: [] })),
        api.get('/hr/leave').catch(() => ({ data: [] })),
      ]);
      
      // Extract unique employees from attendance records
      const empMap = new Map<string, Employee>();
      (empRes.data || []).forEach((rec: any) => {
        if (rec.employee && !empMap.has(rec.employee.firstName + rec.employee.lastName)) {
          empMap.set(rec.employee.firstName + rec.employee.lastName, {
            id: rec.employeeId,
            firstName: rec.employee.firstName,
            lastName: rec.employee.lastName,
            employeeId: rec.employeeId,
          });
        }
      });
      setEmployees(Array.from(empMap.values()));
      setLeaves(leaveRes.data || []);
    } finally { setIsLoading(false); }
  };

  const approveLeave = async (id: string, status: string) => {
    try {
      await api.put(`/hr/leave/${id}/approve`, { status });
      setLeaves(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    } catch (err) { console.error(err); }
  };

  const submitLeave = async () => {
    if (!leaveForm.employeeId || !leaveForm.startDate || !leaveForm.endDate || !leaveForm.reason) return;
    setIsSaving(true);
    try {
      await api.post('/hr/leave', leaveForm);
      setShowLeaveModal(false);
      setLeaveForm({ employeeId: '', startDate: '', endDate: '', reason: '' });
      fetchAll();
    } catch (err) { console.error(err); alert('Failed to apply leave'); }
    finally { setIsSaving(false); }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">HR & Employee Management</h1>
          <p className="text-sm text-slate-400 mt-1">Manage employee attendance, profiles, and leave requests.</p>
        </div>
        <button onClick={() => setShowLeaveModal(true)} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Apply Leave
        </button>
      </div>

      {/* Leave Application Modal */}
      {showLeaveModal && (
        <div className="glass-card rounded-2xl p-6 space-y-4 border border-slate-700">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-base font-semibold text-slate-200">Apply for Leave</h3>
            <button onClick={() => setShowLeaveModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Employee</label>
              <select value={leaveForm.employeeId} onChange={e => setLeaveForm({...leaveForm, employeeId: e.target.value})} className="input-dark">
                <option value="">-- Select Employee --</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Start Date</label>
              <input type="date" value={leaveForm.startDate} onChange={e => setLeaveForm({...leaveForm, startDate: e.target.value})} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">End Date</label>
              <input type="date" value={leaveForm.endDate} onChange={e => setLeaveForm({...leaveForm, endDate: e.target.value})} className="input-dark" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Reason</label>
              <textarea value={leaveForm.reason} onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})} className="input-dark min-h-[80px]" placeholder="Reason for leave..." />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowLeaveModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={submitLeave} disabled={isSaving} className="btn-primary flex items-center disabled:opacity-50">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Submit Leave Request
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400"><Users className="w-5 h-5" /></div>
          <div><p className="text-xs font-medium text-slate-500">Total Staff</p><p className="text-xl font-bold text-slate-100">{employees.length || '—'}</p></div>
        </div>
        <div className="glass-card p-5 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400"><UserCheck className="w-5 h-5" /></div>
          <div><p className="text-xs font-medium text-slate-500">Present Today</p><p className="text-xl font-bold text-slate-100">—</p></div>
        </div>
        <div className="glass-card p-5 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400"><Calendar className="w-5 h-5" /></div>
          <div><p className="text-xs font-medium text-slate-500">On Leave</p><p className="text-xl font-bold text-slate-100">{leaves.filter(l => l.status === 'APPROVED').length}</p></div>
        </div>
        <div className="glass-card p-5 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400"><FileText className="w-5 h-5" /></div>
          <div><p className="text-xs font-medium text-slate-500">Pending Leaves</p><p className="text-xl font-bold text-slate-100">{leaves.filter(l => l.status === 'PENDING').length}</p></div>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="flex border-b border-slate-800">
          <button onClick={() => setActiveTab('EMPLOYEES')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'EMPLOYEES' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            Employees ({employees.length})
          </button>
          <button onClick={() => setActiveTab('LEAVES')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'LEAVES' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            Leave Requests ({leaves.filter(l => l.status === 'PENDING').length} pending)
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'LEAVES' ? (
            leaves.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">No leave requests found.</div>
            ) : (
              <div className="space-y-3">
                {leaves.map(req => (
                  <div key={req.id} className="border border-slate-800 rounded-xl p-4 flex items-center justify-between hover:border-slate-700 transition-colors">
                    <div>
                      <h4 className="font-medium text-slate-200">{req.employee?.firstName} {req.employee?.lastName}</h4>
                      <p className="text-sm text-slate-400 mt-1">{req.reason}</p>
                      <p className="text-xs text-slate-500 mt-2 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" /> {new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {req.status === 'PENDING' ? (
                        <div className="flex gap-2">
                          <button onClick={() => approveLeave(req.id, 'APPROVED')} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-500 transition-colors">Approve</button>
                          <button onClick={() => approveLeave(req.id, 'REJECTED')} className="px-3 py-1.5 bg-red-500/15 text-red-400 text-xs font-medium rounded-lg border border-red-500/20 hover:bg-red-500/25 transition-colors">Reject</button>
                        </div>
                      ) : (
                        <span className={req.status === 'APPROVED' ? 'badge-success' : 'badge-danger'}>{req.status}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            employees.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">
                <Users className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                <p>No employee records found. Mark attendance from the seed data to see employees here.</p>
              </div>
            ) : (
              <table className="table-dark">
                <thead>
                  <tr><th>Name</th><th>Employee ID</th><th>Department</th><th>Designation</th></tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr key={emp.id}>
                      <td className="font-medium text-slate-200">{emp.firstName} {emp.lastName}</td>
                      <td className="font-mono text-xs text-slate-400">{emp.employeeId}</td>
                      <td className="text-slate-400">{emp.department || '—'}</td>
                      <td className="text-slate-400">{emp.designation || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default HrDashboard;
