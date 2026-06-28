import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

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

  // Mock data matching the reference screenshots
  const newStudentsByWeek = [12, 35, 76, 42, 58] // Weekly data for PCL line chart
  const averageGrade = stats?.average_grade ?? 0
  const totalStudents = stats?.total_students ?? 0
  const averageAttendance = stats?.average_attendance ?? 0
  const atRiskCount = stats?.at_risk_count ?? 0

  return (
    <div className="dashboard-container">
      <Alert message={error} />

      {/* ── Dark Blue Hero Banner ────────────────────────────────────── */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1>Anor Maktabi Monitoring Paneli</h1>
          <p className="hero-subtitle">Toshkent shahridagi Anor xususiy maktabi — Boshqaruv Tizimi</p>
          
          <div className="hero-filters">
            <span className="filter-tag">Toshkent <span className="close-x">×</span></span>
            <span className="filter-tag">9-A guruh <span className="close-x">×</span></span>
            <span className="filter-tag">Faol <span className="close-x">×</span></span>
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
                  #4caf50 0% 58%, 
                  #ff9800 58% 83%, 
                  #0091ea 83% 100%
                )`
              }}
            >
              <div className="donut-center">
                <strong>{totalStudents}</strong>
                <span>Jami</span>
              </div>
            </div>
          </div>
          <div className="donut-legend">
            <div className="legend-item"><span className="dot green"></span> 58% Faol</div>
            <div className="legend-item"><span className="dot orange"></span> 25% Xavfda</div>
            <div className="legend-item"><span className="dot blue"></span> 17% Kirilmagan</div>
          </div>
        </div>
      </div>

      {/* ── Split Layout: Dashboard Cards + Messages Feed ────────────── */}
      <div className="dashboard-split-grid">
        
        {/* Left Side: 2x2 Metric Cards Grid */}
        <div className="metrics-cards-grid">
          
          {/* Card 1: PCL (Line Chart) */}
          <div className="metric-panel pcl-card">
            <div className="panel-header">
              <h2>PCL</h2>
              <button type="button" className="go-btn">Go</button>
            </div>
            <p className="panel-desc">New students by week (active status)</p>
            
            {/* SVG Line Chart */}
            <div className="svg-chart-container">
              <span className="chart-badge">76 students on wk 3</span>
              <svg viewBox="0 0 100 40" className="sparkline-svg">
                <path
                  d="M0,35 Q20,30 40,5 T60,38 T80,18 T100,28"
                  fill="none"
                  stroke="#1b88e5"
                  strokeWidth="2.5"
                />
                <circle cx="40" cy="5" r="3" fill="#1b88e5" />
                <circle cx="60" cy="38" r="2" fill="#1b88e5" />
                <circle cx="80" cy="18" r="2" fill="#1b88e5" />
              </svg>
              <div className="chart-x-labels">
                <span>Wk 1</span>
                <span>Wk 2</span>
                <span>Wk 3</span>
                <span>Wk 4</span>
                <span>Wk 5</span>
              </div>
            </div>
            
            <div className="panel-footer-links">
              <a href="#results">Match Results Available</a>
            </div>
          </div>

          {/* Card 2: ASL (Donut Chart) */}
          <div className="metric-panel asl-card">
            <div className="panel-header">
              <h2>ASL</h2>
              <button type="button" className="go-btn">Go</button>
            </div>
            
            <div className="donut-chart-section">
              <div className="donut-wrapper-sm">
                <div 
                  className="donut-circle-sm"
                  style={{
                    background: `conic-gradient(
                      #4caf50 0% 60%, 
                      #ff9800 60% 82%, 
                      #e0e0e0 82% 100%
                    )`
                  }}
                >
                  <div className="donut-center-sm">
                    <strong>{totalStudents * 8 + 4}</strong>
                    <span>Ariza</span>
                  </div>
                </div>
              </div>

              <div className="donut-legend-vertical">
                <div className="legend-row">
                  <span className="dot green"></span>
                  <div className="row-details">
                    <span>Eligible Applications</span>
                    <strong>60% (148)</strong>
                  </div>
                </div>
                <div className="legend-row">
                  <span className="dot orange"></span>
                  <div className="row-details">
                    <span>Ineligible Applications</span>
                    <strong>22% (56)</strong>
                  </div>
                </div>
                <div className="legend-row">
                  <span className="dot gray"></span>
                  <div className="row-details">
                    <span>No Applications</span>
                    <strong>18% (44)</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: SCL (Bar Chart) */}
          <div className="metric-panel scl-card">
            <div className="panel-header">
              <h2>SCL</h2>
              <button type="button" className="go-btn">Go</button>
            </div>
            <p className="panel-desc">Number of applicants by status</p>
            
            {/* CSS Bar Chart */}
            <div className="bar-chart-container">
              <div className="bar-item">
                <div className="bar-value">22</div>
                <div className="bar-pill" style={{ height: '40%' }}></div>
                <div className="bar-label">3 yrs ago</div>
              </div>
              <div className="bar-item">
                <div className="bar-value">32</div>
                <div className="bar-pill" style={{ height: '60%' }}></div>
                <div className="bar-label">2 yrs ago</div>
              </div>
              <div className="bar-item">
                <div className="bar-value">10</div>
                <div className="bar-pill" style={{ height: '20%' }}></div>
                <div className="bar-label">1 yr ago</div>
              </div>
              <div className="bar-item active">
                <div className="bar-value">{atRiskCount}</div>
                <div className="bar-pill active-pill" style={{ height: `${Math.max(15, (atRiskCount / (totalStudents || 1)) * 100)}%` }}></div>
                <div className="bar-label font-bold">This yr</div>
              </div>
            </div>

            <div className="split-progress-bar">
              <div className="progress-fill green-fill" style={{ width: `${100 - (atRiskCount / (totalStudents || 1)) * 100}%` }}>
                <span>{totalStudents - atRiskCount} yaxshi</span>
              </div>
              <div className="progress-fill red-fill" style={{ width: `${(atRiskCount / (totalStudents || 1)) * 100}%` }}>
                <span>{atRiskCount} xavfda</span>
              </div>
            </div>
          </div>

          {/* Card 4: SVL (Donut Chart) */}
          <div className="metric-panel svl-card">
            <div className="panel-header">
              <h2>SVL</h2>
              <button type="button" className="go-btn">Go</button>
            </div>
            
            <div className="donut-chart-section">
              <div className="donut-wrapper-sm">
                <div 
                  className="donut-circle-sm"
                  style={{
                    background: `conic-gradient(
                      #4caf50 0% ${averageAttendance}%, 
                      #ff5252 ${averageAttendance}% 100%
                    )`
                  }}
                >
                  <div className="donut-center-sm">
                    <strong>{averageAttendance}%</strong>
                    <span>Davomat</span>
                  </div>
                </div>
              </div>

              <div className="donut-legend-vertical">
                <div className="legend-row">
                  <span className="dot green"></span>
                  <div className="row-details">
                    <span>Verified Attendance</span>
                    <strong>{averageAttendance}%</strong>
                  </div>
                </div>
                <div className="legend-row">
                  <span className="dot red"></span>
                  <div className="row-details">
                    <span>Pending Absences</span>
                    <strong>{roundToTwo(100 - averageAttendance)}%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Messages Feed Panel */}
        <aside className="messages-feed-panel">
          <div className="messages-header">
            <h2>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
              </svg>
              Messages
            </h2>
            <button type="button" className="view-all-link">View All</button>
          </div>

          <div className="messages-list">
            
            <article className="message-item urgent">
              <div className="message-meta">
                <span className="message-date">Dec 17, 2026</span>
                <span className="message-badge urgent-badge">Urgent</span>
              </div>
              <h3>Middle School Applications</h3>
              <p>The deadline for Middle School enrollment has been set to January 20th. Make sure all student records are verified before submitting.</p>
            </article>

            <article className="message-item">
              <div className="message-meta">
                <span className="message-date">Dec 11, 2026</span>
              </div>
              <h3>Specialized High Schools</h3>
              <p>SHSAT registration is officially open. Counselor guides are now downloadable in the Settings panel.</p>
            </article>

            <article className="message-item">
              <div className="message-meta">
                <span className="message-date">Nov 28, 2026</span>
              </div>
              <h3>Kindergarten Enrollment</h3>
              <p>Round 1 placement results are published. Parents must confirm placement through their student account by next Friday.</p>
            </article>

            <article className="message-item">
              <div className="message-meta">
                <span className="message-date">Nov 14, 2026</span>
              </div>
              <h3>System Maintenance</h3>
              <p>The database will be offline for maintenance on Saturday from 2:00 AM to 5:00 AM EST. Reports generation will be unavailable.</p>
            </article>

          </div>
        </aside>

      </div>
    </div>
  )
}

function roundToTwo(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100
}
