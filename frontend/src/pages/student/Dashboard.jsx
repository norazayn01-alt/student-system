import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'
import StatCard from '../../components/StatCard'

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getProfile().then(setProfile).catch((err) => setError(err.message))
  }, [])

  if (!profile && !error) return <div className="page-loading">Yuklanmoqda...</div>

  return (
    <div>
      <Alert message={error} />

      {profile?.is_at_risk && (
        <div className="alert alert-warning">
          Siz akademik xavf ostidasiz. O'qituvchi bilan maslahatlashing.
        </div>
      )}

      <div className="stats-grid">
        <StatCard label="O'rtacha baho" value={profile?.average_grade ?? 0} tone="blue" />
        <StatCard
          label="Davomat"
          value={`${profile?.attendance_percentage ?? 0}%`}
          tone="green"
        />
        <StatCard label="Baholar soni" value={profile?.grades?.length ?? 0} />
        <StatCard label="Davomat yozuvlari" value={profile?.attendance?.length ?? 0} />
      </div>
    </div>
  )
}
