import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function TeacherReports() {
  const [attendance, setAttendance] = useState([])
  const [grades, setGrades] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.getAttendanceReport(), api.getGradesReport()])
      .then(([att, gr]) => {
        setAttendance(att)
        setGrades(gr)
      })
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div className="reports-grid">
      <Alert message={error} />

      <div className="card table-wrap">
        <h2>Davomat hisoboti</h2>
        <table>
          <thead>
            <tr>
              <th>Ism</th>
              <th>Foiz</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((row) => (
              <tr key={row.student_id}>
                <td>{row.full_name}</td>
                <td>{row.attendance_percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card table-wrap">
        <h2>Baholar hisoboti</h2>
        <table>
          <thead>
            <tr>
              <th>Ism</th>
              <th>O'rtacha</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((row) => (
              <tr key={row.student_id}>
                <td>{row.full_name}</td>
                <td>{row.average_grade}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
