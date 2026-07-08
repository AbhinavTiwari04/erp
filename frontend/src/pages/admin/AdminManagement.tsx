import { useState, useEffect } from 'react';
import { Shield, Plus, X, Loader2, Mail, Phone, User as UserIcon, Building2, ToggleLeft, ToggleRight, Eye, Play } from 'lucide-react';
import api from '../../lib/api';

interface AdminUser {
  id: string;
  email: string;
  phone: string;
  isActive: boolean;
  employeeProfile?: {
    firstName: string;
    lastName: string;
    employeeId: string;
  };
}

interface SchoolTenant {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  createdAt: string;
  adminEmail: string;
  stats: {
    students: number;
    employees: number;
    classes: number;
  };
}

const AdminManagement = () => {
  const [activeTab, setActiveTab] = useState<'admins' | 'schools'>('schools');
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [schools, setSchools] = useState<SchoolTenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      if (activeTab === 'admins') {
        const res = await api.get('/users/admins');
        setAdmins(res.data);
      } else {
        const res = await api.get('/users/schools');
        setSchools(res.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to fetch management data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAdmin = async () => {
    if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
      setError('Please fill in all required fields');
      return;
    }
    
    setIsSaving(true);
    setError('');
    
    try {
      await api.post('/users/admins', formData);
      setShowModal(false);
      setFormData({ firstName: '', lastName: '', email: '', phone: '', password: '' });
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create admin');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleSchoolStatus = async (schoolId: string, currentStatus: boolean) => {
    try {
      await api.put(`/users/schools/${schoolId}/status`, { isActive: !currentStatus });
      // Update local state dynamically
      setSchools(prev => prev.map(s => s.id === schoolId ? { ...s, isActive: !currentStatus } : s));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update school status');
    }
  };

  const handleStartMonitoring = (schoolId: string, schoolName: string) => {
    localStorage.setItem('impersonatedTenantId', schoolId);
    localStorage.setItem('impersonatedTenantName', schoolName);
    // Redirect to dashboard to load target tenant data context
    window.location.href = '/dashboard';
  };

  const activeImpersonatedId = localStorage.getItem('impersonatedTenantId');

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center">
            <Shield className="w-6 h-6 mr-3 text-blue-400" />
            System Control Panel
          </h1>
          <p className="text-sm text-slate-400 mt-1">Global Super Administrator workspace for managing tenants and accounts.</p>
        </div>
        
        {activeTab === 'admins' && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center">
            <Plus className="w-4 h-4 mr-2" /> Add Admin
          </button>
        )}
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab('schools')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'schools' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          School Institutions ({schools.length})
        </button>
        <button
          onClick={() => setActiveTab('admins')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'admins' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="w-4 h-4" />
          School Administrators ({admins.length})
        </button>
      </div>

      {showModal && (
        <div className="glass-card rounded-2xl p-6 border border-slate-700">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-base font-semibold text-slate-200">Create New Administrator</h3>
            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">First Name *</label>
              <input type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="input-dark" placeholder="e.g. John" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Last Name *</label>
              <input type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="input-dark" placeholder="e.g. Doe" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Email *</label>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-dark" placeholder="admin@school.com" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Phone Number</label>
              <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="input-dark" placeholder="+1234567890" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Password *</label>
              <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="input-dark" placeholder="Enter a secure password" />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleCreateAdmin} disabled={isSaving} className="btn-primary flex items-center disabled:opacity-50">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
              {isSaving ? 'Creating...' : 'Create Admin'}
            </button>
          </div>
        </div>
      )}

      {error && !showModal && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
          {error}
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center items-center p-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : activeTab === 'admins' ? (
          /* Admins View */
          admins.length === 0 ? (
            <div className="text-center p-12 text-slate-500">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No administrators found.</p>
            </div>
          ) : (
            <table className="table-dark">
              <thead>
                <tr>
                  <th>Admin Name</th>
                  <th>Contact</th>
                  <th>Employee ID</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {admins.map(admin => (
                  <tr key={admin.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                          <UserIcon className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-slate-200">
                          {admin.employeeProfile?.firstName} {admin.employeeProfile?.lastName}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-slate-300">
                          <Mail className="w-3.5 h-3.5 mr-2 text-slate-500" />
                          {admin.email}
                        </div>
                        {admin.phone && (
                          <div className="flex items-center text-xs text-slate-500">
                            <Phone className="w-3.5 h-3.5 mr-2" />
                            {admin.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="font-mono text-xs text-slate-400">
                        {admin.employeeProfile?.employeeId || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span className={admin.isActive ? 'badge-success' : 'badge-danger'}>
                        {admin.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : (
          /* Schools View */
          schools.length === 0 ? (
            <div className="text-center p-12 text-slate-500">
              <Building2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No schools registered yet.</p>
            </div>
          ) : (
            <table className="table-dark">
              <thead>
                <tr>
                  <th>School Details</th>
                  <th>Primary Admin</th>
                  <th className="text-center">Students</th>
                  <th className="text-center">Staff</th>
                  <th className="text-center">Classes</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {schools.map(school => (
                  <tr key={school.id} className={activeImpersonatedId === school.id ? 'bg-blue-500/5' : ''}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-200">{school.name}</p>
                          <span className="font-mono text-xs text-slate-500 uppercase">Code: {school.code}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-slate-300 text-sm">{school.adminEmail}</span>
                    </td>
                    <td className="text-center font-semibold text-slate-300">{school.stats.students}</td>
                    <td className="text-center text-slate-400">{school.stats.employees}</td>
                    <td className="text-center text-slate-400">{school.stats.classes}</td>
                    <td>
                      <button 
                        onClick={() => handleToggleSchoolStatus(school.id, school.isActive)}
                        className="text-slate-400 hover:text-white transition-colors"
                        title={school.isActive ? "Deactivate School" : "Activate School"}
                      >
                        {school.isActive ? (
                          <span className="flex items-center text-emerald-400 text-xs font-medium">
                            <ToggleRight className="w-6 h-6 mr-1.5" /> Active
                          </span>
                        ) : (
                          <span className="flex items-center text-slate-500 text-xs font-medium">
                            <ToggleLeft className="w-6 h-6 mr-1.5" /> Suspended
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="text-center">
                      {activeImpersonatedId === school.id ? (
                        <span className="badge-warning text-xs">Currently Monitoring</span>
                      ) : (
                        <button
                          onClick={() => handleStartMonitoring(school.id, school.name)}
                          className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 text-xs font-medium transition-all flex items-center gap-1.5 mx-auto"
                        >
                          <Eye className="w-3.5 h-3.5" /> Monitor School
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  );
};

export default AdminManagement;
