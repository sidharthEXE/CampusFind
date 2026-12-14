import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Tag,
  User,
  ShieldCheck,
  Edit,
  Trash2,
  Package,
  Lock,
} from 'lucide-react';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';
import { formatDate } from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get(`/items/${id}`)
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
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    setDeleting(true);
    try {
      await api.delete(`/items/${item.item_id}`);
      showToast('Listing removed.');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to delete listing.', 'error');
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading item details..." />;

  if (!item) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            title="Item not found"
            description="This listing may have been removed or does not exist."
            action={
              <Link to="/browse" className="btn btn-primary btn-sm">
                Back to Browse Items
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const isOwner = user?.user_id === item.user_id;
  const canEdit = isOwner && !['claimed', 'returned'].includes(item.status);
  const canClaim = item.item_type === 'found' && item.status === 'open' && !isOwner;
  const imgUrl = getImageUrl(item.image_url);

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 980 }}>
        <Link to="/browse" className="btn btn-ghost btn-sm" style={{ marginBottom: '1rem' }}>
          <ArrowLeft size={15} />
          Back to Browse
        </Link>

        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="grid grid-2" style={{ gap: 0 }}>
            <div
              style={{
                background: 'var(--bg)',
                minHeight: 340,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRight: '1px solid var(--border)',
              }}
            >
              <img
                src={imgUrl || '/assets/items/fallback-item.png'}
                alt={item.item_name}
                style={{ width: '100%', height: '100%', maxHeight: 450, objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.src = '/assets/items/fallback-item.png';
                }}
              />
            </div>

            <div className="card-body" style={{ padding: '1.85rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <TypeBadge type={item.item_type} />
                <StatusBadge status={item.status} />
              </div>

              <h1 style={{ fontSize: '1.6rem', marginBottom: '0.75rem' }}>{item.item_name}</h1>

              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '1.4rem' }}>
                {item.description}
              </p>

              <div
                style={{
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.95rem 1.05rem',
                  display: 'grid',
                  gap: '0.65rem',
                  fontSize: '0.9rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <Tag size={15} color="var(--text-muted)" />
                  <span style={{ color: 'var(--text-muted)' }}>Category:</span>
                  <span>{item.category_name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                  <MapPin size={15} color="var(--text-muted)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Location: </span>
                    <span>{item.location}</span>
                    {item.location_details && (
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        {item.location_details}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <Calendar size={15} color="var(--text-muted)" />
                  <span style={{ color: 'var(--text-muted)' }}>
                    Date {item.item_type === 'lost' ? 'lost' : 'found'}:
                  </span>
                  <span>{formatDate(item.item_date)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <User size={15} color="var(--text-muted)" />
                  <span style={{ color: 'var(--text-muted)' }}>Posted by:</span>
                  <span>{item.posted_by_name}</span>
                </div>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {canClaim && (
                  isAuthenticated ? (
                    <Link to={`/claim/${item.item_id}`} className="btn btn-teal btn-lg">
                      <ShieldCheck size={17} />
                      Claim this item
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      state={{ from: `/claim/${item.item_id}` }}
                      className="btn btn-primary btn-lg"
                    >
                      <Lock size={16} />
                      Sign in to claim this item
                    </Link>
                  )
                )}

                {item.item_type === 'found' && item.status !== 'open' && (
                  <div
                    style={{
                      padding: '0.75rem 0.95rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      fontSize: '0.87rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    This item is currently marked as <strong>{item.status}</strong> and is not
                    accepting new claims.
                  </div>
                )}

                {(isOwner || isAdmin) && (
                  <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                    {(canEdit || isAdmin) && (
                      <Link to={`/report/edit/${item.item_id}`} className="btn btn-outline btn-sm">
                        <Edit size={15} />
                        Edit listing
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      <Trash2 size={15} />
                      {deleting ? 'Removing...' : 'Delete listing'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
