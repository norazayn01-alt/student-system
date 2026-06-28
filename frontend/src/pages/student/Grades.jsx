import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function StudentGrades() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getGrades().then(setData).catch((err) => setError(err.message))
  }, [])

  const getGradeLabelAndClass = (score) => {
    if (score === null || score === undefined || isNaN(score)) return { label: '-', class: 'badge-blue' }
    const num = parseFloat(score)
    if (num >= 90) return { label: 'Distinction (5)', class: 'badge-success' }
    if (num >= 75) return { label: 'Merit (4)', class: 'badge-merit' }
    if (num >= 60) return { label: 'Pass (3)', class: 'badge-warning' }
    if (num >= 50) return { label: 'Pass (2)', class: 'badge-fail' }
    return { label: `Fail (${score})`, class: 'badge-danger' }
  }

  const averageGrade = data?.average_grade ?? 0
  const avgBadge = getGradeLabelAndClass(averageGrade)

  return (
    <div>
      <Alert message={error} />

      <div className="card">
        <div className="card-header-row">
          <h2>Mening baholarim</h2>
          <span className={`badge ${avgBadge.class}`}>
            O'rtacha: {avgBadge.label} ({averageGrade}%)
          </span>
        </div>

        {!data?.grades?.length ? (
          <p className="muted">Baholar topilmadi</p>
        ) : (
          <div className="table-wrap">
            <table className="asl-table">
              <thead>
                <tr>
                  <th>Sana</th>
                  <th>Fan</th>
                  <th style={{ width: '220px', textAlign: 'center' }}>Baho</th>
                </tr>
              </thead>
              <tbody>
                {data.grades.map((g, i) => {
                  const gradeBadge = getGradeLabelAndClass(g.grade)
                  return (
                    <tr key={i}>
                      <td>{g.date}</td>
                      <td className="font-bold">{g.subject}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${gradeBadge.class}`}>
                          {gradeBadge.label} ({g.grade}%)
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
