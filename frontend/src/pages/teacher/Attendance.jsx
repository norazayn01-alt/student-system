import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

const STATUS_LABELS = {
  keldi: { text: 'Keldi', class: 'green' },
  sababli: { text: 'Kechikdi', class: 'yellow' },
  kelmadi: { text: 'Kelmadi', class: 'red' }
}

export default function TeacherAttendance() {
  const [students, setStudents] = useState([])
  const [selectedClass, setSelectedClass] = useState('9-A')
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .getStudents()
      .then((data) => {
        setStudents(data)
        // Initialize default attendance as "keldi" for all students
        const initial = {}
        data.forEach(s => {
          initial[s.student_id] = 'keldi'
        })
        setAttendance(initial)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Segment students into 3 mock classes based on index modulo
  const getFilteredStudents = () => {
    return students.filter((_, idx) => {
      if (selectedClass === '9-A') return idx % 3 === 0
      if (selectedClass === '10-B') return idx % 3 === 1
      return idx % 3 === 2
    })
  }

  // Cycles status: Keldi (Green) -> Kechikdi/Sababli (Yellow) -> Kelmadi (Red) -> Keldi
  const toggleAttendance = (studentId) => {
    const current = attendance[studentId] || 'keldi'
    let next = 'keldi'
    if (current === 'keldi') {
      next = 'sababli'
    } else if (current === 'sababli') {
      next = 'kelmadi'
    }
    setAttendance({
      ...attendance,
      [studentId]: next
    })
  }

  const handleSaveAll = async () => {
    setError('')
    setSuccess('')
    setSaving(true)
    
    const classStudents = getFilteredStudents()
    try {
      const promises = classStudents.map(s => 
        api.markAttendance({
          student_id: s.student_id,
          status: attendance[s.student_id] || 'keldi',
          date: new Date().toISOString().slice(0, 10)
        })
      )
      await Promise.all(promises)
      setSuccess(`${selectedClass} guruhi uchun davomat muvaffaqiyatli saqlandi!`)
    } catch (err) {
      setError(err.message || 'Davomatni saqlashda xatolik yuz berdi')
    } finally {
      setSaving(false)
    }
  }

  const filtered = getFilteredStudents()

  return (
    <div className="attendance-page-container">
      <Alert message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <div className="card toolbar-card">
        <div className="class-selector-row">
          <label className="selector-label">
            Sinfni tanlang:
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="class-select"
            >
              <option value="9-A">9-A sinf</option>
              <option value="10-B">10-B sinf</option>
              <option value="11-C">11-C sinf</option>
            </select>
          </label>
          <span className="class-badge">{selectedClass} guruh ro'yxati</span>
        </div>
      </div>

      {loading ? (
        <div className="page-loading">Yuklanmoqda...</div>
      ) : (
        <div className="card table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>Mark</th>
                <th>Talaba ismi</th>
                <th>Talaba ID</th>
                <th>Holat</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="4" className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
                    Sinfda talabalar mavjud emas
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const currentStatus = attendance[s.student_id] || 'keldi'
                  const statusInfo = STATUS_LABELS[currentStatus]

                  return (
                    <tr key={s.student_id}>
                      <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                        <div
                          className={`attendance-box ${statusInfo.class}`}
                          onClick={() => toggleAttendance(s.student_id)}
                          title="Holatni o'zgartirish uchun bosing"
                        />
                      </td>
                      <td className="font-bold">{s.full_name}</td>
                      <td>{s.student_id}</td>
                      <td>
                        <span className={`badge badge-${statusInfo.class}`}>
                          {statusInfo.text}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>

          {filtered.length > 0 && (
            <div className="attendance-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveAll}
                disabled={saving}
              >
                {saving ? "Saqlanmoqda..." : "Davomatni saqlash"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
