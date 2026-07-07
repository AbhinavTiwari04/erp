import { useState, useEffect } from 'react';
import { FileText, Save, Download, Loader2, Plus } from 'lucide-react';
import api from '../../lib/api';

interface Exam { id: string; name: string; startDate: string; endDate: string; status?: string }
interface ClassOption { id: string; name: string; subjects: { id: string; name: string }[], sections: { id: string; name: string; students: any[] }[] }

const AdvancedExams = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<'EXAMS' | 'GRADING' | 'REPORTS'>('EXAMS');
  
  // Grading state
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [marks, setMarks] = useState<Record<string, { marksObtained: number; maxMarks: number }>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/academics/exams').catch(() => ({ data: [] })),
      api.get('/academics/classes').catch(() => ({ data: [] }))
    ]).then(([examsRes, classesRes]) => {
      setExams(examsRes.data);
      setClasses(classesRes.data);
      if (examsRes.data.length > 0) setSelectedExamId(examsRes.data[0].id);
      if (classesRes.data.length > 0) {
        setSelectedClassId(classesRes.data[0].id);
        if (classesRes.data[0].sections.length > 0) setSelectedSectionId(classesRes.data[0].sections[0].id);
        if (classesRes.data[0].subjects.length > 0) setSelectedSubjectId(classesRes.data[0].subjects[0].id);
      }
    }).finally(() => setIsLoading(false));
  }, []);

  const handleMarksChange = (studentId: string, field: 'marksObtained' | 'maxMarks', value: string) => {
    setMarks(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: parseInt(value) || 0,
        maxMarks: prev[studentId]?.maxMarks || 100 // default max marks
      }
    }));
  };

  const submitMarks = async () => {
    setIsSaving(true);
    const results = Object.keys(marks).map(studentId => ({
      studentId,
      marksObtained: marks[studentId].marksObtained,
      maxMarks: marks[studentId].maxMarks
    }));

    try {
      await api.post('/academics/marks', {
        examId: selectedExamId,
        subjectId: selectedSubjectId,
        results
      });
      alert('Marks saved successfully!');
    } catch (err) { console.error(err); alert('Failed to save marks'); }
    finally { setIsSaving(false); }
  };

  const activeClass = classes.find(c => c.id === selectedClassId);
  const activeSection = activeClass?.sections.find(s => s.id === selectedSectionId);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Exams & Grading</h1>
          <p className="text-sm text-slate-400 mt-1">Manage examinations, input marks, and generate report cards.</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="flex border-b border-slate-800">
          <button onClick={() => setActiveTab('EXAMS')} className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'EXAMS' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/40'}`}>
            Examinations
          </button>
          <button onClick={() => setActiveTab('GRADING')} className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'GRADING' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/40'}`}>
            Enter Marks
          </button>
          <button onClick={() => setActiveTab('REPORTS')} className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'REPORTS' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/40'}`}>
            Report Cards
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'EXAMS' && (
            <div className="space-y-4">
              <div className="flex justify-end mb-4"><button className="btn-primary flex items-center"><Plus className="w-4 h-4 mr-2" /> New Exam</button></div>
              {exams.length === 0 ? <p className="text-slate-500 text-center py-10">No exams created yet.</p> : (
                <table className="table-dark">
                  <thead><tr><th>Exam Name</th><th>Start Date</th><th>End Date</th><th>Status</th></tr></thead>
                  <tbody>
                    {exams.map(e => (
                      <tr key={e.id}>
                        <td className="font-medium text-slate-200">{e.name}</td>
                        <td className="text-slate-400">{new Date(e.startDate).toLocaleDateString()}</td>
                        <td className="text-slate-400">{new Date(e.endDate).toLocaleDateString()}</td>
                        <td><span className="badge-info">Scheduled</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'GRADING' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 bg-slate-900/40 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Exam</label>
                  <select value={selectedExamId} onChange={e => setSelectedExamId(e.target.value)} className="input-dark">
                    {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Class</label>
                  <select value={selectedClassId} onChange={e => {
                    setSelectedClassId(e.target.value);
                    const cls = classes.find(c => c.id === e.target.value);
                    if (cls?.sections[0]) setSelectedSectionId(cls.sections[0].id);
                    if (cls?.subjects[0]) setSelectedSubjectId(cls.subjects[0].id);
                  }} className="input-dark">
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Section</label>
                  <select value={selectedSectionId} onChange={e => setSelectedSectionId(e.target.value)} className="input-dark">
                    {activeClass?.sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">Subject</label>
                  <select value={selectedSubjectId} onChange={e => setSelectedSubjectId(e.target.value)} className="input-dark">
                    {activeClass?.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>

              {!activeSection?.students || activeSection.students.length === 0 ? (
                <p className="text-center py-10 text-slate-500">No students found in this section.</p>
              ) : (
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <table className="table-dark">
                    <thead className="bg-slate-900/40">
                      <tr><th>Roll #</th><th>Student Name</th><th className="w-32">Marks Obtained</th><th className="w-32">Max Marks</th></tr>
                    </thead>
                    <tbody>
                      {activeSection.students.map((student: any) => (
                        <tr key={student.id}>
                          <td className="font-mono text-slate-500 text-xs">{student.rollNumber || '-'}</td>
                          <td className="font-medium text-slate-200">{student.firstName} {student.lastName}</td>
                          <td><input type="number" className="input-dark py-1.5 text-center" value={marks[student.id]?.marksObtained || ''} onChange={e => handleMarksChange(student.id, 'marksObtained', e.target.value)} /></td>
                          <td><input type="number" className="input-dark py-1.5 text-center" value={marks[student.id]?.maxMarks || 100} onChange={e => handleMarksChange(student.id, 'maxMarks', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-4 bg-slate-900/40 flex justify-end">
                    <button onClick={submitMarks} disabled={isSaving} className="btn-primary flex items-center">
                      {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                      Save Marks
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'REPORTS' && (
            <div className="text-center py-20">
              <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-200">Report Cards</h3>
              <p className="text-slate-400 mt-2 max-w-md mx-auto">Select a student and exam to generate their final report card. Real API endpoint `/api/v1/academics/report-card/:studentId/:examId` is ready.</p>
              <button className="btn-secondary mt-6 flex items-center mx-auto"><Download className="w-4 h-4 mr-2" /> Download Demo Report</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedExams;
