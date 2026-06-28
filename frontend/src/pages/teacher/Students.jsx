import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function TeacherStudents() {
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')
  
  // Interactive filters state
  const [activeFilters, setActiveFilters] = useState([
    'Brooklyn',
    'Grade 8',
    'Has Application Choices',
    'No Zoned School'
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

  // Add a filter tag
  const addFilter = (filterToAdd) => {
    if (!activeFilters.includes(filterToAdd)) {
      setActiveFilters([...activeFilters, filterToAdd])
    }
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

  // Apply filters dynamically on the student list
  const filteredStudents = students.filter(s => {
    if (activeFilters.includes('Brooklyn')) {
      // Simulate Brooklyn location using last character of ID
      const lastChar = s.student_id.charAt(s.student_id.length - 1)
      if (lastChar && isNaN(parseInt(lastChar)) ? s.full_name.length % 2 === 0 : parseInt(lastChar) % 2 === 0) {
        return false
      }
    }
    if (activeFilters.includes('Grade 8')) {
      // Simulate Grade 8 using average grade criteria
      if (s.average_grade < 70) {
        return false
      }
    }
    if (activeFilters.includes('Has Application Choices')) {
      // Filter students who have at least one grade entry
      if (!s.grades || s.grades.length === 0) {
        return false
      }
    }
    if (activeFilters.includes('No Zoned School')) {
      // Filter based on attendance criteria
      if (s.attendance_percentage === 100) {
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
    const headers = ["Talaba ismi", "Talaba ID", "O'rtacha baho", "Davomat foizi", "Akademik holat"]
    const rows = filteredStudents.map(s => [
      `"${s.full_name.replace(/"/g, '""')}"`,
      `"${s.student_id}"`,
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

  const allFilterOptions = ['Brooklyn', 'Grade 8', 'Has Application Choices', 'No Zoned School']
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
          <h1>Application Submission List (ASL)</h1>
          <p className="hero-subtitle">Brooklyn High School of the Arts — JS8686</p>
          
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
              <th>O'rtacha baho</th>
              <th>Davomat foizi</th>
              <th>Akademik holat</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="5" className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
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
                    <td className="font-bold">{s.average_grade}</td>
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
