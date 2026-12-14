import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StudentSidebar from '../components/StudentSidebar';

export default function MyClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    api
      .get('/claims/my')
      .then((res) => setClaims(res.data.data.claims || []))
      .catch((err) => showToast(err.response?.data?.message || 'Unable to load claims.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="portal-shell">
      <StudentSidebar />

      <div className="portal-main">
        <div style={{ maxWidth: 900 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <h1 style={{ fontSize: '1.65rem', marginBottom: '0.2rem' }}>My claims</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Track claim reviews, administrator notes, and pickup handovers.
              </p>
            </div>
            <Link to="/browse?type=found" className="btn btn-teal btn-sm">
              Browse found items
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading your claims..." />
          ) : claims.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No claims submitted yet"
              description="Browse found items and submit an ownership claim if you recognize your belonging."
              action={
                <Link to="/browse?type=found" className="btn btn-primary btn-sm">
                  Browse found items
                </Link>
              }
            />
          ) : (
            <div className="grid" style={{ gap: '1rem' }}>
              {claims.map((claim) => (
                <div key={claim.claim_id} className="card">
                  <div className="card-body">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <div>
                        <Link
                          to={`/items/${claim.item_id}`}
                          style={{ fontSize: '1.08rem', fontWeight: 600, color: 'var(--navy)' }}
                        >
                          {claim.item_name}
                        </Link>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          {claim.category_name} &middot; {claim.location} &middot; Submitted{' '}
                          {formatDate(claim.created_at)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                        <StatusBadge status={claim.status} />
                        {claim.handover_at && (
                          <span className="badge badge-returned">
                            <CheckCircle2 size={12} />
                            Handed over
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--surface-subtle)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.8rem 0.95rem',
                        fontSize: '0.88rem',
                        marginBottom: '0.7rem',
                      }}
                    >
                      <span style={{ fontWeight: 500, color: 'var(--text)' }}>Your proof:</span>
                      <p style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        {claim.proof_description}
                      </p>
                    </div>

                    {(claim.admin_remarks || claim.reviewed_at || claim.handover_at) && (
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '1rem',
                        }}
                      >
                        {claim.admin_remarks && (
                          <span>
                            <strong>Desk note:</strong> {claim.admin_remarks}
                          </span>
                        )}
                        {claim.reviewed_at && (
                          <span>
                            <strong>Reviewed:</strong> {formatDate(claim.reviewed_at)}
                            {claim.reviewer_name ? ` (${claim.reviewer_name})` : ''}
                          </span>
                        )}
                        {claim.handover_at && (
                          <span style={{ color: 'var(--success-text)', fontWeight: 500 }}>
                            Handover verified: {formatDate(claim.handover_at)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
