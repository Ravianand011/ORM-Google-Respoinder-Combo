import { NavLink, Outlet } from 'react-router-dom';
import { FiHome, FiGrid, FiBell, FiBarChart2, FiSettings, FiLogOut } from 'react-icons/fi';
import { useAuthStore } from '../store/auth';

export default function Layout() {
  const { user, logout } = useAuthStore();

  const navItems = [
    { to: '/', icon: FiHome, label: 'Dashboard' },
    { to: '/profiles', icon: FiGrid, label: 'Profiles' },
    { to: '/notifications', icon: FiBell, label: 'Notifications' },
    { to: '/analytics', icon: FiBarChart2, label: 'Analytics' },
    { to: '/settings', icon: FiSettings, label: 'Settings' }
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">ReplyIQ</div>
        
        <nav style={{ flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end={item.to === '/'}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--gray-200)', paddingTop: '1rem' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
            {user?.name}
          </div>
          <button className="btn btn-ghost" onClick={logout} style={{ width: '100%', justifyContent: 'flex-start' }}>
            <FiLogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}