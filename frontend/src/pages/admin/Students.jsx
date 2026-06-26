import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function AdminStudents() {
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div>
      <Alert message={error} />

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Ism</th>
              <th>O'rtacha baho</th>
              <th>Davomat</th>
              <th>Holat</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.student_id}>
                <td>{s.student_id}</td>
                <td>{s.full_name}</td>
                <td>{s.average_grade}</td>
                <td>{s.attendance_percentage}%</td>
                <td>
                  <span className={`badge ${s.is_at_risk ? 'badge-danger' : 'badge-success'}`}>
                    {s.is_at_risk ? 'Xavfda' : 'Yaxshi'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
