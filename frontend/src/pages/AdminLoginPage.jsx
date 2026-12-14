import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { normalizeEmail } from '../utils/validators';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !password) {
      setErrorMsg('Please enter your administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: normalizedEmail,
        password,
      });

      const { token, user } = data.data;
      if (user.role !== 'admin') {
        setErrorMsg('This sign-in is restricted to campus administrators.');
        setSubmitting(false);
        return;
      }

      login(token, user);
      showToast('Signed in to Admin Portal.');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid administrator credentials.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 420 }}>
        <div className="card" style={{ borderTop: '3px solid var(--navy)' }}>
          <div className="card-body" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--navy)', marginBottom: '0.4rem' }}>
              <Shield size={18} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Administrative Portal
              </span>
            </div>
            <h1 style={{ fontSize: '1.45rem', marginBottom: '0.3rem' }}>Staff sign in</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.89rem', marginBottom: '1.5rem' }}>
              Authorized campus administrators only.
            </p>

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
                <label className="form-label" htmlFor="admin-email">
                  Administrator email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  className="form-control"
                  placeholder="admin@brainwareuniversity.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-password">
                  Password
                </label>
                <input
                  id="admin-password"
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
                {submitting ? 'Signing in...' : 'Sign in to Admin Portal'}
              </button>
            </form>

            <p
              style={{
                textAlign: 'center',
                marginTop: '1.35rem',
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
              }}
            >
              Student?{' '}
              <Link to="/login" style={{ color: 'var(--navy)', fontWeight: 500 }}>
                Go to student sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
