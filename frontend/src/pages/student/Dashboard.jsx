import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message))
  }, [])

  if (!profile && !error) return <div className="page-loading">Yuklanmoqda...</div>

  const attendancePercent = profile?.attendance_percentage ?? 0
  const avgGrade = profile?.average_grade ?? 0
  const gradesCount = profile?.grades?.length ?? 0
  const attendanceCount = profile?.attendance?.length ?? 0

  const getGradeLabelAndClass = (score) => {
    if (score === null || score === undefined || isNaN(score)) return { label: '-', class: 'badge-blue' }
    const num = parseFloat(score)
    if (num >= 90) return { label: 'Distinction (5)', class: 'badge-success' }
    if (num >= 75) return { label: 'Merit (4)', class: 'badge-merit' }
    if (num >= 60) return { label: 'Pass (3)', class: 'badge-warning' }
    if (num >= 50) return { label: 'Pass (2)', class: 'badge-fail' }
    return { label: `Fail (${score})`, class: 'badge-danger' }
  }

  return (
    <div className="student-dashboard-container">
      <Alert message={error} />

      {/* ── Student Greeting & Hero Banner ─────────────────────────── */}
      <div className="dashboard-hero" style={{ marginBottom: '1.5rem' }}>
        <div className="hero-content">
          <h1>Xush kelibsiz, {profile?.full_name}!</h1>
          <p className="hero-subtitle">
            Talaba ID: {profile?.student_id} — Sinf/Guruh: {profile?.class_group || '9-A'}
          </p>
          
          <div className="hero-filters" style={{ marginTop: '0.85rem' }}>
            <span className={`badge ${profile?.is_at_risk ? 'badge-danger' : 'badge-success'}`} style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
              {profile?.is_at_risk ? '⚠️ Akademik Xavfda' : '✓ Yaxshi Holatda'}
            </span>
          </div>
        </div>

        {/* Donut representation on the right of the Hero header */}
        <div className="hero-chart-panel">
          <div className="donut-wrapper">
            <div 
              className="donut-circle" 
              style={{
                background: `conic-gradient(
                  #4caf50 0% ${attendancePercent}%, 
                  #ff5252 ${attendancePercent}% 100%
                )`
              }}
            >
              <div className="donut-center">
                <strong>{Math.round(attendancePercent)}%</strong>
                <span>Ishtirok</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Metric Stats Cards Grid ─────────────────────────────────── */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <span className="stat-label">O'rtacha baho</span>
          <strong className="stat-value text-blue">
            {avgGrade}%
            {avgGrade > 0 && (
              <span className={`badge ${getGradeLabelAndClass(avgGrade).class}`} style={{ marginLeft: '0.5rem', fontSize: '0.7rem', verticalAlign: 'middle' }}>
                {getGradeLabelAndClass(avgGrade).label}
              </span>
            )}
          </strong>
          <span className="stat-hint">O'zlashtirish ko'rsatkichi</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Davomat foizi</span>
          <strong className={`stat-value ${attendancePercent < 70 ? 'text-danger' : 'text-green'}`}>
            {attendancePercent}%
          </strong>
          <span className="stat-hint">Darslardagi qatnashish</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Baholar soni</span>
          <strong className="stat-value">{gradesCount} ta</strong>
          <span className="stat-hint">Fanlar bo'yicha baholar</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Davomat kunlari</span>
          <strong className="stat-value">{attendanceCount} ta</strong>
          <span className="stat-hint">Jami belgilangan darslar</span>
        </div>
      </div>

      {/* ── Split Detailed History Grid ─────────────────────────────── */}
      <div className="dashboard-split-grid">
        {/* Left Column: Recent Grades */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', color: 'var(--navy-dark)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--primary)">
              <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5.89 12.5L12 15.82l6.11-3.32L12 9.18 5.89 12.5z"/>
            </svg>
            So'nggi baholar
          </h3>
          <div className="table-wrap">
            <table className="asl-table">
              <thead>
                <tr>
                  <th>Fan nomi</th>
                  <th>Baho</th>
                  <th>Sana</th>
                </tr>
              </thead>
              <tbody>
                {!profile?.grades || profile.grades.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="muted" style={{ textAlign: 'center', padding: '1.5rem' }}>
                      Hozircha baholar yo'q
                    </td>
                  </tr>
                ) : (
                  profile.grades.slice(-5).reverse().map((g, idx) => (
                    <tr key={idx} className="choices-entered-row">
                      <td className="font-bold">{g.subject}</td>
                      <td>
                        <span className={`badge ${getGradeLabelAndClass(g.grade).class}`}>
                          {getGradeLabelAndClass(g.grade).label} ({g.grade}%)
                        </span>
                      </td>
                      <td className="muted">{g.date}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Recent Attendance logs */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', color: 'var(--navy-dark)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--success)">
              <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
            </svg>
            So'nggi davomat yozuvlari
          </h3>
          <div className="table-wrap">
            <table className="asl-table">
              <thead>
                <tr>
                  <th>Sana</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {!profile?.attendance || profile.attendance.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="muted" style={{ textAlign: 'center', padding: '1.5rem' }}>
                      Hozircha davomat yozuvlari yo'q
                    </td>
                  </tr>
                ) : (
                  profile.attendance.slice(-5).reverse().map((a, idx) => {
                    let badgeClass = 'badge-success'
                    let text = 'Keldi ✓'
                    if (a.status === 'kelmadi') {
                      badgeClass = 'badge-danger'
                      text = 'Kelmadi ✗'
                    } else if (a.status === 'sababli') {
                      badgeClass = 'badge-yellow'
                      text = 'Kechikdi ⚠'
                    }

                    return (
                      <tr key={idx} className="choices-entered-row">
                        <td className="font-bold">{a.date}</td>
                        <td>
                          <span className={`badge ${badgeClass}`}>{text}</span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
