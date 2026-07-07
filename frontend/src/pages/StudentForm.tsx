import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Save, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

const StudentForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    admissionNumber: '',
    dateOfBirth: '',
    gender: 'Male',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await api.post('/students', {
        ...formData,
        admissionNumber: formData.admissionNumber || `ADM-${Date.now()}`,
      });
      navigate('/students');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create student');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <button 
            onClick={() => navigate('/students')}
            className="mr-4 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Add New Student</h1>
            <p className="text-sm text-slate-400 mt-1">Enter student details and admission information.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8">
          <div className="grid grid-cols-1 gap-y-6 gap-x-8 sm:grid-cols-2">
            
            <div className="sm:col-span-2">
              <h3 className="text-base font-semibold text-slate-200 border-b border-slate-800 pb-3 mb-2">
                Personal Information
              </h3>
            </div>

            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-slate-300 mb-1.5">First Name *</label>
              <input type="text" id="firstName" required className="input-dark"
                value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-slate-300 mb-1.5">Last Name *</label>
              <input type="text" id="lastName" required className="input-dark"
                value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="block text-sm font-medium text-slate-300 mb-1.5">Date of Birth</label>
              <input type="date" id="dateOfBirth" className="input-dark"
                value={formData.dateOfBirth} onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})} />
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-slate-300 mb-1.5">Gender</label>
              <select id="gender" className="input-dark"
                value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>

            <div className="sm:col-span-2 mt-2">
              <h3 className="text-base font-semibold text-slate-200 border-b border-slate-800 pb-3 mb-2">
                Academic Information
              </h3>
            </div>

            <div>
              <label htmlFor="admissionNo" className="block text-sm font-medium text-slate-300 mb-1.5">Admission Number *</label>
              <input type="text" id="admissionNo" required className="input-dark"
                value={formData.admissionNumber} onChange={(e) => setFormData({...formData, admissionNumber: e.target.value})} />
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-800 flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/students')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting}
              className="btn-primary flex items-center disabled:opacity-60">
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {isSubmitting ? 'Saving...' : 'Save Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;
