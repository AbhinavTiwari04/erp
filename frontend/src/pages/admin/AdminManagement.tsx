import { useState, useEffect } from 'react';
import { Shield, Plus, X, Loader2, Mail, Phone, User as UserIcon } from 'lucide-react';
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

const AdminManagement = () => {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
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
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/users/admins');
      setAdmins(res.data);
    } catch (err) {
      console.error(err);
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
      fetchAdmins();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create admin');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center">
            <Shield className="w-6 h-6 mr-3 text-emerald-400" />
            Admin Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">Create and manage School Administrators.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add Admin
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

      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center items-center p-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : admins.length === 0 ? (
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
        )}
      </div>
    </div>
  );
};

export default AdminManagement;
