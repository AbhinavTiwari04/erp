import { useState, useEffect } from 'react';
import { Video, Calendar, Clock, Copy, Plus, Loader2, X } from 'lucide-react';
import api from '../../lib/api';

interface OnlineClassItem {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  meetId?: string;
  status: string;
  class: { name: string };
  section?: { name: string };
  subject: { name: string };
  teacher: { firstName: string; lastName: string };
}

interface ClassOption {
  id: string; name: string;
  sections: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
}

const OnlineClasses = () => {
  const [onlineClasses, setOnlineClasses] = useState<OnlineClassItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [classes, setClasses] = useState<ClassOption[]>([]);

  const [form, setForm] = useState({ title: '', classId: '', sectionId: '', subjectId: '', startTime: '', endTime: '', meetId: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [classesRes, ocRes] = await Promise.all([
        api.get('/academics/classes').catch(() => ({ data: [] })),
        api.get('/elearning/online-classes').catch(() => ({ data: [] })),
      ]);
      setClasses(classesRes.data);
      setOnlineClasses(ocRes.data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScheduleClass = async () => {
    if (!form.title || !form.classId || !form.subjectId || !form.startTime || !form.endTime) return;
    setIsSaving(true);
    try {
      await api.post('/elearning/online-classes', {
        title: form.title,
        classId: form.classId,
        sectionId: form.sectionId || undefined,
        subjectId: form.subjectId,
        startTime: form.startTime,
        endTime: form.endTime,
        meetId: form.meetId || undefined,
      });
      setShowModal(false);
      setForm({ title: '', classId: '', sectionId: '', subjectId: '', startTime: '', endTime: '', meetId: '' });
      fetchData();
    } catch (err) { console.error(err); alert('Failed to schedule class'); }
    finally { setIsSaving(false); }
  };

  const selectedClass = classes.find(c => c.id === form.classId);

  const copyMeetId = (meetId: string) => {
    navigator.clipboard.writeText(meetId);
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Online Classes</h1>
          <p className="text-sm text-slate-400 mt-1">Schedule and monitor live virtual classrooms.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-lg">
          <Plus className="w-4 h-4 mr-2" /> Schedule Class
        </button>
      </div>

      {/* Schedule Modal */}
      {showModal && (
        <div className="glass-card rounded-2xl p-6 space-y-4 border border-slate-700">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-base font-semibold text-slate-200">Schedule Online Class</h3>
            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-dark" placeholder="e.g. Algebra Revision Session" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Class</label>
              <select value={form.classId} onChange={e => setForm({...form, classId: e.target.value, sectionId: '', subjectId: ''})} className="input-dark">
                <option value="">-- Select --</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Subject</label>
              <select value={form.subjectId} onChange={e => setForm({...form, subjectId: e.target.value})} className="input-dark">
                <option value="">-- Select --</option>
                {selectedClass?.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Start Time</label>
              <input type="datetime-local" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">End Time</label>
              <input type="datetime-local" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} className="input-dark" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Meet ID (Optional)</label>
              <input value={form.meetId} onChange={e => setForm({...form, meetId: e.target.value})} className="input-dark" placeholder="e.g. abc-defg-hij" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleScheduleClass} disabled={isSaving} className="btn-primary flex items-center disabled:opacity-50">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Video className="w-4 h-4 mr-2" />}
              Schedule
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-slate-100">Scheduled Classes ({onlineClasses.length})</h3>
          
          {onlineClasses.length === 0 ? (
            <div className="glass-card border border-slate-800/60 rounded-xl p-12 text-center">
              <Video className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">No online classes scheduled yet.</p>
            </div>
          ) : (
            onlineClasses.map(cls => (
              <div key={cls.id} className={`border rounded-xl p-5 relative overflow-hidden ${cls.status === 'LIVE' ? 'border-red-500/30 bg-red-500/5 shadow-lg' : 'border-slate-800/60 glass-card hover:border-slate-700'}`}>
                {cls.status === 'LIVE' && (
                  <div className="absolute top-0 right-0 px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-bl-lg flex items-center shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse mr-2"></span>
                    LIVE NOW
                  </div>
                )}
                
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${cls.status === 'LIVE' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    <Video className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-100 text-lg">{cls.title}</h4>
                    <div className="flex flex-wrap items-center text-sm text-slate-400 mt-2 gap-y-2 gap-x-4">
                      <span className="font-medium bg-slate-800/60 px-2 py-0.5 rounded">{cls.subject?.name}</span>
                      <span className="text-slate-500">&bull;</span>
                      <span>{cls.class?.name}{cls.section ? ` - ${cls.section.name}` : ''}</span>
                      <span className="text-slate-500">&bull;</span>
                      <span className="flex items-center text-slate-300 font-medium">
                        <Clock className="w-4 h-4 mr-1 text-slate-500" />
                        {new Date(cls.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(cls.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mt-2">Instructor: {cls.teacher?.firstName} {cls.teacher?.lastName}</p>
                    
                    {cls.meetId && (
                      <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                        <div className="flex items-center bg-slate-800/60 rounded px-3 py-1.5 border border-slate-800/60">
                          <span className="text-xs text-slate-400 mr-2">Meet ID:</span>
                          <code className="text-sm font-mono text-slate-100">{cls.meetId}</code>
                          <button onClick={() => copyMeetId(cls.meetId!)} className="ml-3 text-slate-500 hover:text-slate-300">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button className={`px-5 py-1.5 rounded-md text-sm font-medium transition-colors shadow-lg ${cls.status === 'LIVE' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-gray-800 text-white hover:bg-gray-900'}`}>
                          {cls.status === 'LIVE' ? 'Join Class' : 'Start Class'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="glass-card border border-slate-800/60 rounded-xl p-5 h-fit shadow-lg">
          <h3 className="font-semibold text-slate-100 flex items-center mb-4">
            <Calendar className="w-5 h-5 mr-2 text-blue-400" /> Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-slate-800">
              <span className="text-sm text-slate-400">Total Scheduled</span>
              <span className="text-lg font-bold text-slate-100">{onlineClasses.length}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-800">
              <span className="text-sm text-slate-400">Live Now</span>
              <span className="text-lg font-bold text-red-400">{onlineClasses.filter(c => c.status === 'LIVE').length}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-sm text-slate-400">Completed</span>
              <span className="text-lg font-bold text-emerald-400">{onlineClasses.filter(c => c.status === 'COMPLETED').length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnlineClasses;
