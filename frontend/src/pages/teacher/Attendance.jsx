import { useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function TeacherAttendance() {
  const [form, setForm] = useState({ student_id: '', status: 'keldi' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const result = await api.markAttendance(form)
      setSuccess(`Davomat saqlandi: ${result.full_name}`)
      setForm({ student_id: '', status: 'keldi' })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <Alert message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <form className="card form-grid narrow" onSubmit={handleSubmit}>
        <h2>Davomat belgilash</h2>

        <label>
          Talaba ID
          <input
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            placeholder="masalan: 240421"
            required
          />
        </label>

        <label>
          Holat
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="keldi">Keldi</option>
            <option value="kelmadi">Kelmadi</option>
            <option value="sababli">Sababli</option>
          </select>
        </label>

        <button type="submit" className="btn btn-primary">Saqlash</button>
      </form>
    </div>
  )
}
