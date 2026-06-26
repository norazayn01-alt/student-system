import { useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function TeacherGrades() {
  const [form, setForm] = useState({ student_id: '', subject: '', grade: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const result = await api.addGrade({
        ...form,
        grade: parseFloat(form.grade),
      })
      setSuccess(`Baho qo'shildi: ${result.full_name}`)
      setForm({ student_id: '', subject: '', grade: '' })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <Alert message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <form className="card form-grid narrow" onSubmit={handleSubmit}>
        <h2>Baho qo'yish</h2>

        <label>
          Talaba ID
          <input
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            required
          />
        </label>

        <label>
          Fan
          <input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
          />
        </label>

        <label>
          Baho (0-100)
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={form.grade}
            onChange={(e) => setForm({ ...form, grade: e.target.value })}
            required
          />
        </label>

        <button type="submit" className="btn btn-primary">Saqlash</button>
      </form>
    </div>
  )
}
