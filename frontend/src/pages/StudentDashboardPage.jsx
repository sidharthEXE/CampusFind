import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, PlusCircle, UserCog, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  normalizeEmail,
  isUniversityEmail,
  UNIVERSITY_EMAIL_ERROR,
} from '../utils/validators';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StudentSidebar from '../components/StudentSidebar';

export default function StudentDashboardPage() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [listings, setListings] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [listingsRes, claimsRes] = await Promise.all([
        api.get('/items/my-listings'),
        api.get('/claims/my'),
      ]);
      setListings(listingsRes.data.data.items || []);
      setClaims(claimsRes.data.data.claims || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to load dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDeleteListing = async (itemId) => {
    if (!window.confirm('Delete this item listing?')) return;
    try {
      await api.delete(`/items/${itemId}`);
      setListings((prev) => prev.filter((item) => item.item_id !== itemId));
      showToast('Listing removed.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete listing.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(profileForm.email);
    if (user?.role === 'student' && !isUniversityEmail(normalizedEmail)) {
      showToast(UNIVERSITY_EMAIL_ERROR, 'error');
      return;
    }
    setSavingProfile(true);
    try {
      const payload = {
        name: profileForm.name.trim(),
        email: normalizedEmail,
      };
      if (profileForm.newPassword) {
        payload.currentPassword = profileForm.currentPassword;
        payload.newPassword = profileForm.newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      updateUserState(data.data.user);
      setProfileOpen(false);
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      showToast('Profile updated.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const lostItems = listings.filter((i) => i.item_type === 'lost');
  const foundItems = listings.filter((i) => i.item_type === 'found');
  const pendingClaims = claims.filter((c) => c.status === 'pending').length;
  const approvedClaims = claims.filter((c) => c.status === 'approved').length;

  const recentActivity = [
    ...listings.map((item) => ({
      id: `item-${item.item_id}`,
      date: item.created_at,
      label: `Reported ${item.item_type} item: ${item.item_name}`,
      status: item.status,
      to: `/items/${item.item_id}`,
    })),
    ...claims.map((claim) => ({
      id: `claim-${claim.claim_id}`,
      date: claim.reviewed_at || claim.created_at,
      label: `Claim on ${claim.item_name}`,
      status: claim.status,
      to: '/my-claims',
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="portal-shell">
      <StudentSidebar />

      <div className="portal-main">
        {loading ? (
          <LoadingSpinner text="Loading your activity..." />
        ) : (
          <div style={{ maxWidth: 960 }}>
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.75rem',
              }}
            >
              <div>
                <h1 style={{ fontSize: '1.65rem', marginBottom: '0.2rem' }}>
                  Welcome back, {user?.name?.split(' ')[0]}
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                  Your activity across reported items and ownership claims.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setProfileForm({
                      name: user?.name || '',
                      email: user?.email || '',
                      currentPassword: '',
                      newPassword: '',
                    });
                    setProfileOpen(true);
                  }}
                >
                  <UserCog size={15} />
                  Edit profile
                </button>
                <Link to="/report" className="btn btn-primary btn-sm">
                  <PlusCircle size={15} />
                  Report item
                </Link>
              </div>
            </div>

            {/* Small Useful Statistics */}
            <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
              <div className="metric-tile">
                <div className="metric-tile-label">My lost items</div>
                <div className="metric-tile-value">{lostItems.length}</div>
              </div>
              <div className="metric-tile">
                <div className="metric-tile-label">My found items</div>
                <div className="metric-tile-value">{foundItems.length}</div>
              </div>
              <div className="metric-tile">
                <div className="metric-tile-label">Pending claims</div>
                <div className="metric-tile-value">{pendingClaims}</div>
              </div>
              <div className="metric-tile">
                <div className="metric-tile-label">Approved claims</div>
                <div className="metric-tile-value">{approvedClaims}</div>
              </div>
            </div>

            {/* My Lost Items */}
            <section style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h2 style={{ fontSize: '1.15rem' }}>My Lost Items</h2>
                <Link to="/report?type=lost" className="btn btn-ghost btn-sm">
                  + Report lost
                </Link>
              </div>
              <ListingsTable items={lostItems} onDelete={handleDeleteListing} emptyText="You have not reported any lost items." />
            </section>

            {/* My Found Items */}
            <section style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h2 style={{ fontSize: '1.15rem' }}>My Found Items</h2>
                <Link to="/report?type=found" className="btn btn-ghost btn-sm">
                  + Report found
                </Link>
              </div>
              <ListingsTable items={foundItems} onDelete={handleDeleteListing} emptyText="You have not reported any found items." />
            </section>

            {/* My Claim Requests & Recent Activity */}
            <div className="grid grid-2" style={{ gap: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                  <h2 style={{ fontSize: '1.15rem' }}>My Claim Requests</h2>
                  <Link to="/my-claims" className="btn btn-ghost btn-sm">
                    View all
                    <ArrowRight size={13} />
                  </Link>
                </div>
                {claims.length === 0 ? (
                  <EmptyState title="No claims submitted" description="Claims you submit on found items will appear here." />
                ) : (
                  <div className="card">
                    <div className="card-body" style={{ padding: '0.5rem 1rem' }}>
                      {claims.slice(0, 4).map((claim, idx) => (
                        <div
                          key={claim.claim_id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 0',
                            borderBottom: idx < Math.min(claims.length, 4) - 1 ? '1px solid var(--border)' : 'none',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <Link
                              to={`/items/${claim.item_id}`}
                              style={{ fontWeight: 500, color: 'var(--navy)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            >
                              {claim.item_name}
                            </Link>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {formatDate(claim.created_at)}
                            </span>
                          </div>
                          <StatusBadge status={claim.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.8rem' }}>Recent Activity</h2>
                {recentActivity.length === 0 ? (
                  <EmptyState title="No recent activity" description="Your reports and claim updates will show up here." />
                ) : (
                  <div className="card">
                    <div className="card-body" style={{ padding: '0.5rem 1rem' }}>
                      {recentActivity.map((act, idx) => (
                        <div
                          key={act.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 0',
                            borderBottom: idx < recentActivity.length - 1 ? '1px solid var(--border)' : 'none',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <Link
                              to={act.to}
                              style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            >
                              {act.label}
                            </Link>
                            <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                              {formatDate(act.date)}
                            </span>
                          </div>
                          <StatusBadge status={act.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {profileOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div className="card-body" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Edit profile</h2>
              <form onSubmit={handleProfileSave}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-name">
                    Full name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    className="form-control"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-email">
                    Email address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    className="form-control"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-cur-pw">
                    Current password (required only to change password)
                  </label>
                  <input
                    id="prof-cur-pw"
                    type="password"
                    className="form-control"
                    value={profileForm.currentPassword}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, currentPassword: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-new-pw">
                    New password (optional)
                  </label>
                  <input
                    id="prof-new-pw"
                    type="password"
                    className="form-control"
                    placeholder="At least 6 characters"
                    value={profileForm.newPassword}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, newPassword: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setProfileOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    {savingProfile ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ListingsTable({ items, onDelete, emptyText }) {
  if (items.length === 0) {
    return (
      <div className="card">
        <div className="card-body" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {emptyText}
        </div>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Category</th>
            <th>Location</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const editable = !['claimed', 'returned'].includes(item.status);
            return (
              <tr key={item.item_id}>
                <td>
                  <Link
                    to={`/items/${item.item_id}`}
                    style={{ fontWeight: 500, color: 'var(--navy)' }}
                  >
                    {item.item_name}
                  </Link>
                </td>
                <td>{item.category_name}</td>
                <td>{item.location}</td>
                <td>{formatDate(item.item_date)}</td>
                <td>
                  <StatusBadge status={item.status} />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {editable && (
                      <Link
                        to={`/report/edit/${item.item_id}`}
                        className="btn btn-outline btn-sm"
                        title="Edit listing"
                      >
                        <Edit size={13} />
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete(item.item_id)}
                      title="Delete listing"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
