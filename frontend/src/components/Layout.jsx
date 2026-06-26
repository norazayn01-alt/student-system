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

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">TS</div>
          <div>
            <strong>Talabalar Tizimi</strong>
            <span>{ROLE_LABELS[user.role]}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{user.full_name?.charAt(0) || '?'}</div>
            <div>
              <strong>{user.full_name}</strong>
              <span>@{user.username}</span>
            </div>
          </div>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Chiqish
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <h1>{title}</h1>
        </header>
        <div className="page-body">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
