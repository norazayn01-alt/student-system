import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function AdminDashboard() {
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')
  
  // Interactive filters state
  const [activeFilters, setActiveFilters] = useState([
    'Guruh: 9-A',
    'Holat: Yaxshi'
  ])
  const [showAddFilterDropdown, setShowAddFilterDropdown] = useState(false)

  useEffect(() => {
    api
      .getStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
  }, [])

  if (students.length === 0 && !error) return <div className="page-loading">Statistika yuklanmoqda...</div>

  // Remove filter tag
  const removeFilter = (filterToRemove) => {
    setActiveFilters(activeFilters.filter(f => f !== filterToRemove))
  }

  // Add filter tag (prevent mutually exclusive entries)
  const addFilter = (filterToAdd) => {
    let updated = [...activeFilters]
    
    if (filterToAdd.startsWith('Guruh: ')) {
      updated = updated.filter(f => !f.startsWith('Guruh: '))
    }
    if (filterToAdd.startsWith('Holat: ')) {
      updated = updated.filter(f => !f.startsWith('Holat: '))
    }
    
    if (!updated.includes(filterToAdd)) {
      updated.push(filterToAdd)
    }
    
    setActiveFilters(updated)
    setShowAddFilterDropdown(false)
  }

  // Filter students array based on active filters in the Hero banner
  const filteredStudents = students.filter(s => {
    // 1. Class Group Filter
    const activeClasses = activeFilters.filter(f => f.startsWith('Guruh: ')).map(f => f.substring(8))
    if (activeClasses.length > 0) {
      if (!activeClasses.includes(s.class_group)) {
        return false
      }
    }
    
    // 2. Status Filter
    const activeStatuses = activeFilters.filter(f => f.startsWith('Holat: ')).map(f => f.substring(7))
    if (activeStatuses.length > 0) {
      const isAtRisk = s.is_at_risk
      const match = activeStatuses.some(st => {
        if (st === 'Yaxshi' && !isAtRisk) return true
        if (st === 'Xavfda' && isAtRisk) return true
        return false
      })
      if (!match) {
        return false
      }
    }
    
    // 3. Low Attendance Filter
    if (activeFilters.includes('Past Davomat (<70%)')) {
      if (s.attendance_percentage >= 70) {
        return false
      }
    }
    
    return true
  })

  // Dynamic calculations based on the filtered student list
  const totalStudents = filteredStudents.length
  const atRiskCount = filteredStudents.filter(s => s.is_at_risk).length
  const safeCount = totalStudents - atRiskCount
  
  const atRiskPercent = totalStudents ? Math.round((atRiskCount / totalStudents) * 100) : 0
  const safePercent = 100 - atRiskPercent

  // Calculate average attendance for the filtered students list
  const totalAttendanceSum = filteredStudents.reduce((sum, s) => sum + s.attendance_percentage, 0)
  const averageAttendance = totalStudents ? roundToTwo(totalAttendanceSum / totalStudents) : 0

  const allFilterOptions = [
    'Guruh: 9-A',
    'Guruh: 10-B',
    'Guruh: 11-C',
    'Holat: Yaxshi',
    'Holat: Xavfda',
    'Past Davomat (<70%)'
  ]
  const availableFilters = allFilterOptions.filter(f => !activeFilters.includes(f))

  return (
    <div className="dashboard-container">
      <Alert message={error} />

      {/* ── Dark Blue Hero Banner ────────────────────────────────────── */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1>Anor Maktabi Monitoring Paneli</h1>
          <p className="hero-subtitle">Toshkent shahridagi Anor xususiy maktabi — Boshqaruv Tizimi</p>
          
          <div className="hero-filters" style={{ position: 'relative' }}>
            {activeFilters.map(f => (
              <span key={f} className="filter-tag">
                {f} <span className="close-x" onClick={() => removeFilter(f)}>×</span>
              </span>
            ))}
            
            <button 
              type="button" 
              className="btn-add-filter"
              onClick={() => setShowAddFilterDropdown(!showAddFilterDropdown)}
            >
              + Add Filter
            </button>

            {showAddFilterDropdown && (
              <div className="filter-dropdown-menu">
                {availableFilters.length === 0 ? (
                  <div className="dropdown-item muted">No filters left</div>
                ) : (
                  availableFilters.map(f => (
                    <div key={f} className="dropdown-item" onClick={() => addFilter(f)}>
                      {f}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Donut representation on the right of the Hero header */}
        <div className="hero-chart-panel">
          <div className="donut-wrapper">
            <div 
              className="donut-circle" 
              style={{
                background: `conic-gradient(
                  #4caf50 0% ${safePercent}%, 
                  #ff9800 ${safePercent}% 100%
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
            <div className="legend-item"><span className="dot green"></span> {safePercent}% Faol</div>
            <div className="legend-item"><span className="dot orange"></span> {atRiskPercent}% Xavfda</div>
          </div>
        </div>
      </div>

      {/* ── Split Layout: Dashboard Cards + Messages Feed ────────────── */}
      <div className="dashboard-split-grid">
        
        {/* Left Side: 2x2 Metric Cards Grid */}
        <div className="metrics-cards-grid">
          
          {/* Card 1: HDS (Haftalik o'sish) */}
          <div className="metric-panel pcl-card">
            <div className="panel-header">
              <h2>HDS</h2>
              <button type="button" className="go-btn">Batafsil</button>
            </div>
            <p className="panel-desc">Haftalik yangi talabalar o'sishi</p>
            
            {/* SVG Line Chart (Smooth Sine Curve) */}
            <div className="svg-chart-container">
              <span className="chart-badge">3-haftada 76 ta talaba</span>
              <svg viewBox="0 0 100 40" className="sparkline-svg">
                <path
                  d="M 5,30 C 25,25 35,5 50,5 C 65,5 72,35 84,35 C 92,35 94,18 97,20"
                  fill="none"
                  stroke="#1b88e5"
                  strokeWidth="2.5"
                />
                <circle cx="50" cy="5" r="3" fill="#1b88e5" />
                <circle cx="84" cy="35" r="2" fill="#1b88e5" />
                <circle cx="97" cy="20" r="2" fill="#1b88e5" />
              </svg>
              <div className="chart-x-labels">
                <span>1-hafta</span>
                <span>2-hafta</span>
                <span>3-hafta</span>
                <span>4-hafta</span>
                <span>5-hafta</span>
              </div>
            </div>
            
            <div className="panel-footer-links">
              <a href="#results">Natijalar tayyorlandi</a>
            </div>
          </div>

          {/* Card 2: THS (Talabalar Holati) */}
          <div className="metric-panel asl-card">
            <div className="panel-header">
              <h2>THS</h2>
              <button type="button" className="go-btn">Batafsil</button>
            </div>
            <p className="panel-desc">Talabalar akademik holati</p>
            
            <div className="donut-chart-section">
              <div className="donut-wrapper-sm">
                <div 
                  className="donut-circle-sm"
                  style={{
                    background: `conic-gradient(
                      #4caf50 0% ${safePercent}%, 
                      #ff9800 ${safePercent}% 100%
                    )`
                  }}
                >
                  <div className="donut-center-sm">
                    <strong>{totalStudents}</strong>
                    <span>Talaba</span>
                  </div>
                </div>
              </div>

              <div className="donut-legend-vertical">
                <div className="legend-row">
                  <span className="dot green"></span>
                  <div className="row-details">
                    <span>Yaxshi ko'rsatkich</span>
                    <strong>{safePercent}% ({safeCount})</strong>
                  </div>
                </div>
                <div className="legend-row">
                  <span className="dot orange"></span>
                  <div className="row-details">
                    <span>Akademik xavfda</span>
                    <strong>{atRiskPercent}% ({atRiskCount})</strong>
                  </div>
                </div>
                <div className="legend-row">
                  <span className="dot gray"></span>
                  <div className="row-details">
                    <span>Baholanmagan</span>
                    <strong>0% (0)</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: YST (Yillik solishtirish) */}
          <div className="metric-panel scl-card">
            <div className="panel-header">
              <h2>YST</h2>
              <button type="button" className="go-btn">Batafsil</button>
            </div>
            <p className="panel-desc">Yillar bo'yicha jami talabalar</p>
            
            {/* CSS Bar Chart */}
            <div className="bar-chart-container">
              <div className="bar-item">
                <div className="bar-value">22</div>
                <div className="bar-pill" style={{ height: '40%' }}></div>
                <div className="bar-label">3 yil oldin</div>
              </div>
              <div className="bar-item">
                <div className="bar-value">32</div>
                <div className="bar-pill" style={{ height: '60%' }}></div>
                <div className="bar-label">2 yil oldin</div>
              </div>
              <div className="bar-item">
                <div className="bar-value">38</div>
                <div className="bar-pill" style={{ height: '75%' }}></div>
                <div className="bar-label">1 yil oldin</div>
              </div>
              <div className="bar-item active">
                <div className="bar-value">{totalStudents}</div>
                <div className="bar-pill active-pill" style={{ height: `${Math.min(100, Math.max(15, (totalStudents / 50) * 100))}%` }}></div>
                <div className="bar-label font-bold">Joriy yil</div>
              </div>
            </div>

            <div className="split-progress-bar">
              <div className="progress-fill green-fill" style={{ width: `${safePercent}%` }}>
                <span>{safeCount} yaxshi</span>
              </div>
              <div className="progress-fill red-fill" style={{ width: `${atRiskPercent}%` }}>
                <span>{atRiskCount} xavfda</span>
              </div>
            </div>
          </div>

          {/* Card 4: DKS (Davomat Ko'rsatkichi) */}
          <div className="metric-panel svl-card">
            <div className="panel-header">
              <h2>DKS</h2>
              <button type="button" className="go-btn">Batafsil</button>
            </div>
            <p className="panel-desc">O'rtacha dars ishtiroki</p>
            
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
                    <span>Faol ishtirok</span>
                    <strong>{averageAttendance}%</strong>
                  </div>
                </div>
                <div className="legend-row">
                  <span className="dot red"></span>
                  <div className="row-details">
                    <span>Dars qoldirish</span>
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
              E'lonlar va Xabarlar
            </h2>
            <button type="button" className="view-all-link">Barchasi</button>
          </div>

          <div className="messages-list">
            
            <article className="message-item urgent">
              <div className="message-meta">
                <span className="message-date">17-Dekabr, 2026</span>
                <span className="message-badge urgent-badge">Muhim</span>
              </div>
              <h3>O'rta maktab arizalari</h3>
              <p>O'rta maktablarga qabul qilishning oxirgi muddati 20-yanvargacha etib belgilandi. Ariza topshirishdan oldin barcha talabalar ma'lumotlari tasdiqlanganligiga ishonch hosil qiling.</p>
            </article>

            <article className="message-item">
              <div className="message-meta">
                <span className="message-date">11-Dekabr, 2026</span>
              </div>
              <h3>Ixtisoslashtirilgan maktablar</h3>
              <p>Prezident va ixtisoslashtirilgan maktablar imtihonlariga ro'yxatdan o'tish rasman ochiq. Yo'riqnomalarni Sozlamalar bo'limidan yuklab olishingiz mumkin.</p>
            </article>

            <article className="message-item">
              <div className="message-meta">
                <span className="message-date">28-Noyabr, 2026</span>
              </div>
              <h3>Boshlang'ich sinf qabuli</h3>
              <p>1-bosqich qabul natijalari e'lon qilindi. Ota-onalar kelasi juma kuniga qadar shaxsiy kabinet orqali joylashuvni tasdiqlashlari lozim.</p>
            </article>

            <article className="message-item">
              <div className="message-meta">
                <span className="message-date">14-Noyabr, 2026</span>
              </div>
              <h3>Tizim profilaktikasi</h3>
              <p>Shanba kuni soat 2:00 dan 5:00 gacha tizim ma'lumotlar bazasida texnik ishlar olib boriladi. Hisobotlar yaratish vaqtincha imkonsiz bo'ladi.</p>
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
