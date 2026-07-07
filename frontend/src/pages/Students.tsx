import { useState, useEffect } from 'react';
import { Plus, Search, Upload, Download, MoreVertical, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  admissionNumber: string;
  status: string;
  // backend might not return class/section directly without include, so we handle it gracefully
}

const Students = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get('/students');
        setStudents(res.data);
      } catch (err) {
        console.error('Failed to fetch students', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => 
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.admissionNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Students Directory</h1>
          <p className="text-sm text-slate-400 mt-1">Manage student records, admissions, and profiles.</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center">
            <Upload className="w-4 h-4 mr-2" />
            Bulk Upload
          </button>
          <button 
            onClick={() => navigate('/students/new')}
            className="btn-primary flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500" />
            </div>
            <input
              type="text"
              className="input-dark pl-11"
              placeholder="Search students by name, admission no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <button className="hidden sm:flex items-center px-4 py-2 border border-slate-700 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="table-dark">
            <thead>
              <tr>
                <th>Student</th>
                <th>Admission No</th>
                <th>Status</th>
                <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="text-center py-10">
                    <div className="flex flex-col items-center justify-center text-slate-500">
                      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                      Loading students...
                    </div>
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12">
                     <div className="flex flex-col items-center justify-center text-slate-500">
                      <div className="w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                        <GraduationCap className="w-6 h-6 text-slate-600" />
                      </div>
                      <p className="text-sm font-medium text-slate-400">No students found</p>
                      <p className="text-xs text-slate-500 mt-1">Try adjusting your search query or add a new student.</p>
                     </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20">
                            {student.firstName.charAt(0)}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-200">{student.firstName} {student.lastName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm text-slate-400 font-mono">
                      {student.admissionNumber}
                    </td>
                    <td>
                      <span className={student.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}>
                        {student.status}
                      </span>
                    </td>
                    <td className="text-right text-sm font-medium">
                      <button className="p-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Students;

