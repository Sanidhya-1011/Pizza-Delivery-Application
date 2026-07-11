import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: '📊', exact: true },
  { path: '/admin/orders', label: 'Orders', icon: '📋' },
  { path: '/admin/inventory', label: 'Inventory', icon: '🏭' },
];

export default function AdminLayout({ children, title, subtitle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const isActive = (path, exact) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div style={{ display: 'flex' }}>

          {/* ── Sidebar ── */}
          <aside className="admin-sidebar">

            {/* Brand */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '0 12px', marginBottom: 28,
              borderBottom: '1px solid var(--border)', paddingBottom: 20,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem', flexShrink: 0,
              }}>👑</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Admin Panel</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                  {user?.name?.split(' ')[0] || 'Admin'}
                </div>
              </div>
            </div>

            {/* Nav Links */}
            <p className="admin-sidebar-title">Navigation</p>
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                id={`admin-nav-${item.label.toLowerCase()}`}
                className={`admin-nav-link ${isActive(item.path, item.exact) ? 'active' : ''}`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}

            <div style={{ borderTop: '1px solid var(--border)', margin: '16px 0' }} />

            <p className="admin-sidebar-title">Quick Links</p>
            <Link to="/dashboard" className="admin-nav-link">
              <span>🍕</span> View Menu
            </Link>

            {/* Spacer pushes logout to the bottom */}
            <div style={{ flex: 1 }} />

            {/* User badge + logout — at the natural bottom of flex column */}
            <div style={{ padding: '0 4px', marginTop: 24 }}>
              <div style={{
                background: 'rgba(255,107,53,0.06)',
                border: '1px solid rgba(255,107,53,0.15)',
                borderRadius: 'var(--radius-md)', padding: '12px 14px', marginBottom: 10,
                fontSize: '0.78rem', color: 'var(--text-muted)',
              }}>
                <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 2 }}>
                  Logged in as
                </div>
                <div style={{
                  color: 'var(--primary)', fontWeight: 700,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {user?.email}
                </div>
              </div>

              <button
                id="admin-logout-btn"
                onClick={handleLogout}
                style={{
                  width: '100%', textAlign: 'left',
                  background: 'rgba(248,113,113,0.08)',
                  border: '1px solid rgba(248,113,113,0.2)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px', cursor: 'pointer',
                  color: 'var(--error)', fontSize: '0.88rem',
                  fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'var(--transition)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.18)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(248,113,113,0.08)'}
              >
                🚪 Logout
              </button>
            </div>
          </aside>

          {/* ── Main Content ── */}
          <main className="admin-content">
            {(title || subtitle) && (
              <div style={{ marginBottom: 32 }}>
                {title && <h1 className="page-title">{title}</h1>}
                {subtitle && <p className="page-subtitle">{subtitle}</p>}
              </div>
            )}
            {children}
          </main>

        </div>
      </div>
    </>
  );
}
