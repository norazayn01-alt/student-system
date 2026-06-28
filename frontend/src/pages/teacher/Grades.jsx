import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import Alert from '../../components/Alert'

const GRADE_VALUES = {
  2: 55, // Pass (2)
  3: 70, // Pass (3)
  4: 85, // Merit (4)
  5: 95, // Distinction (5)
}

export default function TeacherGrades() {
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [selectedClass, setSelectedClass] = useState('9-A')
  const [subject, setSubject] = useState(user?.subject || 'Programming')
  
  // Grades map state: { [student_id]: grade_number_value }
  const [gradesMap, setGradesMap] = useState({})
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api
      .getStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
  }, [])

  // Filter students by selected class group
  const classStudents = students.filter(s => s.class_group === selectedClass)

  // Handle grade select dropdown change
  const handleGradeChange = (studentId, value) => {
    setGradesMap(prev => {
      const updated = { ...prev }
      if (value === "") {
        delete updated[studentId]
      } else {
        updated[studentId] = parseInt(value, 10)
      }
      return updated
    })
  }

  // Get style class for grade dropdown based on selection
  const getGradeSelectClass = (val) => {
    if (!val) return 'grade-select select-default'
    if (val === 2) return 'grade-select select-fail'
    if (val === 3) return 'grade-select select-pass'
    if (val === 4) return 'grade-select select-merit'
    if (val === 5) return 'grade-select select-distinction'
    return 'grade-select select-default'
  }

  // Submit all marked grades to backend
  const handleBulkSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    const gradedIds = Object.keys(gradesMap)
    if (gradedIds.length === 0) {
      setError("Iltimos, kamida bitta talabaga baho belgilang!")
      return
    }

    setLoading(true)
    try {
      const todayStr = new Date().toISOString().slice(0, 10)
      
      // Save all grades in parallel
      await Promise.all(
        gradedIds.map(studentId => {
          const numericGrade = GRADE_VALUES[gradesMap[studentId]]
          return api.addGrade({
            student_id: studentId,
            subject: subject,
            grade: numericGrade,
            date: todayStr
          })
        })
      )

      setSuccess(`Baholar muvaffaqiyatli saqlandi! (${gradedIds.length} ta talaba)`)
      setGradesMap({}) // clear selection
      
      // Refresh students average grades from API
      const updatedStudents = await api.getStudents()
      setStudents(updatedStudents)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grades-grid-container">
      <Alert message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {/* ── Top Selector Row ────────────────────────────────────────── */}
      <div className="class-select-row">
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: '0.25rem' }}>
              Sinfni tanlang:
            </label>
            <select 
              value={selectedClass} 
              onChange={(e) => {
                setSelectedClass(e.target.value)
                setGradesMap({}) // clear selection on class change
              }}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '0.9rem', fontWeight: 'bold' }}
            >
              <option value="9-A">9-A sinf</option>
              <option value="10-B">10-B sinf</option>
              <option value="11-C">11-C sinf</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: '0.25rem' }}>
              Fanni tanlang:
            </label>
            <select 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '0.9rem', fontWeight: 'bold', width: '180px' }}
            >
              <option value="Programming">Programming</option>
              <option value="Full stack">Full stack</option>
              <option value="Syber Security">Syber Security</option>
            </select>
          </div>
        </div>

        <div className="muted" style={{ fontSize: '0.9rem' }}>
          O'qituvchi: <strong>{user?.full_name}</strong> ({user?.subject || 'Barcha fanlar'})
        </div>
      </div>

      {/* ── Students List & Grading Interface ──────────────────────── */}
      <div className="card table-wrap">
        <table className="asl-table grades-table">
          <thead>
            <tr>
              <th>Talaba ismi</th>
              <th>Talaba ID</th>
              <th>Joriy o'rtacha baho</th>
              <th style={{ textAlign: 'center', width: '220px' }}>Yangi baho (2 - 5)</th>
            </tr>
          </thead>
          <tbody>
            {classStudents.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
                  Ushbu sinfda o'quvchilar mavjud emas.
                </td>
              </tr>
            ) : (
              classStudents.map((s) => {
                const currentGrade = gradesMap[s.student_id] || ""

                return (
                  <tr key={s.student_id}>
                    <td className="font-bold">{s.full_name}</td>
                    <td>{s.student_id}</td>
                    <td>
                      <span className={`badge ${s.average_grade >= 60 ? 'badge-success' : 'badge-danger'}`}>
                        {s.average_grade} %
                      </span>
                    </td>
                    <td style={{ display: 'flex', justifyContent: 'center' }}>
                      <select
                        value={currentGrade}
                        onChange={(e) => handleGradeChange(s.student_id, e.target.value)}
                        className={getGradeSelectClass(currentGrade)}
                      >
                        <option value="">- Baholash -</option>
                        <option value="2">Pass (2)</option>
                        <option value="3">Pass (3)</option>
                        <option value="4">Merit (4)</option>
                        <option value="5">Distinction (5)</option>
                      </select>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Bulk Save Action Footer ─────────────────────────────────── */}
      {classStudents.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={handleBulkSubmit}
            disabled={loading || Object.keys(gradesMap).length === 0}
            style={{ padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 'bold' }}
          >
            {loading ? 'Saqlanmoqda...' : `Baholarni saqlash (${Object.keys(gradesMap).length})`}
          </button>
        </div>
      )}
    </div>
  )
}
