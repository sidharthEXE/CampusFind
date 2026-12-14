import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';
import { formatDate } from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ClaimRequestPage() {
  const { itemId } = useParams();
  const [item, setItem] = useState(null);
  const [proofDescription, setProofDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedClaim, setSubmittedClaim] = useState(null);

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get(`/items/${itemId}`)
      .then((res) => {
        if (active) setItem(res.data.data.item);
      })
      .catch(() => {
        if (active) setItem(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [itemId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (proofDescription.trim().length < 10) {
      setError('Please describe identifying details (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/claims', {
        item_id: Number(itemId),
        proof_description: proofDescription.trim(),
      });
      setSubmittedClaim(data.data.claim);
      showToast('Claim submitted for review.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to submit claim.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading item..." />;

  if (!item) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            title="Item not found"
            description="This item does not exist or is no longer available."
            action={
              <Link to="/browse" className="btn btn-primary btn-sm">
                Browse items
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  if (submittedClaim) {
    return (
      <section className="page-section">
        <div className="container" style={{ maxWidth: 580 }}>
          <div className="card">
            <div className="card-body" style={{ padding: '2.25rem', textAlign: 'center' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: 'var(--success-bg)',
                  color: 'var(--success-text)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 1rem',
                }}
              >
                <CheckCircle2 size={24} />
              </div>
              <h1 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Claim submitted</h1>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.93rem' }}>
                Your claim for <strong>{item.item_name}</strong> is now{' '}
                <StatusBadge status="pending" />. An administrator will review your details and
                update you before pickup.
              </p>
              <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/my-claims" className="btn btn-primary btn-sm">
                  View my claims
                </Link>
                <Link to="/browse" className="btn btn-outline btn-sm">
                  Back to browse
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const ineligibleReason =
    item.item_type !== 'found'
      ? 'Claims can only be submitted for found items.'
      : item.status !== 'open'
        ? 'This item is no longer open for claims.'
        : item.user_id === user?.user_id
          ? 'You cannot claim an item you posted yourself.'
          : '';

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 680 }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(`/items/${item.item_id}`)}
          style={{ marginBottom: '0.85rem' }}
        >
          <ArrowLeft size={15} />
          Back to item
        </button>

        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Item selected
              </span>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <TypeBadge type={item.item_type} />
                <StatusBadge status={item.status} />
              </div>
            </div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{item.item_name}</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {item.category_name} &middot; {item.location} &middot; {formatDate(item.item_date)}
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-body" style={{ padding: '1.75rem' }}>
            <h1 style={{ fontSize: '1.35rem', marginBottom: '0.3rem' }}>Request ownership claim</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Your proof is only visible to campus administrators reviewing this claim.
            </p>

            {ineligibleReason ? (
              <div
                style={{
                  background: 'var(--warning-bg)',
                  color: 'var(--warning-text)',
                  border: '1px solid var(--warning-border)',
                  padding: '0.9rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                }}
              >
                {ineligibleReason}
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="proof">
                    Identifying details or proof of ownership
                  </label>
                  <textarea
                    id="proof"
                    rows={5}
                    className="form-control"
                    placeholder="Describe unique marks, contents, serial number, stickers, or anything only the owner would know."
                    value={proofDescription}
                    onChange={(e) => setProofDescription(e.target.value)}
                  />
                  <div className="form-hint">Minimum 10 characters.</div>
                  {error && <div className="form-error">{error}</div>}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                  <Link to={`/items/${item.item_id}`} className="btn btn-outline">
                    Cancel
                  </Link>
                  <button type="submit" className="btn btn-teal" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit claim'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
