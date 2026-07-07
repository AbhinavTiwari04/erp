import { useState } from 'react';
import { Search, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import api from '../../lib/api';

interface StudentResult {
  id: string; firstName: string; lastName: string; admissionNumber: string; status: string;
}

const FeeCollection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [student, setStudent] = useState<StudentResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [isCollecting, setIsCollecting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const searchStudent = async () => {
    if (searchTerm.length < 2) return;
    setIsSearching(true); setStudent(null); setResult(null);
    try {
      const res = await api.get('/students');
      const found = res.data.find((s: StudentResult) =>
        s.admissionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setStudent(found || null);
      if (!found) setResult({ success: false, message: 'No student found matching that query.' });
    } catch (err) { setResult({ success: false, message: 'Failed to search' }); }
    finally { setIsSearching(false); }
  };

  const collectFee = async () => {
    if (!student || !amount) return;
    setIsCollecting(true); setResult(null);
    try {
      await api.post('/fees/collect', {
        studentId: student.id,
        amountPaid: parseFloat(amount),
        discountApplied: 0,
        paymentMode,
      });
      setResult({ success: true, message: `₹${amount} collected successfully! Receipt generated.` });
      setAmount('');
    } catch (err: any) {
      setResult({ success: false, message: err.response?.data?.error || 'Failed to collect fee' });
    } finally { setIsCollecting(false); }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Fee Collection</h1>
        <p className="text-sm text-slate-400 mt-1">Search students and process fee payments.</p>
      </div>

      <div className="glass-card p-6 rounded-2xl">
        <label className="block text-sm font-medium text-slate-300 mb-2">Search Student</label>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="h-5 w-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="text" className="input-dark pl-12"
              placeholder="Enter Admission Number or Student Name..."
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchStudent()} />
          </div>
          <button onClick={searchStudent} disabled={isSearching} className="btn-primary flex items-center">
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </div>
      </div>

      {result && !student && (
        <div className={`p-4 rounded-xl flex items-start gap-3 ${result.success ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
          <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${result.success ? 'text-emerald-400' : 'text-red-400'}`} />
          <p className={`text-sm font-medium ${result.success ? 'text-emerald-400' : 'text-red-400'}`}>{result.message}</p>
        </div>
      )}

      {student && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-2xl p-6 flex items-center justify-between">
              <div className="flex items-center">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-500/20">
                  {student.firstName.charAt(0)}
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-slate-100">{student.firstName} {student.lastName}</h3>
                  <p className="text-sm text-slate-400">{student.admissionNumber}</p>
                </div>
              </div>
              <span className={student.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}>{student.status}</span>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-base font-semibold text-slate-200 mb-5 pb-3 border-b border-slate-800">Process Payment</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Amount (₹)</label>
                  <input type="number" className="input-dark" placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Payment Mode</label>
                  <select className="input-dark" value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                    <option value="CASH">Cash</option>
                    <option value="ONLINE">Online Gateway</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
                
                {result && (
                  <div className={`p-3 rounded-xl text-sm font-medium ${result.success ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {result.message}
                  </div>
                )}

                <button onClick={collectFee} disabled={isCollecting || !amount}
                  className="w-full btn-primary py-3 flex justify-center items-center disabled:opacity-50">
                  {isCollecting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <CheckCircle className="w-5 h-5 mr-2" />}
                  {isCollecting ? 'Processing...' : 'Collect & Generate Receipt'}
                </button>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 h-fit">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Student Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Name</span><span className="text-slate-200 font-medium">{student.firstName} {student.lastName}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Admission No</span><span className="text-slate-200 font-mono text-xs">{student.admissionNumber}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Status</span><span className={student.status === 'ACTIVE' ? 'text-emerald-400' : 'text-red-400'}>{student.status}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeeCollection;
