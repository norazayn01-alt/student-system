import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function StudentGrades() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getGrades().then(setData).catch((err) => setError(err.message))
  }, [])

  return (
    <div>
      <Alert message={error} />

      <div className="card">
        <div className="card-header-row">
          <h2>Mening baholarim</h2>
          <span className="badge badge-blue">O'rtacha: {data?.average_grade ?? 0}</span>
        </div>

        {!data?.grades?.length ? (
          <p className="muted">Baholar topilmadi</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sana</th>
                  <th>Fan</th>
                  <th>Baho</th>
                </tr>
              </thead>
              <tbody>
                {data.grades.map((g, i) => (
                  <tr key={i}>
                    <td>{g.date}</td>
                    <td>{g.subject}</td>
                    <td>{g.grade}</td>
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
