import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

const STATUS_LABELS = { keldi: 'Keldi', kelmadi: 'Kelmadi', sababli: 'Sababli' }

export default function StudentAttendance() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getAttendance().then(setData).catch((err) => setError(err.message))
  }, [])

  return (
    <div>
      <Alert message={error} />

      <div className="card">
        <div className="card-header-row">
          <h2>Mening davomatim</h2>
          <span className="badge badge-green">{data?.attendance_percentage ?? 0}%</span>
        </div>

        {!data?.attendance?.length ? (
          <p className="muted">Davomat ma'lumotlari topilmadi</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sana</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {data.attendance.map((a, i) => (
                  <tr key={i}>
                    <td>{a.date}</td>
                    <td>{STATUS_LABELS[a.status] || a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
