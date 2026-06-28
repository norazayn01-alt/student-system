import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLE_LABELS = {
  admin: 'Administrator',
  teacher: "O'qituvchi",
  student: 'Talaba',
}

export default function Layout({ title, navItems }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [showHelpModal, setShowHelpModal] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-layout">
      {/* ── Top Header Bar ───────────────────────────────────────────── */}
      <header className="app-header">
        <div className="header-left">
          <button 
            type="button" 
            className="hamburger-btn" 
            aria-label="Menu"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="currentColor" d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
          </button>
          
          <div className="puzzle-logo">
            {/* Colorful custom puzzle logo matching reference screenshots */}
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

        {/* Enrollment process dropdown removed from header-center */}
        <div className="header-center" />

        <div className="header-right">
          {/* Contact triggers phone call dialer */}
          <a href="tel:+998712000000" className="icon-link" title="Qo'ng'iroq qilish: +998 71 200-00-00">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
            </svg>
            <span>+998 71 200-00-00</span>
          </a>
          
          {/* Help opens help modal overlay */}
          <button type="button" className="icon-link" onClick={() => setShowHelpModal(true)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/>
            </svg>
            <span>Yordam</span>
          </button>

          <div className="user-profile-menu">
            <div className="avatar-circle">{user.full_name?.charAt(0) || '?'}</div>
            <span className="profile-name">{user.full_name}</span>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </div>
        </div>
      </header>

      {/* ── Main Container (Sidebar + Content) ───────────────────────── */}
      <div className={`shell-body ${isSidebarOpen ? '' : 'sidebar-collapsed'}`}>
        <aside className="app-sidebar">
          <nav className="sidebar-links">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'sidebar-item active' : 'sidebar-item')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer-menu">
            <div className="user-status-card">
              <div>
                <strong className="status-title">{ROLE_LABELS[user.role]}</strong>
                <span className="status-subtitle">@{user.username}</span>
              </div>
            </div>
            <button type="button" className="logout-btn" onClick={handleLogout}>
              Chiqish
            </button>
          </div>
        </aside>

        <main className="app-content">
          <Outlet />
        </main>
      </div>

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
