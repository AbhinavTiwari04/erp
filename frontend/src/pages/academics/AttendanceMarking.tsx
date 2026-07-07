import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Save, CheckCircle, XCircle, Clock, AlertTriangle, Loader2 } from 'lucide-react';
import api from '../../lib/api';

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
interface StudentAttendance { id: string; rollNumber: string; name: string; status: AttendanceStatus }
interface ClassOption { id: string; name: string; sections: { id: string; name: string }[] }

const statusConfig: Record<AttendanceStatus, { icon: ReactNode; color: string; bg: string }> = {
  PRESENT: { icon: <CheckCircle className="w-4 h-4" />, color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' },
  ABSENT: { icon: <XCircle className="w-4 h-4" />, color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/30 text-red-400' },
  LATE: { icon: <Clock className="w-4 h-4" />, color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30 text-amber-400' },
  HALF_DAY: { icon: <AlertTriangle className="w-4 h-4" />, color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/30 text-orange-400' },
};

const AttendanceMarking = () => {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<StudentAttendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    api.get('/academics/classes').then(res => {
      const data = res.data;
      setClasses(data);
      if (data.length > 0) {
        setSelectedClassId(data[0].id);
        if (data[0].sections.length > 0) setSelectedSectionId(data[0].sections[0].id);
      }
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedSectionId) return;
    const cls = classes.find(c => c.id === selectedClassId);
    if (!cls) return;
    const sec = cls.sections.find(s => s.id === selectedSectionId);
    if (!sec) return;
    // Load students for this section from API
    api.get(`/academics/classes`).then(res => {
      const fullClass = res.data.find((c: any) => c.id === selectedClassId);
      if (!fullClass) return;
      const fullSec = fullClass.sections.find((s: any) => s.id === selectedSectionId);
      if (!fullSec) return;
      setStudents(fullSec.students.map((s: any) => ({
        id: s.id,
        rollNumber: s.rollNumber || '-',
        name: `${s.firstName} ${s.lastName}`,
        status: 'PRESENT' as AttendanceStatus,
      })));
    });
  }, [selectedSectionId, selectedClassId, classes]);

  const toggleStatus = (studentId: string, newStatus: AttendanceStatus) => {
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status: newStatus } : s));
  };

  const markAllPresent = () => {
    setStudents(prev => prev.map(s => ({ ...s, status: 'PRESENT' })));
  };

  const saveAttendance = async () => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      await api.post('/academics/attendance', {
        date: selectedDate,
        records: students.map(s => ({ studentId: s.id, status: s.status })),
      });
      setSaveMessage('Attendance saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setSaveMessage('Failed to save attendance');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);
  const summary = {
    present: students.filter(s => s.status === 'PRESENT').length,
    absent: students.filter(s => s.status === 'ABSENT').length,
    late: students.filter(s => s.status === 'LATE').length,
    halfDay: students.filter(s => s.status === 'HALF_DAY').length,
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Daily Attendance</h1>
        <p className="text-sm text-slate-400 mt-1">Mark student attendance for a class section.</p>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Class</label>
            <select value={selectedClassId} onChange={e => {
              setSelectedClassId(e.target.value);
              const cls = classes.find(c => c.id === e.target.value);
              if (cls?.sections[0]) setSelectedSectionId(cls.sections[0].id);
            }} className="input-dark">
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Section</label>
            <select value={selectedSectionId} onChange={e => setSelectedSectionId(e.target.value)} className="input-dark">
              {selectedClass?.sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Date</label>
            <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="input-dark" />
          </div>
          <div className="flex items-end">
            <button onClick={markAllPresent} className="w-full px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-500/20">
              Mark All Present
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4 text-center border-emerald-500/20">
          <p className="text-2xl font-bold text-emerald-400">{summary.present}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Present</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center border-red-500/20">
          <p className="text-2xl font-bold text-red-400">{summary.absent}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Absent</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center border-amber-500/20">
          <p className="text-2xl font-bold text-amber-400">{summary.late}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Late</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center border-orange-500/20">
          <p className="text-2xl font-bold text-orange-400">{summary.halfDay}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Half Day</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="table-dark">
          <thead>
            <tr>
              <th>Roll #</th>
              <th>Student Name</th>
              <th className="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr><td colSpan={3} className="text-center py-10 text-slate-500">No students found in this section.</td></tr>
            ) : students.map((student) => (
              <tr key={student.id}>
                <td className="font-mono text-slate-500 text-xs">{student.rollNumber}</td>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">{student.name.charAt(0)}</div>
                    <span className="font-medium text-slate-200">{student.name}</span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center justify-center gap-2">
                    {(Object.keys(statusConfig) as AttendanceStatus[]).map((status) => {
                      const config = statusConfig[status];
                      const isSelected = student.status === status;
                      return (
                        <button key={status} onClick={() => toggleStatus(student.id, status)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            isSelected ? `${config.bg} shadow-sm` : 'bg-slate-800/40 text-slate-500 border-slate-700 hover:border-slate-600'
                          }`}>
                          {config.icon}
                          <span className="hidden sm:inline">{status.replace('_', ' ')}</span>
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between">
          {saveMessage && <p className={`text-sm font-medium ${saveMessage.includes('success') ? 'text-emerald-400' : 'text-red-400'}`}>{saveMessage}</p>}
          {!saveMessage && <div />}
          <button onClick={saveAttendance} disabled={isSaving || students.length === 0}
            className="btn-primary flex items-center disabled:opacity-50">
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {isSaving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceMarking;
