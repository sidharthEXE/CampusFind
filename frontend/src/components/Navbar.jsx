import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  Shield,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    const wasAdmin = isAdmin;
    logout();
    setMobileOpen(false);
    showToast('Signed out.');
    navigate(wasAdmin ? '/admin/login' : '/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link
          to={isAdmin ? '/admin' : '/'}
          className="brand-logo"
          onClick={() => setMobileOpen(false)}
        >
          <div className="brand-mark">
            <Compass size={18} />
          </div>
          <div>
            CampusFind
            <span className="brand-subtitle">
              {isAdmin ? 'Admin Portal' : 'Campus Lost & Found'}
            </span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Admin Portal
            </NavLink>
          ) : (
            <>
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Home
              </NavLink>
              <NavLink
                to="/browse"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Browse Items
              </NavLink>
              <NavLink
                to="/report"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Report Item
              </NavLink>
              {isAuthenticated && (
                <>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/my-claims"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    My Claims
                  </NavLink>
                </>
              )}
            </>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="btn btn-ghost btn-sm"
                title={user?.email}
              >
                {isAdmin ? <Shield size={15} /> : <LayoutDashboard size={15} />}
                <span>{isAdmin ? 'Admin' : user?.name?.split(' ')[0]}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={14} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {isAdmin ? (
            <>
              <Link to="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>
                Admin Portal
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
                style={{ marginTop: '0.4rem' }}
              >
                <LogOut size={14} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/" className="nav-link" onClick={() => setMobileOpen(false)}>
                Home
              </Link>
              <Link to="/browse" className="nav-link" onClick={() => setMobileOpen(false)}>
                Browse Items
              </Link>
              <Link to="/report" className="nav-link" onClick={() => setMobileOpen(false)}>
                Report Item
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="nav-link" onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </Link>
                  <Link to="/my-claims" className="nav-link" onClick={() => setMobileOpen(false)}>
                    My Claims
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: '0.4rem' }}
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                  <Link
                    to="/login"
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </header>
  );
}
