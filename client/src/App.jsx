import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import { Spinner } from './components/ui.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import Students from './pages/admin/Students.jsx';
import Rooms from './pages/admin/Rooms.jsx';
import Fees from './pages/admin/Fees.jsx';
import Complaints from './pages/admin/Complaints.jsx';
import Attendance from './pages/admin/Attendance.jsx';
import Notifications from './pages/admin/Notifications.jsx';

import StudentDashboard from './pages/student/StudentDashboard.jsx';
import MyRoom from './pages/student/MyRoom.jsx';
import MyFees from './pages/student/MyFees.jsx';
import MyComplaints from './pages/student/MyComplaints.jsx';
import MyAttendance from './pages/student/MyAttendance.jsx';
import MyNotifications from './pages/student/MyNotifications.jsx';
import Profile from './pages/student/Profile.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="fees" element={<Fees />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      {/* Student */}
      <Route
        path="/app"
        element={
          <ProtectedRoute role="student">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="room" element={<MyRoom />} />
        <Route path="fees" element={<MyFees />} />
        <Route path="complaints" element={<MyComplaints />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="notifications" element={<MyNotifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Root redirect based on role */}
      <Route
        path="*"
        element={
          <Navigate to={!user ? '/login' : user.role === 'admin' ? '/admin' : '/app'} replace />
        }
      />
    </Routes>
  );
}
