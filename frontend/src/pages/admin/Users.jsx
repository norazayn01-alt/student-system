import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

const ROLE_LABELS = { admin: 'Admin', teacher: "O'qituvchi", student: 'Talaba' }

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    role: 'student',
    username: '',
    password: '',
    full_name: '',
    subject: '',
    student_id: '',
    class_group: '9-A',
  })

  const loadUsers = () => {
    api
      .getUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await api.createUser(form)
      setSuccess('Foydalanuvchi yaratildi')
      setForm({
        role: 'student',
        username: '',
        password: '',
        full_name: '',
        subject: '',
        student_id: '',
        class_group: '9-A',
      })
      setShowForm(false)
      loadUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (username) => {
    if (!window.confirm(`"${username}" ni o'chirasizmi?`)) return
    setError('')
    try {
      await api.deleteUser(username)
      setSuccess('Foydalanuvchi o\'chirildi')
      loadUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleResetPassword = async (username) => {
    const newPassword = window.prompt('Yangi parolni kiriting:')
    if (!newPassword) return
    setError('')
    try {
      await api.resetPassword(username, newPassword)
      setSuccess('Parol yangilandi')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <Alert message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Bekor qilish' : '+ Yangi foydalanuvchi'}
        </button>
      </div>

      {showForm && (
        <form className="card form-grid" onSubmit={handleCreate}>
          <h2>Yangi foydalanuvchi</h2>

          <label>
            Rol
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="admin">Admin</option>
              <option value="teacher">O'qituvchi</option>
              <option value="student">Talaba</option>
            </select>
          </label>

          <label>
            Username
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </label>

          <label>
            Parol
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>

          <label>
            To'liq ism
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </label>

          {form.role === 'teacher' && (
            <label>
              Fan
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </label>
          )}

          {form.role === 'student' && (
            <>
              <label>
                Talaba ID
                <input
                  value={form.student_id}
                  onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                  required
                />
              </label>
              <label>
                Sinf / Guruh
                <select
                  value={form.class_group}
                  onChange={(e) => setForm({ ...form, class_group: e.target.value })}
                >
                  <option value="9-A">9-A sinf</option>
                  <option value="10-B">10-B sinf</option>
                  <option value="11-C">11-C sinf</option>
                </select>
              </label>
            </>
          )}

          <button type="submit" className="btn btn-primary">Saqlash</button>
        </form>
      )}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Username</th>
              <th>Ism</th>
              <th>Rol</th>
              <th>Qo'shimcha</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.username}>
                <td>{u.username}</td>
                <td>{u.full_name}</td>
                <td><span className="badge">{ROLE_LABELS[u.role]}</span></td>
                <td>{u.student_id ? `${u.student_id} (${u.class_group || '9-A'})` : (u.subject || '—')}</td>
                <td className="actions">
                  <button type="button" className="btn btn-sm" onClick={() => handleResetPassword(u.username)}>
                    Parol
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(u.username)}>
                    O'chirish
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
