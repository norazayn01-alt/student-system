import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'

import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminStudents from './pages/admin/Students'
import AdminLogs from './pages/admin/Logs'

import TeacherStudents from './pages/teacher/Students'
import TeacherAttendance from './pages/teacher/Attendance'
import TeacherGrades from './pages/teacher/Grades'
import TeacherReports from './pages/teacher/Reports'

import StudentDashboard from './pages/student/Dashboard'
import StudentGrades from './pages/student/Grades'
import StudentAttendance from './pages/student/Attendance'

const ADMIN_NAV = [
  { to: '/admin', label: 'Bosh sahifa', end: true },
  { to: '/admin/users', label: 'Foydalanuvchilar' },
  { to: '/admin/students', label: 'Talabalar' },
  { to: '/admin/logs', label: 'Loglar va hisobot' },
]

const TEACHER_NAV = [
  { to: '/teacher', label: 'Talabalar', end: true },
  { to: '/teacher/attendance', label: 'Davomat' },
  { to: '/teacher/grades', label: 'Baholar' },
  { to: '/teacher/reports', label: 'Hisobotlar' },
]

const STUDENT_NAV = [
  { to: '/student', label: 'Bosh sahifa', end: true },
  { to: '/student/grades', label: 'Baholarim' },
  { to: '/student/attendance', label: 'Davomatim' },
]

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route element={<Layout title="Admin paneli" navItems={ADMIN_NAV} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/students" element={<AdminStudents />} />
              <Route path="/admin/logs" element={<AdminLogs />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['teacher']} />}>
            <Route element={<Layout title="O'qituvchi paneli" navItems={TEACHER_NAV} />}>
              <Route path="/teacher" element={<TeacherStudents />} />
              <Route path="/teacher/attendance" element={<TeacherAttendance />} />
              <Route path="/teacher/grades" element={<TeacherGrades />} />
              <Route path="/teacher/reports" element={<TeacherReports />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route element={<Layout title="Talaba paneli" navItems={STUDENT_NAV} />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/grades" element={<StudentGrades />} />
              <Route path="/student/attendance" element={<StudentAttendance />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
