import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Login from './pages/Login';
import StudentDashboard from './pages/Student/StudentDashboard';
import StudentMessages from './pages/Student/StudentMessages';
import StudentForum from './pages/Student/StudentForum';
import StudentTickets from './pages/Student/StudentTickets';
import StudentAppointments from './pages/Student/StudentAppointments';
import StudentTimetable from './pages/Student/StudentTimetable';
import StudentResources from './pages/Student/StudentResources';
import StudentAnnouncements from './pages/Student/StudentAnnouncements';
import StudentLayout from './layouts/StudentLayout';
import LecturerLayout from './layouts/LecturerLayout';
import AdminLayout from './layouts/AdminLayout';
import LecturerDashboard from './pages/Lecturer/LecturerDashboard';
import LecturerTimetable from './pages/Lecturer/LecturerTimetable';
import LecturerMessages from './pages/Lecturer/LecturerMessages';
import LecturerForum from './pages/Lecturer/LecturerForum';
import LecturerTickets from './pages/Lecturer/LecturerTickets';
import LecturerAppointments from './pages/Lecturer/LecturerAppointments';
import LecturerResources from './pages/Lecturer/LecturerResources';
import LecturerAnnouncements from './pages/Lecturer/LecturerAnnouncements';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminBatches from './pages/Admin/AdminBatches';
import AdminTimetable from './pages/Admin/AdminTimetable';
import AdminTickets from './pages/Admin/AdminTickets';
import AdminForum from './pages/Admin/AdminForum';
import AdminAnnouncements from './pages/Admin/AdminAnnouncements';
import AdminAnalytics from './pages/Admin/AdminAnalytics';
import AdminSettings from './pages/Admin/AdminSettings';
import NotificationContainer from './components/common/NotificationContainer';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, isLoading } = useAuth();
  
  // Show loading spinner while authentication is being determined
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }
  
  // If no user and not loading, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // If user exists but wrong role, redirect to their correct dashboard
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={`/${user.role}`} replace />;
  }
  
  // User is authenticated and has correct role
  return children;
};

// App Routes Component
const AppRoutes = () => {
  const { user, isLoading } = useAuth();
  
  // Show loading state while authentication is being determined
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }
  
  return (
    <Routes>
      <Route 
        path="/login" 
        element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} 
      />
      
      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute requiredRole="student">
          <StudentLayout />
        </ProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="messages" element={<StudentMessages />} />
        <Route path="forum" element={<StudentForum />} />
        <Route path="tickets" element={<StudentTickets />} />
        <Route path="appointments" element={<StudentAppointments />} />
        <Route path="timetable" element={<StudentTimetable />} />
        <Route path="resources" element={<StudentResources />} />
        <Route path="announcements" element={<StudentAnnouncements />} />
      </Route>
      
      {/* Lecturer Routes */}
      <Route path="/lecturer" element={
        <ProtectedRoute requiredRole="lecturer">
          <LecturerLayout />
        </ProtectedRoute>
      }>
        <Route index element={<LecturerDashboard />} />
        <Route path="dashboard" element={<LecturerDashboard />} />
        <Route path="timetable" element={<LecturerTimetable />} />
        <Route path="messages" element={<LecturerMessages />} />
        <Route path="forum" element={<LecturerForum />} />
        <Route path="tickets" element={<LecturerTickets />} />
        <Route path="appointments" element={<LecturerAppointments />} />
        <Route path="resources" element={<LecturerResources />} />
        <Route path="announcements" element={<LecturerAnnouncements />} />
      </Route>
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute requiredRole="admin">
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="batches" element={<AdminBatches />} />
        <Route path="timetable" element={<AdminTimetable />} />
        <Route path="tickets" element={<AdminTickets />} />
        <Route path="forum" element={<AdminForum />} />
        <Route path="announcements" element={<AdminAnnouncements />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
      
      {/* Default redirect */}
      <Route 
        path="/" 
        element={
          user ? (
            <Navigate to={`/${user.role}`} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
      
      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-secondary-50">
            <AppRoutes />
            <NotificationContainer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
