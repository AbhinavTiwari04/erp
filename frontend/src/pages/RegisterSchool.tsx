import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { GraduationCap, ArrowLeft, Building2, Lock, Mail, User, Phone, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const RegisterSchool = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    schoolName: '',
    schoolCode: '',
    adminEmail: '',
    adminPassword: '',
    adminPhone: '',
    adminFirstName: '',
    adminLastName: '',
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await api.post('/auth/register-school', formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg glass-card p-8 sm:p-10 relative z-10 animate-fade-in-up border border-slate-800/50 shadow-2xl">
        
        {/* Back to Login Button */}
        <button 
          onClick={() => navigate('/login')} 
          className="flex items-center text-slate-400 hover:text-white text-sm mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5 transform group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </button>

        {success ? (
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 mb-6 animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">School Registered!</h2>
            <p className="text-slate-400 text-sm mb-4">
              Your school database tenant and admin account have been successfully initialized.
            </p>
            <p className="text-xs text-blue-400 animate-pulse">
              Redirecting you to the login screen...
            </p>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <div className="mx-auto w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 mb-4">
                <GraduationCap className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-1.5 tracking-tight">
                Register a New School
              </h2>
              <p className="text-xs text-slate-400">Initialize a dedicated multi-tenant school instance</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-400 font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* School Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Institution Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="School Name"
                      className="input-dark pl-10 text-sm"
                      value={formData.schoolName}
                      onChange={e => setFormData({ ...formData, schoolName: e.target.value })}
                    />
                  </div>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="School Code (e.g. GHS)"
                      className="input-dark pl-10 text-sm"
                      value={formData.schoolCode}
                      onChange={e => setFormData({ ...formData, schoolCode: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Admin Profile */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Primary Admin Account</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="First Name"
                      className="input-dark pl-10 text-sm"
                      value={formData.adminFirstName}
                      onChange={e => setFormData({ ...formData, adminFirstName: e.target.value })}
                    />
                  </div>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Last Name"
                      className="input-dark pl-10 text-sm"
                      value={formData.adminLastName}
                      onChange={e => setFormData({ ...formData, adminLastName: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="Admin Email"
                      className="input-dark pl-10 text-sm"
                      value={formData.adminEmail}
                      onChange={e => setFormData({ ...formData, adminEmail: e.target.value })}
                    />
                  </div>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      placeholder="Phone Number (Optional)"
                      className="input-dark pl-10 text-sm"
                      value={formData.adminPhone}
                      onChange={e => setFormData({ ...formData, adminPhone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="Admin Password"
                    className="input-dark pl-10 text-sm"
                    value={formData.adminPassword}
                    onChange={e => setFormData({ ...formData, adminPassword: e.target.value })}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-primary py-2.5 text-sm flex justify-center items-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Registering School...
                  </>
                ) : 'Register & Initialize School'}
              </button>

            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default RegisterSchool;
