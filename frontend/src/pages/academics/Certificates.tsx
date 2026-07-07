import { useState, useEffect } from 'react';
import { Award, FileSignature, Printer, Share2, Loader2, Download } from 'lucide-react';
import api from '../../lib/api';

interface ExamOption { id: string; name: string; startDate: string; endDate: string }
interface ClassOption { id: string; name: string; sections: { id: string; name: string; students: any[] }[] }
interface ReportCard { id: string; totalMarks: number; percentage: number; finalGrade?: string; remarks?: string; student: { firstName: string; lastName: string; admissionNumber: string } }
interface TC { id: string; issueDate: string; reason?: string; status: string; student: { firstName: string; lastName: string; admissionNumber: string } }

const Certificates = () => {
  const [activeTab, setActiveTab] = useState<'REPORT_CARDS' | 'TRANSFER_CERT'>('REPORT_CARDS');
  const [exams, setExams] = useState<ExamOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Report Cards state
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [reportCards, setReportCards] = useState<ReportCard[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // TC state
  const [tcAdmissionNo, setTcAdmissionNo] = useState('');
  const [tcReason, setTcReason] = useState('');
  const [isIssuing, setIsIssuing] = useState(false);
  const [recentTCs, setRecentTCs] = useState<TC[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/academics/exams').catch(() => ({ data: [] })),
      api.get('/academics/classes').catch(() => ({ data: [] })),
    ]).then(([examsRes, classesRes]) => {
      setExams(examsRes.data);
      setClasses(classesRes.data);
      if (examsRes.data.length > 0) setSelectedExamId(examsRes.data[0].id);
      if (classesRes.data.length > 0) setSelectedClassId(classesRes.data[0].id);
    }).finally(() => setIsLoading(false));
  }, []);

  const generateReportCards = async () => {
    if (!selectedExamId || !selectedClassId) return;
    setIsGenerating(true);
    try {
      // Find students in selected class/section
      const selectedClassObj = classes.find(c => c.id === selectedClassId);
      const studentIds = selectedClassObj?.sections.flatMap(s => s.students.map((st: any) => st.id)) || [];
      
      if (studentIds.length === 0) {
        alert('No students found in this class.');
        return;
      }

      const res = await api.post('/advanced-exams/report-cards', {
        examId: selectedExamId,
        studentIds,
      });
      setReportCards(Array.isArray(res.data) ? res.data : [res.data]);
    } catch (err) { console.error(err); alert('Failed to generate report cards'); }
    finally { setIsGenerating(false); }
  };

  const issueTC = async () => {
    if (!tcAdmissionNo) return;
    setIsIssuing(true);
    try {
      // Find student by admission number
      const studentsRes = await api.get('/students');
      const student = studentsRes.data.find((s: any) => s.admissionNumber === tcAdmissionNo);
      if (!student) {
        alert('Student not found with that admission number.');
        return;
      }
      const res = await api.post('/advanced-exams/transfer-certificates', {
        studentId: student.id,
        reason: tcReason || 'Transfer',
      });
      setRecentTCs(prev => [res.data, ...prev]);
      setTcAdmissionNo('');
      setTcReason('');
      alert('Transfer Certificate issued successfully!');
    } catch (err) { console.error(err); alert('Failed to issue TC'); }
    finally { setIsIssuing(false); }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Certificates & Reports</h1>
        <p className="text-sm text-slate-400 mt-1">Generate dynamic report cards and issue Transfer Certificates (T.C.).</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button 
          onClick={() => setActiveTab('REPORT_CARDS')}
          className={`p-5 rounded-xl border text-left transition-all ${activeTab === 'REPORT_CARDS' ? 'border-blue-500/40 bg-blue-500/5 shadow-lg ring-1 ring-blue-500/30' : 'border-slate-800/60 glass-card hover:border-blue-500/20'}`}
        >
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${activeTab === 'REPORT_CARDS' ? 'bg-blue-500 text-white' : 'bg-slate-800/60 text-slate-400'}`}>
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-slate-100">Report Cards</h3>
          <p className="text-sm text-slate-400 mt-1">Generate comprehensive term report cards based on grading rules.</p>
        </button>
        
        <button 
          onClick={() => setActiveTab('TRANSFER_CERT')}
          className={`p-5 rounded-xl border text-left transition-all ${activeTab === 'TRANSFER_CERT' ? 'border-purple-500/40 bg-purple-500/5 shadow-lg ring-1 ring-purple-500/30' : 'border-slate-800/60 glass-card hover:border-purple-500/20'}`}
        >
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${activeTab === 'TRANSFER_CERT' ? 'bg-purple-600 text-white' : 'bg-slate-800/60 text-slate-400'}`}>
            <FileSignature className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-slate-100">Transfer Certificates</h3>
          <p className="text-sm text-slate-400 mt-1">Process and issue student T.C. with dynamic generation.</p>
        </button>
      </div>

      <div className="glass-card border border-slate-800/60 rounded-xl shadow-lg p-6">
        {activeTab === 'REPORT_CARDS' ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="w-full sm:w-1/3">
                <label className="block text-sm font-medium text-slate-300 mb-1">Select Class</label>
                <select value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)} className="input-dark">
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="w-full sm:w-1/3">
                <label className="block text-sm font-medium text-slate-300 mb-1">Select Exam</label>
                <select value={selectedExamId} onChange={e => setSelectedExamId(e.target.value)} className="input-dark">
                  {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <button onClick={generateReportCards} disabled={isGenerating} className="btn-primary flex items-center disabled:opacity-50">
                {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                Generate
              </button>
            </div>

            {reportCards.length > 0 ? (
              <div className="border border-slate-800 rounded-xl overflow-hidden mt-4">
                <table className="table-dark">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Total Marks</th>
                      <th>Percentage</th>
                      <th>Grade</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportCards.map(rc => (
                      <tr key={rc.id}>
                        <td className="font-medium text-slate-200">{rc.student?.firstName} {rc.student?.lastName}</td>
                        <td className="text-slate-300">{rc.totalMarks}</td>
                        <td className="text-slate-300">{rc.percentage.toFixed(1)}%</td>
                        <td><span className="badge-info">{rc.finalGrade || 'N/A'}</span></td>
                        <td className="text-slate-400 text-xs">{rc.remarks || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mt-8 border-t border-slate-800 pt-8 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center mb-4">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium text-slate-100">Report Card Generator</h3>
                <p className="text-slate-400 text-sm max-w-md mt-2">Select a class and exam, then click Generate to create automated report cards with grades and percentages.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-4 flex items-start gap-4">
              <div className="bg-purple-500/10 p-2 rounded-full text-purple-400">
                <FileSignature className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-100">Issue a New T.C.</h4>
                <p className="text-sm text-slate-400 mt-1">Search for a student by admission number to process their departure and generate a verified Transfer Certificate.</p>
                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  <input type="text" value={tcAdmissionNo} onChange={e => setTcAdmissionNo(e.target.value)} placeholder="Admission Number (e.g. STD-1001)" className="input-dark w-64" />
                  <input type="text" value={tcReason} onChange={e => setTcReason(e.target.value)} placeholder="Reason (optional)" className="input-dark w-48" />
                  <button onClick={issueTC} disabled={isIssuing || !tcAdmissionNo} className="px-4 py-1.5 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 transition-colors shadow-lg disabled:opacity-50">
                    {isIssuing ? 'Processing...' : 'Verify & Issue'}
                  </button>
                </div>
              </div>
            </div>

            {recentTCs.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-slate-100 mb-4">Recently Issued Certificates</h4>
                <div className="border border-slate-800/60 rounded-lg overflow-hidden">
                  <table className="table-dark">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Admission No</th>
                        <th>Issue Date</th>
                        <th>Reason</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTCs.map(tc => (
                        <tr key={tc.id}>
                          <td className="font-medium text-slate-100">{tc.student?.firstName} {tc.student?.lastName}</td>
                          <td className="text-slate-400">{tc.student?.admissionNumber}</td>
                          <td className="text-slate-400">{new Date(tc.issueDate).toLocaleDateString()}</td>
                          <td className="text-slate-400">{tc.reason || '-'}</td>
                          <td className="flex justify-end gap-2">
                            <button className="text-slate-400 hover:text-slate-300 glass-card border border-slate-800/60 p-1.5 rounded shadow-lg">
                              <Printer className="w-4 h-4" />
                            </button>
                            <button className="text-blue-400 hover:text-blue-300 bg-blue-500/10 border border-blue-500/20 p-1.5 rounded shadow-lg">
                              <Share2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Certificates;
