import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { normalizeEmail } from '../utils/validators';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: normalizedEmail,
        password,
      });

      const { token, user } = data.data;
      login(token, user);
      showToast(`Signed in as ${user.name}`);

      const redirectPath =
        location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 420 }}>
        <div className="card">
          <div className="card-body" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <h1 style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>Sign in</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Use your campus account to report items and track claims.
              </p>
            </div>

            {errorMsg && (
              <div
                style={{
                  background: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  border: '1px solid var(--danger-border)',
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.86rem',
                  marginBottom: '1rem',
                }}
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-control"
                  placeholder="name@brainwareuniversity.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.35rem' }}
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div
              style={{
                borderTop: '1px solid var(--border)',
                marginTop: '1.35rem',
                paddingTop: '1.1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
                textAlign: 'center',
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>
                New student?{' '}
                <Link to="/register" style={{ color: 'var(--navy)', fontWeight: 500 }}>
                  Create an account
                </Link>
              </span>
              <span>
                Campus administrator?{' '}
                <Link to="/admin/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>
                  Admin Portal sign in
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
