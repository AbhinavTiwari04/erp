import { useState, useEffect } from 'react';
import { BookOpen, FileText, CheckCircle, Clock, UploadCloud, Plus, Loader2, X } from 'lucide-react';
import api from '../../lib/api';

interface HomeworkItem {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  documentUrl?: string;
  class: { name: string };
  section?: { name: string };
  subject: { name: string };
  teacher: { firstName: string; lastName: string };
  submissions: { status: string }[];
}

interface TutorialItem {
  id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  documentUrl?: string;
  class: { name: string };
  subject: { name: string };
  createdAt: string;
}

interface ClassOption {
  id: string; name: string;
  sections: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
}

const Homework = () => {
  const [activeTab, setActiveTab] = useState<'HOMEWORK' | 'TUTORIALS'>('HOMEWORK');
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [classes, setClasses] = useState<ClassOption[]>([]);

  // Form state
  const [form, setForm] = useState({ title: '', description: '', classId: '', sectionId: '', subjectId: '', dueDate: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [hwRes, tutRes, classRes] = await Promise.all([
        api.get('/elearning/homework').catch(() => ({ data: [] })),
        api.get('/elearning/tutorials').catch(() => ({ data: [] })),
        api.get('/academics/classes').catch(() => ({ data: [] })),
      ]);
      setHomeworks(hwRes.data);
      setTutorials(tutRes.data);
      setClasses(classRes.data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateHomework = async () => {
    if (!form.title || !form.classId || !form.subjectId || !form.dueDate) return;
    setIsSaving(true);
    try {
      await api.post('/elearning/homework', {
        title: form.title,
        description: form.description,
        classId: form.classId,
        sectionId: form.sectionId || undefined,
        subjectId: form.subjectId,
        dueDate: form.dueDate,
      });
      setShowModal(false);
      setForm({ title: '', description: '', classId: '', sectionId: '', subjectId: '', dueDate: '' });
      fetchData();
    } catch (err) { console.error(err); alert('Failed to create homework'); }
    finally { setIsSaving(false); }
  };

  const selectedClass = classes.find(c => c.id === form.classId);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">E-Learning Materials</h1>
          <p className="text-sm text-slate-400 mt-1">Manage homework assignments, student submissions, and tutorials.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center px-4 py-2 glass-card border border-slate-700 text-slate-300 rounded-md text-sm font-medium hover:bg-slate-900/40 shadow-lg">
            <UploadCloud className="w-4 h-4 mr-2" /> Upload Tutorial
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-lg">
            <Plus className="w-4 h-4 mr-2" /> Assign Homework
          </button>
        </div>
      </div>

      {/* Create Homework Modal */}
      {showModal && (
        <div className="glass-card rounded-2xl p-6 space-y-4 border border-slate-700">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-base font-semibold text-slate-200">New Homework Assignment</h3>
            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-dark" placeholder="e.g. Algebra Equations Chapter 5" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-dark min-h-[80px]" placeholder="Assignment instructions..." />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Class</label>
              <select value={form.classId} onChange={e => setForm({...form, classId: e.target.value, sectionId: '', subjectId: ''})} className="input-dark">
                <option value="">-- Select --</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Section</label>
              <select value={form.sectionId} onChange={e => setForm({...form, sectionId: e.target.value})} className="input-dark">
                <option value="">-- All Sections --</option>
                {selectedClass?.sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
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
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} className="input-dark" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleCreateHomework} disabled={isSaving} className="btn-primary flex items-center disabled:opacity-50">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Create Assignment
            </button>
          </div>
        </div>
      )}

      <div className="glass-card rounded-xl shadow-lg border border-slate-800/60 overflow-hidden">
        <div className="flex border-b border-slate-800/60">
          <button 
            onClick={() => setActiveTab('HOMEWORK')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center ${activeTab === 'HOMEWORK' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-900/40'}`}
          >
            <BookOpen className="w-4 h-4 mr-2" /> Homework Assignments ({homeworks.length})
          </button>
          <button 
            onClick={() => setActiveTab('TUTORIALS')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center ${activeTab === 'TUTORIALS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-900/40'}`}
          >
            <FileText className="w-4 h-4 mr-2" /> Tutorials & Notes ({tutorials.length})
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'HOMEWORK' ? (
            homeworks.length === 0 ? (
              <div className="text-center py-16 text-slate-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p>No homework assignments yet. Click "Assign Homework" to create one.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {homeworks.map(hw => (
                  <div key={hw.id} className="border border-slate-800/60 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-300/30 transition-colors cursor-pointer group">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-slate-100 group-hover:text-blue-400 transition-colors">{hw.title}</h3>
                      </div>
                      <div className="flex items-center text-sm text-slate-400 mt-2 gap-4">
                        <span className="flex items-center"><BookOpen className="w-3 h-3 mr-1" /> {hw.subject?.name}</span>
                        <span className="flex items-center text-slate-500">&bull;</span>
                        <span>{hw.class?.name}{hw.section ? ` - ${hw.section.name}` : ''}</span>
                        <span className="flex items-center text-slate-500">&bull;</span>
                        <span className="flex items-center text-amber-400"><Clock className="w-3 h-3 mr-1" /> Due: {new Date(hw.dueDate).toLocaleDateString()}</span>
                      </div>
                      {hw.description && <p className="text-xs text-slate-500 mt-2 line-clamp-1">{hw.description}</p>}
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-slate-100">{hw.submissions?.length || 0}</p>
                        <p className="text-xs text-slate-400 font-medium">Submitted</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-slate-900/40 border border-slate-800/60 flex items-center justify-center text-slate-500 group-hover:bg-blue-500/10 group-hover:text-blue-400 group-hover:border-blue-500/20 transition-all">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            tutorials.length === 0 ? (
              <div className="text-center py-16 text-slate-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p>No tutorials uploaded yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tutorials.map(tut => (
                  <div key={tut.id} className="border border-slate-800/60 rounded-lg p-4 flex gap-4 hover:shadow-md transition-shadow cursor-pointer hover:border-slate-700">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${tut.videoUrl ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-100">{tut.title}</h4>
                      <p className="text-sm text-slate-400 mt-1">{tut.subject?.name} &bull; {tut.class?.name}</p>
                      <p className="text-xs text-slate-500 mt-2 flex items-center">
                        <span className="font-medium mr-2 text-slate-400">{tut.videoUrl ? 'Video' : 'Document'}</span> Uploaded {new Date(tut.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default Homework;
