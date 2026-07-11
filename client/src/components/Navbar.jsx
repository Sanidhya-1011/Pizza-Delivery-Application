import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to={user ? (isAdmin ? '/admin' : '/dashboard') : '/'} className="navbar-brand">
        <span>🍕</span> PizzaHub
      </Link>

      {user && !isAdmin && (
        <div className="navbar-links">
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>Menu</Link>
          <Link to="/build-pizza" className={`nav-link ${isActive('/build-pizza') ? 'active' : ''}`}>Build Pizza</Link>
          <Link to="/my-orders" className={`nav-link ${isActive('/my-orders') ? 'active' : ''}`}>My Orders</Link>
        </div>
      )}

      {user && isAdmin && (
        <div className="navbar-links">
          <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>Dashboard</Link>
          <Link to="/admin/orders" className={`nav-link ${isActive('/admin/orders') ? 'active' : ''}`}>Orders</Link>
          <Link to="/admin/inventory" className={`nav-link ${isActive('/admin/inventory') ? 'active' : ''}`}>Inventory</Link>
        </div>
      )}

      <div className="navbar-actions">
        {user && !isAdmin && (
          <Link to="/checkout" className="cart-btn">
            🛒 Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        )}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Hi, <strong style={{ color: 'var(--text-primary)' }}>{user.name.split(' ')[0]}</strong>
              {isAdmin && <span style={{ color: 'var(--primary)', marginLeft: 4 }}>👑</span>}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
