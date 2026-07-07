import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'

const ROLE_LABELS = {
  admin: 'Administrator',
  teacher: "O'qituvchi",
  student: 'Talaba',
}

export default function Layout({ title, navItems }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showHelpModal, setShowHelpModal] = useState(false)

  // Navbar dropdown states
  const [meta, setMeta] = useState({ teachers: [], groups: [], subjects: [] })
  const [openDropdown, setOpenDropdown] = useState(null) // 'teachers' | 'groups' | 'subjects' | null

  const dropdownRef = useRef(null)

  useEffect(() => {
    api.getMetadata().then(setMeta).catch(() => {})
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name))
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-layout no-sidebar">
      {/* ── Top Header Bar ───────────────────────────────────────────── */}
      <header className="app-header">
        <div className="header-left">
          <div className="puzzle-logo">
            <svg viewBox="0 0 100 100" width="28" height="28">
              <path d="M45,20 C45,15 35,15 35,20 L35,35 L20,35 C15,35 15,45 20,45 L35,45 L35,65 C35,65 45,65 45,55 C45,45 55,45 55,55 C55,65 65,65 65,65 L65,45 L80,45 C85,45 85,35 80,35 L65,35 L65,20 C65,15 55,15 55,20 L55,35 L45,35 Z" fill="#4ba3e3"/>
              <circle cx="50" cy="50" r="12" fill="#ffb300"/>
              <rect x="25" y="60" width="20" height="20" rx="4" fill="#4caf50"/>
              <polygon points="70,60 85,75 70,90" fill="#f44336"/>
            </svg>
          </div>

          <div className="system-title">
            <strong>Anor</strong>
            <span>Maktab Boshqaruv Tizimi</span>
          </div>
        </div>

        {/* ── Center: Navigation Links + Dropdown Selectors ──────────── */}
        <div className="header-center" ref={dropdownRef}>
          {/* Page navigation links */}
          <nav className="header-nav-links">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'header-nav-item active' : 'header-nav-item')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Divider */}
          <div className="header-divider" />

          {/* Dropdown selectors */}
          <div className="header-dropdowns">
            {/* Teachers Dropdown */}
            <div className="navbar-dropdown-wrap">
              <button
                type="button"
                className={`navbar-dropdown-btn ${openDropdown === 'teachers' ? 'open' : ''}`}
                onClick={() => toggleDropdown('teachers')}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
                O'qituvchilar
                <svg className="chevron" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M7 10l5 5 5-5z"/>
                </svg>
              </button>
              {openDropdown === 'teachers' && (
                <div className="navbar-dropdown-menu">
                  <div className="navbar-dropdown-header">O'qituvchilar ro'yxati</div>
                  {meta.teachers.length === 0 ? (
                    <div className="navbar-dropdown-empty">Ma'lumot topilmadi</div>
                  ) : (
                    meta.teachers.map((t) => (
                      <div key={t.username} className="navbar-dropdown-item">
                        <div className="dropdown-item-avatar">{t.full_name?.charAt(0) || '?'}</div>
                        <div className="dropdown-item-info">
                          <span className="dropdown-item-name">{t.full_name}</span>
                          <span className="dropdown-item-sub">{t.subject || 'Fan belgilanmagan'}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Groups Dropdown */}
            <div className="navbar-dropdown-wrap">
              <button
                type="button"
                className={`navbar-dropdown-btn ${openDropdown === 'groups' ? 'open' : ''}`}
                onClick={() => toggleDropdown('groups')}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                </svg>
                Guruhlar
                <svg className="chevron" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M7 10l5 5 5-5z"/>
                </svg>
              </button>
              {openDropdown === 'groups' && (
                <div className="navbar-dropdown-menu">
                  <div className="navbar-dropdown-header">Sinf guruhlari</div>
                  {meta.groups.length === 0 ? (
                    <div className="navbar-dropdown-empty">Ma'lumot topilmadi</div>
                  ) : (
                    meta.groups.map((g) => (
                      <div key={g} className="navbar-dropdown-item">
                        <div className="dropdown-item-badge">{g}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Subjects Dropdown */}
            <div className="navbar-dropdown-wrap">
              <button
                type="button"
                className={`navbar-dropdown-btn ${openDropdown === 'subjects' ? 'open' : ''}`}
                onClick={() => toggleDropdown('subjects')}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/>
                </svg>
                Fanlar
                <svg className="chevron" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M7 10l5 5 5-5z"/>
                </svg>
              </button>
              {openDropdown === 'subjects' && (
                <div className="navbar-dropdown-menu">
                  <div className="navbar-dropdown-header">O'quv fanlari</div>
                  {meta.subjects.length === 0 ? (
                    <div className="navbar-dropdown-empty">Ma'lumot topilmadi</div>
                  ) : (
                    meta.subjects.map((s) => (
                      <div key={s} className="navbar-dropdown-item">
                        <div className="dropdown-item-badge subject">{s}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="header-right">
          <a href="tel:+998712000000" className="icon-link" title="Qo'ng'iroq qilish: +998 71 200-00-00">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
            </svg>
            <span>+998 71 200-00-00</span>
          </a>
          
          <button type="button" className="icon-link" onClick={() => setShowHelpModal(true)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/>
            </svg>
            <span>Yordam</span>
          </button>

          {/* User profile + Logout */}
          <div className="user-profile-menu">
            <div className="avatar-circle">{user.full_name?.charAt(0) || '?'}</div>
            <span className="profile-name">{user.full_name}</span>
          </div>

          <button type="button" className="header-logout-btn" onClick={handleLogout} title="Tizimdan chiqish">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
            </svg>
          </button>
        </div>
      </header>

      {/* ── Main Content (Full Width, No Sidebar) ──────────────────── */}
      <main className="app-content full-width">
        <Outlet />
      </main>

      {/* ── Help / Support Interactive Modal Overlay ─────────────────── */}
      {showHelpModal && (
        <div className="modal-overlay" onClick={() => setShowHelpModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Tizim bo'yicha yordam ko'rsatish</h2>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={() => setShowHelpModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>
                <strong>Anor Maktab Boshqaruv Tizimi v1.0.0</strong> — O'zbekistondagi maktablar uchun mo'ljallangan talabalar faoliyatini boshqarish va monitoring qilish tizimi.
              </p>
              <p>Tizimdan foydalanishda muammolar yoki savollar yuzaga kelsa, quyidagi aloqa kanallari orqali ma'murlarga murojaat qilishingiz mumkin:</p>
              <ul>
                <li><strong>Ishonch telefoni:</strong> +998 (71) 200-00-00</li>
                <li><strong>Elektron pochta:</strong> support@anor-system.uz</li>
                <li><strong>Texnik ko'mak soati:</strong> Dush-Shan, 9:00 - 18:00</li>
              </ul>
              <p style={{ marginTop: '1rem', borderTop: '1px dashed #e2e8f0', paddingTop: '0.75rem', fontSize: '0.82rem' }}>
                <a href="#download-manual" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'underline' }} onClick={(e) => { e.preventDefault(); alert("Foydalanuvchi qo'llanmasi PDF fayli yuklanmoqda..."); }}>
                  Foydalanuvchi yo'riqnomasini yuklab olish (.PDF)
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
