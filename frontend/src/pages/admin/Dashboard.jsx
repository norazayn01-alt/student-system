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
  
  // Active detail modal state (null, 'HDS', 'THS', 'YST', 'DKS', 'Messages')
  const [activeDetailModal, setActiveDetailModal] = useState(null)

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

  // Add filter tag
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

  // Filter students based on active filter tags
  const filteredStudents = students.filter(s => {
    // 1. Class Group Filter
    const activeClasses = activeFilters.filter(f => f.startsWith('Guruh: ')).map(f => f.substring('Guruh: '.length))
    if (activeClasses.length > 0) {
      if (!activeClasses.includes(s.class_group)) {
        return false
      }
    }
    
    // 2. Status Filter
    const activeStatuses = activeFilters.filter(f => f.startsWith('Holat: ')).map(f => f.substring('Holat: '.length))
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

  // Calculate average attendance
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

  // Modal helpers
  const getModalTitle = (type) => {
    switch (type) {
      case 'HDS': return "HDS — Yangi talabalar o'sish dinamikasi"
      case 'THS': return "THS — Akademik xavf ostidagi talabalar"
      case 'YST': return "YST — Yillik talabalar soni taqqoslovi"
      case 'DKS': return "DKS — Dars qoldirish va past davomat tahlili"
      case 'Messages': return "Tizim e'lonlari va xabarlar"
      default: return "Batafsil ma'lumot"
    }
  }

  const renderModalBody = (type) => {
    switch (type) {
      case 'HDS':
        return (
          <div>
            <p>Joriy filtrlar bo'yicha talabalarning haftalik ro'yxatdan o'tish dinamikasi:</p>
            <table className="asl-table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Hafta</th>
                  <th>Ro'yxatdan o'tganlar</th>
                  <th>Tafsilot</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-bold">1-hafta</td>
                  <td>12 ta talaba</td>
                  <td><span className="badge badge-success">Muvaffaqiyatli</span></td>
                </tr>
                <tr>
                  <td className="font-bold">2-hafta</td>
                  <td>23 ta talaba</td>
                  <td><span className="badge badge-success">Muvaffaqiyatli</span></td>
                </tr>
                <tr>
                  <td className="font-bold">3-hafta</td>
                  <td>{Math.round(totalStudents * 0.4)} ta talaba</td>
                  <td><span className="badge badge-blue">Faol qabul</span></td>
                </tr>
                <tr>
                  <td className="font-bold">4-hafta</td>
                  <td>{Math.round(totalStudents * 0.3)} ta talaba</td>
                  <td><span className="badge badge-blue">Faol qabul</span></td>
                </tr>
                <tr>
                  <td className="font-bold">5-hafta</td>
                  <td>{totalStudents - Math.round(totalStudents * 0.4) - Math.round(totalStudents * 0.3)} ta talaba</td>
                  <td><span className="badge badge-success">Yakunlandi</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        )
      case 'THS':
        const atRiskList = filteredStudents.filter(s => s.is_at_risk)
        return (
          <div>
            <p>Akademik xavf ostidagi talabalar (O'rtacha bahosi 60 balldan past yoki davomati 70% dan kam):</p>
            {atRiskList.length === 0 ? (
              <div className="muted" style={{ padding: '2rem', textAlign: 'center' }}>
                🎉 Hozircha akademik xavfdagi talabalar mavjud emas. Hamma yaxshi ko'rsatkichga ega!
              </div>
            ) : (
              <table className="asl-table" style={{ marginTop: '1rem' }}>
                <thead>
                  <tr>
                    <th>Talaba ismi</th>
                    <th>ID</th>
                    <th>O'rtacha Baho</th>
                    <th>Davomat</th>
                  </tr>
                </thead>
                <tbody>
                  {atRiskList.map(s => (
                    <tr key={s.student_id} className="inactive-student-row">
                      <td className="font-bold">{s.full_name}</td>
                      <td>{s.student_id}</td>
                      <td style={{ color: s.average_grade < 60 ? 'var(--danger)' : 'inherit', fontWeight: 'bold' }}>{s.average_grade}</td>
                      <td style={{ color: s.attendance_percentage < 70 ? 'var(--danger)' : 'inherit', fontWeight: 'bold' }}>{s.attendance_percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      case 'YST':
        return (
          <div>
            <p>O'tgan yillar bilan solishtirma talabalar qabul statistikasi:</p>
            <table className="asl-table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Yil</th>
                  <th>Jami talabalar</th>
                  <th>O'sish farqi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2023-yil</td>
                  <td>22 ta talaba</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td>2024-yil</td>
                  <td>32 ta talaba</td>
                  <td><span className="badge badge-success">+45.4%</span></td>
                </tr>
                <tr>
                  <td>2025-yil</td>
                  <td>38 ta talaba</td>
                  <td><span className="badge badge-success">+18.7%</span></td>
                </tr>
                <tr className="choices-entered-row">
                  <td className="font-bold">2026-yil (Joriy)</td>
                  <td className="font-bold">{totalStudents} ta talaba</td>
                  <td className="font-bold">
                    <span className={`badge ${totalStudents >= 38 ? 'badge-success' : 'badge-danger'}`}>
                      {totalStudents >= 38 ? '+' : ''}{Math.round(((totalStudents - 38) / 38) * 100)}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )
      case 'DKS':
        const lowAttendanceList = filteredStudents.filter(s => s.attendance_percentage < 80)
        return (
          <div>
            <p>Guruh bo'yicha past davomat ko'rsatkichiga ega bo'lgan talabalar (qatnashish 80% dan kam):</p>
            {lowAttendanceList.length === 0 ? (
              <div className="muted" style={{ padding: '2rem', textAlign: 'center' }}>
                🎉 Barcha talabalar faol qatnashishmoqda (80% dan yuqori)!
              </div>
            ) : (
              <table className="asl-table" style={{ marginTop: '1rem' }}>
                <thead>
                  <tr>
                    <th>Talaba ismi</th>
                    <th>ID</th>
                    <th>Sinf</th>
                    <th>Davomat</th>
                  </tr>
                </thead>
                <tbody>
                  {lowAttendanceList.sort((a,b) => a.attendance_percentage - b.attendance_percentage).map(s => (
                    <tr key={s.student_id} className="inactive-student-row">
                      <td className="font-bold">{s.full_name}</td>
                      <td>{s.student_id}</td>
                      <td>{s.class_group}</td>
                      <td className="font-bold" style={{ color: 'var(--danger)' }}>{s.attendance_percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      case 'Messages':
        return (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <p>Tizimdagi barcha e'lonlar va ma'muriy xabarlar ro'yxati:</p>
            <div style={{ display: 'grid', gap: '1rem', marginTop: '0.5rem' }}>
              <div className="card" style={{ borderLeft: '4px solid var(--danger)', padding: '1rem' }}>
                <strong className="muted">17-Dekabr, 2026</strong>
                <h4 style={{ margin: '0.25rem 0', color: 'var(--navy-dark)' }}>O'rta maktab arizalari</h4>
                <p style={{ fontSize: '0.85rem', margin: 0 }}>O'rta maktablarga qabul qilishning oxirgi muddati 20-yanvargacha etib belgilandi. Ariza topshirishdan oldin barcha talabalar ma'lumotlari tasdiqlanganligiga ishonch hosil qiling.</p>
              </div>
              <div className="card" style={{ borderLeft: '4px solid var(--primary)', padding: '1rem' }}>
                <strong className="muted">11-Dekabr, 2026</strong>
                <h4 style={{ margin: '0.25rem 0', color: 'var(--navy-dark)' }}>Ixtisoslashtirilgan maktablar</h4>
                <p style={{ fontSize: '0.85rem', margin: 0 }}>Prezident va ixtisoslashtirilgan maktablar imtihonlariga ro'yxatdan o'tish rasman ochiq. Yo'riqnomalarni Sozlamalar bo'limidan yuklab olishingiz mumkin.</p>
              </div>
              <div className="card" style={{ borderLeft: '4px solid var(--success)', padding: '1rem' }}>
                <strong className="muted">28-Noyabr, 2026</strong>
                <h4 style={{ margin: '0.25rem 0', color: 'var(--navy-dark)' }}>Boshlang'ich sinf qabuli</h4>
                <p style={{ fontSize: '0.85rem', margin: 0 }}>1-bosqich qabul natijalari e'lon qilindi. Ota-onalar kelasi juma kuniga qadar shaxsiy kabinet orqali joylashuvni tasdiqlashlari lozim.</p>
              </div>
              <div className="card" style={{ borderLeft: '4px solid var(--muted)', padding: '1rem' }}>
                <strong className="muted">14-Noyabr, 2026</strong>
                <h4 style={{ margin: '0.25rem 0', color: 'var(--navy-dark)' }}>Tizim profilaktikasi</h4>
                <p style={{ fontSize: '0.85rem', margin: 0 }}>Shanba kuni soat 2:00 dan 5:00 gacha tizim ma'lumotlar bazasida texnik ishlar olib boriladi. Hisobotlar yaratish vaqtincha imkonsiz bo'ladi.</p>
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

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
              <button type="button" className="go-btn" onClick={() => setActiveDetailModal('HDS')}>BATAFSIL</button>
            </div>
            <p className="panel-desc">Haftalik yangi talabalar o'sishi</p>
            
            {/* SVG Line Chart */}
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
              <a href="#results" onClick={(e) => { e.preventDefault(); setActiveDetailModal('HDS'); }}>Natijalar tayyorlandi</a>
            </div>
          </div>

          {/* Card 2: THS (Talabalar Holati) */}
          <div className="metric-panel asl-card">
            <div className="panel-header">
              <h2>THS</h2>
              <button type="button" className="go-btn" onClick={() => setActiveDetailModal('THS')}>BATAFSIL</button>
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
              <button type="button" className="go-btn" onClick={() => setActiveDetailModal('YST')}>BATAFSIL</button>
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
              <button type="button" className="go-btn" onClick={() => setActiveDetailModal('DKS')}>BATAFSIL</button>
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
            <button type="button" className="view-all-link" onClick={() => setActiveDetailModal('Messages')}>Barchasi</button>
          </div>

          <div className="messages-list">
            
            <article className="message-item urgent" onClick={() => setActiveDetailModal('Messages')} style={{ cursor: 'pointer' }}>
              <div className="message-meta">
                <span className="message-date">17-Dekabr, 2026</span>
                <span className="message-badge urgent-badge">Muhim</span>
              </div>
              <h3>O'rta maktab arizalari</h3>
              <p>O'rta maktablarga qabul qilishning oxirgi muddati 20-yanvargacha etib belgilandi. Ariza topshirishdan oldin barcha talabalar ma'lumotlari tasdiqlanganligiga ishonch hosil qiling.</p>
            </article>

            <article className="message-item" onClick={() => setActiveDetailModal('Messages')} style={{ cursor: 'pointer' }}>
              <div className="message-meta">
                <span className="message-date">11-Dekabr, 2026</span>
              </div>
              <h3>Ixtisoslashtirilgan maktablar</h3>
              <p>Prezident va ixtisoslashtirilgan maktablar imtihonlariga ro'yxatdan o'tish rasman ochiq. Yo'riqnomalarni Sozlamalar bo'limidan yuklab olishingiz mumkin.</p>
            </article>

            <article className="message-item" onClick={() => setActiveDetailModal('Messages')} style={{ cursor: 'pointer' }}>
              <div className="message-meta">
                <span className="message-date">28-Noyabr, 2026</span>
              </div>
              <h3>Boshlang'ich sinf qabuli</h3>
              <p>1-bosqich qabul natijalari e'lon qilindi. Ota-onalar kelasi juma kuniga qadar shaxsiy kabinet orqali joylashuvni tasdiqlashlari lozim.</p>
            </article>

            <article className="message-item" onClick={() => setActiveDetailModal('Messages')} style={{ cursor: 'pointer' }}>
              <div className="message-meta">
                <span className="message-date">14-Noyabr, 2026</span>
              </div>
              <h3>Tizim profilaktikasi</h3>
              <p>Shanba kuni soat 2:00 dan 5:00 gacha tizim ma'lumotlar bazasida texnik ishlar olib boriladi. Hisobotlar yaratish vaqtincha imkonsiz bo'ladi.</p>
            </article>

          </div>
        </aside>

      </div>

      {/* ── Dynamic Details Modal Overlay ────────────────────────────── */}
      {activeDetailModal && (
        <div className="modal-overlay" onClick={() => setActiveDetailModal(null)}>
          <div className="modal-card" style={{ maxWidth: '640px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{getModalTitle(activeDetailModal)}</h2>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => setActiveDetailModal(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body" style={{ maxHeight: '420px', overflowY: 'auto', paddingRight: '5px' }}>
              {renderModalBody(activeDetailModal)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function roundToTwo(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100
}
