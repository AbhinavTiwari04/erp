import { useState, useEffect } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import api from '../../lib/api';

interface FeeType { id: string; name: string; frequency: string; isRefundable?: boolean }

const FeeStructureSetup = () => {
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newFreq, setNewFreq] = useState('MONTHLY');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchFeeTypes(); }, []);

  const fetchFeeTypes = async () => {
    try {
      const res = await api.get('/fees/types');
      setFeeTypes(res.data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const addFeeType = async () => {
    if (!newName.trim()) return;
    setIsSaving(true);
    try {
      await api.post('/fees/types', { name: newName, frequency: newFreq });
      setNewName(''); setShowAddForm(false);
      fetchFeeTypes();
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Fee Structure Setup</h1>
        <p className="text-sm text-slate-400 mt-1">Define base fee components and structure templates.</p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-base font-semibold text-slate-200">Fee Types</h3>
          <button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary flex items-center text-sm">
            <Plus className="w-4 h-4 mr-1.5" /> Add Type
          </button>
        </div>

        {showAddForm && (
          <div className="p-5 border-b border-slate-800 bg-slate-900/40 flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Name</label>
              <input value={newName} onChange={e => setNewName(e.target.value)} className="input-dark" placeholder="e.g. Lab Fee" />
            </div>
            <div className="w-40">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Frequency</label>
              <select value={newFreq} onChange={e => setNewFreq(e.target.value)} className="input-dark">
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
                <option value="ONE_TIME">One Time</option>
              </select>
            </div>
            <button onClick={addFeeType} disabled={isSaving} className="btn-primary flex items-center h-[42px]">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="p-10 text-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : feeTypes.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">No fee types created yet. Click "Add Type" to get started.</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {feeTypes.map(type => (
              <div key={type.id} className="px-5 py-4 flex justify-between items-center hover:bg-slate-800/30 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-200">{type.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{type.frequency} · {type.isRefundable ? 'Refundable' : 'Non-Refundable'}</p>
                </div>
                <span className="badge-info">{type.frequency}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeeStructureSetup;
