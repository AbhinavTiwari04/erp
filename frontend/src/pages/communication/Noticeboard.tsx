import { useState, useEffect } from 'react';
import { Megaphone, Clock, AlertCircle, Loader2, Plus } from 'lucide-react';
import api from '../../lib/api';

interface Announcement { id: string; title: string; content: string; priority: string; createdAt: string }

const Noticeboard = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'IMPORTANT'>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchAnnouncements(); }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await api.get('/communication/announcements');
      setAnnouncements(res.data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const createAnnouncement = async () => {
    if (!title.trim() || !content.trim()) return;
    setIsSaving(true);
    try {
      await api.post('/communication/announcements', { title, content, priority });
      setTitle(''); setContent(''); setPriority('NORMAL'); setShowForm(false);
      fetchAnnouncements();
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  const filtered = announcements.filter(a => activeTab === 'ALL' || a.priority === 'HIGH');

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Noticeboard</h1>
          <p className="text-sm text-slate-400 mt-1">Stay updated with school announcements.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> New Announcement
        </button>
      </div>

      {showForm && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-200">Create Announcement</h3>
          <input value={title} onChange={e => setTitle(e.target.value)} className="input-dark" placeholder="Title" />
          <textarea value={content} onChange={e => setContent(e.target.value)} className="input-dark min-h-[100px]" placeholder="Content..." />
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} className="input-dark">
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High (Urgent)</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <button onClick={createAnnouncement} disabled={isSaving} className="btn-primary flex items-center h-[42px]">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Megaphone className="w-4 h-4 mr-2" />}
              {isSaving ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-4 border-b border-slate-800">
        <button onClick={() => setActiveTab('ALL')}
          className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === 'ALL' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
          All Notices ({announcements.length})
        </button>
        <button onClick={() => setActiveTab('IMPORTANT')}
          className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center ${activeTab === 'IMPORTANT' ? 'border-red-500 text-red-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
          <AlertCircle className="w-4 h-4 mr-1" /> Important Only
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Megaphone className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No announcements found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(ann => (
            <div key={ann.id} className="glass-card rounded-2xl overflow-hidden hover:border-slate-700 transition-all relative">
              {ann.priority === 'HIGH' && <div className="absolute top-0 left-0 w-1 h-full bg-red-500" />}
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-100">{ann.title}</h3>
                    {ann.priority === 'HIGH' && <span className="badge-danger text-[10px]">URGENT</span>}
                  </div>
                  <div className="flex items-center text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{ann.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Noticeboard;
