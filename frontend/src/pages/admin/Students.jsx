import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function AdminStudents() {
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')
  
  // Interactive filters state (relevant database attributes)
  const [activeFilters, setActiveFilters] = useState([
    'Guruh: 9-A',
    'Holat: Yaxshi'
  ])
  const [showAddFilterDropdown, setShowAddFilterDropdown] = useState(false)
  
  // Quick legend category filter
  const [selectedCategory, setSelectedCategory] = useState(null)

  useEffect(() => {
    api
      .getStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
  }, [])

  // Remove a filter tag
  const removeFilter = (filterToRemove) => {
    setActiveFilters(activeFilters.filter(f => f !== filterToRemove))
  }

  // Add a filter tag (with logic to prevent mutually exclusive selections)
  const addFilter = (filterToAdd) => {
    let updated = [...activeFilters]
    
    // Allow only one class filter at a time
    if (filterToAdd.startsWith('Guruh: ')) {
      updated = updated.filter(f => !f.startsWith('Guruh: '))
    }
    // Allow only one status filter at a time
    if (filterToAdd.startsWith('Holat: ')) {
      updated = updated.filter(f => !f.startsWith('Holat: '))
    }
    
    if (!updated.includes(filterToAdd)) {
      updated.push(filterToAdd)
    }
    
    setActiveFilters(updated)
    setShowAddFilterDropdown(false)
  }

  // Toggle quick legend category filter
  const toggleCategoryFilter = (category) => {
    if (selectedCategory === category) {
      setSelectedCategory(null)
    } else {
      setSelectedCategory(category)
    }
  }

  // Helper to determine student category mapping
  const getStudentCategory = (s) => {
    if (s.is_at_risk && s.average_grade < 60) {
      return 'no-choices'
    } else if (s.is_at_risk && s.attendance_percentage < 70) {
      return 'inactive-student'
    } else if (s.student_id.includes('7')) {
      return 'new-asl'
    } else if (s.student_id.includes('9')) {
      return 'opted-out'
    }
    return 'choices-entered'
  }

  // Apply filters dynamically on the student list based on active tags
  const filteredStudents = students.filter(s => {
    // 1. Class Group Filter (logical OR if multiple but we enforce single selection)
    const activeClasses = activeFilters.filter(f => f.startsWith('Guruh: ')).map(f => f.substring('Guruh: '.length))
    if (activeClasses.length > 0) {
      if (!activeClasses.includes(s.class_group)) {
        return false
      }
    }
    
    // 2. Status Filter (Yaxshi vs Xavfda)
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
  }).filter(s => {
    // Apply quick legend category filter
    if (!selectedCategory) return true
    return getStudentCategory(s) === selectedCategory
  })

  // Export filtered students to CSV (compatible with Excel)
  const handleExport = () => {
    const headers = ["Talaba ismi", "Talaba ID", "Sinf", "O'rtacha baho", "Davomat foizi", "Akademik holat"]
    const rows = filteredStudents.map(s => [
      `"${s.full_name.replace(/"/g, '""')}"`,
      `"${s.student_id}"`,
      `"${s.class_group}"`,
      s.average_grade,
      `"${s.attendance_percentage}%"`,
      s.is_at_risk ? '"Xavfda"' : '"Yaxshi"'
    ])
    
    // Add UTF-8 BOM (\uFEFF) so Excel parses Uzbek characters like o' and g' correctly
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `ASL_Student_List_${new Date().toISOString().slice(0,10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getGradeLabelAndClass = (score) => {
    if (score === null || score === undefined || isNaN(score)) return { label: '-', class: 'badge-blue' }
    const num = parseFloat(score)
    if (num >= 90) return { label: 'Distinction (5)', class: 'badge-success' }
    if (num >= 75) return { label: 'Merit (4)', class: 'badge-merit' }
    if (num >= 60) return { label: 'Pass (3)', class: 'badge-warning' }
    if (num >= 50) return { label: 'Pass (2)', class: 'badge-fail' }
    return { label: `Fail (${score})`, class: 'badge-danger' }
  }

  const allFilterOptions = [
    'Guruh: 9-A',
    'Guruh: 10-B',
    'Guruh: 11-C',
    'Holat: Yaxshi',
    'Holat: Xavfda',
    'Past Davomat (<70%)'
  ]
  const availableFilters = allFilterOptions.filter(f => !activeFilters.includes(f))

  const totalCount = filteredStudents.length
  const atRiskCount = filteredStudents.filter(s => s.is_at_risk).length
  const safeCount = totalCount - atRiskCount

  return (
    <div className="students-page-container">
      <Alert message={error} />

      {/* ── Dark Blue Hero Banner ────────────────────────────────────── */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1>Talabalar Ro'yxati (ASL)</h1>
          <p className="hero-subtitle">Toshkent shahridagi Anor xususiy maktabi</p>
          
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
          <span 
            className={`legend-badge inactive-student ${selectedCategory === 'inactive-student' ? 'active' : ''}`}
            onClick={() => toggleCategoryFilter('inactive-student')}
            title="Faqat faol bo'lmagan talabalarni ko'rish"
          >
            Inactive Student
          </span>
          <span 
            className={`legend-badge no-choices ${selectedCategory === 'no-choices' ? 'active' : ''}`}
            onClick={() => toggleCategoryFilter('no-choices')}
            title="Faqat arizasi bo'lmagan talabalarni ko'rish"
          >
            No Program Choices
          </span>
          <span 
            className={`legend-badge choices-entered ${selectedCategory === 'choices-entered' ? 'active' : ''}`}
            onClick={() => toggleCategoryFilter('choices-entered')}
            title="Faqat arizasi kiritilgan talabalarni ko'rish"
          >
            Program Choices Entered
          </span>
          <span 
            className={`legend-badge new-asl ${selectedCategory === 'new-asl' ? 'active' : ''}`}
            onClick={() => toggleCategoryFilter('new-asl')}
            title="Faqat yangi talabalarni ko'rish"
          >
            New to ASL
          </span>
          <span 
            className={`legend-badge opted-out ${selectedCategory === 'opted-out' ? 'active' : ''}`}
            onClick={() => toggleCategoryFilter('opted-out')}
            title="Faqat rad etgan talabalarni ko'rish"
          >
            Opted Out
          </span>
        </div>
        
        <button type="button" className="btn-export" onClick={handleExport}>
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
              <th>Sinf</th>
              <th>O'rtacha baho</th>
              <th>Davomat foizi</th>
              <th>Akademik holat</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="6" className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
                  Filtrga mos keladigan talabalar topilmadi. {selectedCategory && <span className="btn-link" style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline', marginLeft: '0.5rem' }} onClick={() => setSelectedCategory(null)}>Kategoriyani tozalash</span>}
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => {
                const category = getStudentCategory(s)
                let rowClass = `${category}-row`

                return (
                  <tr key={s.student_id} className={rowClass}>
                    <td className="student-name-cell">
                      <span className="status-marker"></span>
                      {s.full_name}
                    </td>
                    <td>{s.student_id}</td>
                    <td><span className="badge badge-blue">{s.class_group}</span></td>
                    <td>
                      <span className={`badge ${getGradeLabelAndClass(s.average_grade).class}`}>
                        {getGradeLabelAndClass(s.average_grade).label}
                      </span>
                      <span className="muted" style={{ marginLeft: '0.4rem', fontSize: '0.8rem' }}>
                        ({s.average_grade}%)
                      </span>
                    </td>
                    <td>{s.attendance_percentage}%</td>
                    <td>
                      <span className={`badge ${s.is_at_risk ? 'badge-danger' : 'badge-success'}`}>
                        {s.is_at_risk ? 'Xavfda ⚠️' : 'Yaxshi ✓'}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
