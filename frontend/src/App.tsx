import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import RegisterSchool from './pages/RegisterSchool';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentForm from './pages/StudentForm';
import FeeStructureSetup from './pages/fees/FeeStructureSetup';
import FeeCollection from './pages/fees/FeeCollection';
import ClassManagement from './pages/academics/ClassManagement';
import AttendanceMarking from './pages/academics/AttendanceMarking';
import Noticeboard from './pages/communication/Noticeboard';
import Inbox from './pages/communication/Inbox';
import HrDashboard from './pages/hr/HrDashboard';
import Payroll from './pages/hr/Payroll';
import Homework from './pages/academics/Homework';
import OnlineClasses from './pages/academics/OnlineClasses';
import AdvancedExams from './pages/academics/AdvancedExams';
import Certificates from './pages/academics/Certificates';
import Transport from './pages/infrastructure/Transport';
import Library from './pages/infrastructure/Library';
import AdminManagement from './pages/admin/AdminManagement';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register-school" element={<RegisterSchool />} />
          
          {/* Protected Routes Wrapper */}
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="students/new" element={<StudentForm />} />
          <Route path="admin-management" element={<AdminManagement />} />
          <Route path="fees/setup" element={<FeeStructureSetup />} />
          <Route path="fees/collect" element={<FeeCollection />} />
          <Route path="academics/classes" element={<ClassManagement />} />
          <Route path="academics/attendance" element={<AttendanceMarking />} />
          <Route path="communication/noticeboard" element={<Noticeboard />} />
          <Route path="communication/inbox" element={<Inbox />} />
          <Route path="hr/dashboard" element={<HrDashboard />} />
          <Route path="hr/payroll" element={<Payroll />} />
          <Route path="academics/homework" element={<Homework />} />
          <Route path="academics/online-classes" element={<OnlineClasses />} />
          <Route path="academics/advanced-exams" element={<AdvancedExams />} />
          <Route path="academics/certificates" element={<Certificates />} />
          <Route path="infrastructure/transport" element={<Transport />} />
          <Route path="infrastructure/library" element={<Library />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AuthProvider>
  );
}

export default App;
