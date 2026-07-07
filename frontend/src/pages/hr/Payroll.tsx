import { useState, useEffect } from 'react';
import { IndianRupee, Download, Search, CheckCircle, Loader2, X } from 'lucide-react';
import api from '../../lib/api';

interface SalaryRecord { id: string; monthYear: string; basicPay: number; deductions: number; netPay: number; status: string; employee: { firstName: string; lastName: string; employeeId: string } }

const Payroll = () => {
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [monthYear, setMonthYear] = useState('10-2025');
  const [showModal, setShowModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [employees, setEmployees] = useState<{ id: string; firstName: string; lastName: string; employeeId: string }[]>([]);
  const [form, setForm] = useState({ employeeId: '', basicPay: '', deductions: '0' });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { fetchRecords(); }, [monthYear]);

  const fetchRecords = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/hr/salary?monthYear=${monthYear}`);
      setRecords(res.data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const openSalaryModal = async () => {
    // Fetch employees from attendance records
    try {
      const res = await api.get('/hr/attendance');
      const empMap = new Map<string, any>();
      (res.data || []).forEach((rec: any) => {
        if (rec.employee) {
          empMap.set(rec.employeeId, {
            id: rec.employeeId,
            firstName: rec.employee.firstName,
            lastName: rec.employee.lastName,
            employeeId: rec.employeeId,
          });
        }
      });
      setEmployees(Array.from(empMap.values()));
    } catch { /* ignore */ }
    setShowModal(true);
  };

  const generateSalary = async () => {
    if (!form.employeeId || !form.basicPay) return;
    setIsSaving(true);
    try {
      await api.post('/hr/salary', {
        employeeId: form.employeeId,
        monthYear,
        basicPay: parseFloat(form.basicPay),
        deductions: parseFloat(form.deductions) || 0,
      });
      setShowModal(false);
      setForm({ employeeId: '', basicPay: '', deductions: '0' });
      fetchRecords();
    } catch (err) { console.error(err); alert('Failed to generate salary'); }
    finally { setIsSaving(false); }
  };

  const filteredRecords = records.filter(r =>
    !searchTerm || `${r.employee?.firstName} ${r.employee?.lastName} ${r.employee?.employeeId}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Payroll Management</h1>
          <p className="text-sm text-slate-400 mt-1">Manage employee salaries and generate payslips.</p>
        </div>
        <button onClick={openSalaryModal} className="btn-primary flex items-center">
          <IndianRupee className="w-4 h-4 mr-2" /> Generate Salary
        </button>
      </div>

      {/* Generate Salary Modal */}
      {showModal && (
        <div className="glass-card rounded-2xl p-6 space-y-4 border border-slate-700">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-base font-semibold text-slate-200">Generate Salary for {monthYear}</h3>
            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Employee</label>
              <select value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})} className="input-dark">
                <option value="">-- Select Employee --</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Basic Pay (₹)</label>
              <input type="number" value={form.basicPay} onChange={e => setForm({...form, basicPay: e.target.value})} className="input-dark" placeholder="e.g. 45000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Deductions (₹)</label>
              <input type="number" value={form.deductions} onChange={e => setForm({...form, deductions: e.target.value})} className="input-dark" placeholder="e.g. 5000" />
            </div>
          </div>
          {form.basicPay && (
            <div className="bg-slate-900/40 rounded-lg p-3 border border-slate-800 flex justify-between items-center">
              <span className="text-sm text-slate-400">Net Pay:</span>
              <span className="text-xl font-bold text-emerald-400">₹{(parseFloat(form.basicPay || '0') - parseFloat(form.deductions || '0')).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={generateSalary} disabled={isSaving || !form.employeeId} className="btn-primary flex items-center disabled:opacity-50">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <IndianRupee className="w-4 h-4 mr-2" />}
              Generate & Save
            </button>
          </div>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <label className="text-sm font-medium text-slate-400">Month:</label>
            <select value={monthYear} onChange={e => setMonthYear(e.target.value)} className="input-dark w-48">
              <option value="07-2026">July 2026</option>
              <option value="06-2026">June 2026</option>
              <option value="05-2026">May 2026</option>
              <option value="10-2025">October 2025</option>
              <option value="09-2025">September 2025</option>
              <option value="08-2025">August 2025</option>
            </select>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search employee..." className="input-dark pl-11" />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-16 text-center">
            <IndianRupee className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No salary records found for {monthYear}.</p>
            <p className="text-xs text-slate-500 mt-2">Click "Generate Salary" to process payroll.</p>
          </div>
        ) : (
          <table className="table-dark">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Basic Pay</th>
                <th>Deductions</th>
                <th>Net Pay</th>
                <th className="text-center">Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map(rec => (
                <tr key={rec.id}>
                  <td>
                    <div className="font-medium text-slate-200">{rec.employee?.firstName} {rec.employee?.lastName}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{rec.employee?.employeeId}</div>
                  </td>
                  <td className="font-medium text-slate-300">₹{rec.basicPay.toLocaleString()}</td>
                  <td className="text-red-400">-₹{(rec.deductions || 0).toLocaleString()}</td>
                  <td className="font-bold text-emerald-400">₹{rec.netPay.toLocaleString()}</td>
                  <td className="text-center"><span className="badge-success flex items-center justify-center w-fit mx-auto"><CheckCircle className="w-3 h-3 mr-1" /> {rec.status || 'Paid'}</span></td>
                  <td className="text-right">
                    <button className="text-sm font-medium text-blue-400 hover:text-blue-300 flex items-center justify-end w-full">
                      <Download className="w-4 h-4 mr-1.5" /> Payslip
                    </button>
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

export default Payroll;
