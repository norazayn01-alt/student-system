import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function TeacherStudents() {
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
  }, [])

  const totalCount = students.length
  const atRiskCount = students.filter(s => s.is_at_risk).length
  const safeCount = totalCount - atRiskCount

  return (
    <div className="students-page-container">
      <Alert message={error} />

      {/* ── Dark Blue Hero Banner ────────────────────────────────────── */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1>Application Submission List (ASL)</h1>
          <p className="hero-subtitle">Brooklyn High School of the Arts — JS8686</p>
          
          <div className="hero-filters">
            <span className="filter-tag">Brooklyn <span className="close-x">×</span></span>
            <span className="filter-tag">Grade 8 <span className="close-x">×</span></span>
            <span className="filter-tag">Has Application Choices <span className="close-x">×</span></span>
            <span className="filter-tag">No Zoned School <span className="close-x">×</span></span>
            <button type="button" className="btn-add-filter">+ Add Filter</button>
          </div>
        </div>
        
        {/* Donut representation on the right of the Hero header */}
        <div className="hero-chart-panel">
          <div className="donut-wrapper">
            <div 
              className="donut-circle" 
              style={{
                background: `conic-gradient(
                  #4caf50 0% ${totalCount ? (safeCount/totalCount)*100 : 100}%, 
                  #ff9800 ${totalCount ? (safeCount/totalCount)*100 : 100}% 100%
                )`
              }}
            >
              <div className="donut-center">
                <strong>{totalCount}</strong>
                <span>Talaba</span>
              </div>
            </div>
          </div>
          <div className="donut-legend">
            <div className="legend-item">
              <span className="dot green"></span> 
              {totalCount ? Math.round((safeCount/totalCount)*100) : 100}% Yaxshi
            </div>
            <div className="legend-item">
              <span className="dot orange"></span> 
              {totalCount ? Math.round((atRiskCount/totalCount)*100) : 0}% Xavfda
            </div>
          </div>
        </div>
      </div>

      {/* ── Action Toolbar & Legends ─────────────────────────────────── */}
      <div className="asl-toolbar">
        <div className="legend-labels">
          <span className="legend-badge inactive-student">Inactive Student</span>
          <span className="legend-badge no-choices">No Program Choices</span>
          <span className="legend-badge choices-entered">Program Choices Entered</span>
          <span className="legend-badge new-asl">New to ASL</span>
          <span className="legend-badge opted-out">Opted Out</span>
        </div>
        <button type="button" className="btn-export">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M19 12v7H5v-7H3v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2zm-6 .67l2.59-2.58L17 11.5l-5 5-5-5 1.41-1.41L11 12.67V3h2v9.67z"/>
          </svg>
          Export to Excel
        </button>
      </div>

      {/* ── Grid Table ──────────────────────────────────────────────── */}
      <div className="card table-wrap">
        <table className="asl-table">
          <thead>
            <tr>
              <th>Talaba ismi</th>
              <th>Talaba ID</th>
              <th>O'rtacha baho</th>
              <th>Davomat foizi</th>
              <th>Akademik holat</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              // Color rows based on status logic to match reference screenshots
              let rowClass = 'choices-entered-row';
              if (s.is_at_risk && s.average_grade < 60) {
                rowClass = 'no-choices-row';
              } else if (s.is_at_risk && s.attendance_percentage < 70) {
                rowClass = 'inactive-student-row';
              }

              return (
                <tr key={s.student_id} className={rowClass}>
                  <td className="student-name-cell">
                    <span className="status-marker"></span>
                    {s.full_name}
                  </td>
                  <td>{s.student_id}</td>
                  <td className="font-bold">{s.average_grade}</td>
                  <td>{s.attendance_percentage}%</td>
                  <td>
                    <span className={`badge ${s.is_at_risk ? 'badge-danger' : 'badge-success'}`}>
                      {s.is_at_risk ? 'Xavfda ⚠️' : 'Yaxshi ✓'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
