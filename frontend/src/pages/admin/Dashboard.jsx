import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'
import StatCard from '../../components/StatCard'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getStatistics()
      .then(setStats)
      .catch((err) => setError(err.message))
  }, [])

  if (!stats && !error) return <div className="page-loading">Statistika yuklanmoqda...</div>

  return (
    <div>
      <Alert message={error} />

      <div className="stats-grid">
        <StatCard label="Jami talabalar" value={stats?.total_students ?? 0} />
        <StatCard label="O'rtacha baho" value={stats?.average_grade ?? 0} tone="blue" />
        <StatCard
          label="O'rtacha davomat"
          value={`${stats?.average_attendance ?? 0}%`}
          tone="green"
        />
        <StatCard
          label="Xavfdagi talabalar"
          value={stats?.at_risk_count ?? 0}
          tone={stats?.at_risk_count > 0 ? 'red' : 'default'}
        />
      </div>

      <div className="card">
        <h2>Tezkor amallar</h2>
        <p className="muted">
          Chap menyu orqali foydalanuvchilarni boshqaring, loglarni ko'ring yoki hisobot yarating.
        </p>
      </div>
    </div>
  )
}
