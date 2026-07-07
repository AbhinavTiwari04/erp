import { useState, useEffect } from 'react';
import { Plus, ChevronDown, ChevronRight, Users, BookOpen, Loader2 } from 'lucide-react';
import api from '../../lib/api';

interface Section { id: string; name: string; students: any[] }
interface Subject { id: string; name: string; type?: string }
interface ClassItem { id: string; name: string; displayOrder: number; sections: Section[]; subjects: Subject[] }

const ClassManagement = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/academics/classes');
      setClasses(res.data);
      if (res.data.length > 0) setExpandedClass(res.data[0].id);
    } catch (err) {
      console.error('Failed to fetch classes', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Class & Section Management</h1>
          <p className="text-sm text-slate-400 mt-1">Organize classes, sections, and subject assignments.</p>
        </div>
        <button className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add Class
        </button>
      </div>

      {classes.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No classes found. Add your first class to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {classes.map((cls) => (
            <div key={cls.id} className="glass-card rounded-2xl overflow-hidden">
              <button
                onClick={() => setExpandedClass(expandedClass === cls.id ? null : cls.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-center">
                  {expandedClass === cls.id ?
                    <ChevronDown className="w-5 h-5 text-blue-400 mr-3" /> :
                    <ChevronRight className="w-5 h-5 text-slate-500 mr-3" />
                  }
                  <h3 className="text-lg font-semibold text-slate-100">{cls.name}</h3>
                  <span className="ml-3 badge-info">{cls.sections.length} Section{cls.sections.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span className="flex items-center"><Users className="w-4 h-4 mr-1" />{cls.sections.reduce((s, sec) => s + sec.students.length, 0)} Students</span>
                  <span className="flex items-center"><BookOpen className="w-4 h-4 mr-1" />{cls.subjects.length} Subjects</span>
                </div>
              </button>

              {expandedClass === cls.id && (
                <div className="border-t border-slate-800 px-6 py-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Sections</h4>
                      <div className="space-y-2">
                        {cls.sections.map((sec) => (
                          <div key={sec.id} className="flex items-center justify-between bg-slate-800/40 rounded-xl px-4 py-3 border border-slate-800/60 hover:border-slate-700 transition-colors">
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold mr-3">{sec.name}</div>
                              <span className="text-sm font-medium text-slate-200">Section {sec.name}</span>
                            </div>
                            <span className="text-xs text-slate-400">{sec.students.length} students</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Subjects</h4>
                      <div className="flex flex-wrap gap-2">
                        {cls.subjects.map((sub) => (
                          <span key={sub.id} className="badge-info">{sub.name}</span>
                        ))}
                        {cls.subjects.length === 0 && <p className="text-sm text-slate-500">No subjects assigned yet.</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClassManagement;
