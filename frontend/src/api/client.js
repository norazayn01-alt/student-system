const API_BASE = '/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = data.detail || data.message || 'So\'rov bajarilmadi'
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message))
  }

  return data
}

export const api = {
  login: (username, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  getMe: () => request('/auth/me'),
  getMetadata: () => request('/metadata'),

  // Admin
  getUsers: () => request('/admin/users'),
  createUser: (body) =>
    request('/admin/users', { method: 'POST', body: JSON.stringify(body) }),
  deleteUser: (username) =>
    request(`/admin/users/${encodeURIComponent(username)}`, { method: 'DELETE' }),
  resetPassword: (username, new_password) =>
    request(`/admin/users/${encodeURIComponent(username)}/password`, {
      method: 'PUT',
      body: JSON.stringify({ new_password }),
    }),
  getLogs: (limit = 20) => request(`/admin/logs?limit=${limit}`),
  getStatistics: () => request('/admin/statistics'),
  generateReport: () => request('/admin/report', { method: 'POST' }),

  // Teacher
  getStudents: () => request('/teacher/students'),
  getStudent: (studentId) => request(`/teacher/students/${encodeURIComponent(studentId)}`),
  markAttendance: (body) =>
    request('/teacher/attendance', { method: 'POST', body: JSON.stringify(body) }),
  addGrade: (body) =>
    request('/teacher/grades', { method: 'POST', body: JSON.stringify(body) }),
  getAttendanceReport: () => request('/teacher/reports/attendance'),
  getGradesReport: () => request('/teacher/reports/grades'),

  // Student
  getProfile: () => request('/student/profile'),
  getGrades: () => request('/student/grades'),
  getAttendance: () => request('/student/attendance'),
  getProgress: () => request('/student/progress'),
}
