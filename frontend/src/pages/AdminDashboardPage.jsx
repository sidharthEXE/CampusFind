import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Package,
  ClipboardList,
  Tag,
  Trash2,
  Eye,
  CheckCircle2,
  Search,
  LayoutGrid,
  LogOut,
} from 'lucide-react';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CAMPUS_LOCATION_GROUPS } from '../constants/locations';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';
import { formatDate } from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);

  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [categories, setCategories] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [claimStatusFilter, setClaimStatusFilter] = useState('');
  const [itemTypeFilter, setItemTypeFilter] = useState('');
  const [itemCategoryFilter, setItemCategoryFilter] = useState('');
  const [itemLocationFilter, setItemLocationFilter] = useState('');
  const [itemStatusFilter, setItemStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, catRes, usersRes, itemsRes, claimsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/categories'),
        api.get('/admin/users', { params: { limit: 50, search: searchTerm || undefined } }),
        api.get('/admin/items', {
          params: {
            limit: 50,
            search: searchTerm || undefined,
            type: itemTypeFilter || undefined,
            category: itemCategoryFilter || undefined,
            location: itemLocationFilter || undefined,
            status: itemStatusFilter || undefined,
          },
        }),
        api.get('/admin/claims', {
          params: {
            limit: 50,
            status: claimStatusFilter || undefined,
            search: searchTerm || undefined,
          },
        }),
      ]);
      setStats(dashRes.data.data.stats);
      setCategoryBreakdown(dashRes.data.data.category_breakdown || []);
      setCategories(catRes.data.data.categories || []);
      setUsers(usersRes.data.data.users || []);
      setItems(itemsRes.data.data.items || []);
      setClaims(claimsRes.data.data.claims || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [
    searchTerm,
    claimStatusFilter,
    itemTypeFilter,
    itemCategoryFilter,
    itemLocationFilter,
    itemStatusFilter,
    showToast,
  ]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLogout = () => {
    logout();
    showToast('Signed out.');
    navigate('/admin/login');
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user and their listings/claims?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      showToast('User removed.');
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove user.', 'error');
    }
  };

  const handleItemStatusChange = async (itemId, status) => {
    try {
      await api.put(`/admin/items/${itemId}/status`, { status });
      showToast(`Status updated to ${status}.`);
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update status.', 'error');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.delete(`/admin/items/${itemId}`);
      showToast('Listing deleted.');
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete listing.', 'error');
    }
  };

  const handleReviewClaim = async (claimId, status) => {
    setActionLoading(true);
    try {
      await api.put(`/admin/claims/${claimId}/review`, {
        status,
        admin_remarks: reviewRemarks.trim(),
      });
      showToast(
        status === 'approved'
          ? 'Claim approved. Verify handover when the student collects the item.'
          : 'Claim rejected.'
      );
      setSelectedClaim(null);
      setReviewRemarks('');
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update claim.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyHandover = async (claimId) => {
    setActionLoading(true);
    try {
      await api.put(`/admin/claims/${claimId}/handover`, {
        admin_remarks: reviewRemarks.trim(),
      });
      showToast('Handover verified and item marked as returned.');
      setSelectedClaim(null);
      setReviewRemarks('');
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not verify handover.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'items', label: 'Manage Items', icon: Package },
    { id: 'claims', label: 'Manage Claims', icon: ClipboardList },
    { id: 'users', label: 'Manage Users', icon: Users },
    { id: 'categories', label: 'Categories', icon: Tag },
  ];

  return (
    <div className="portal-shell">
      <aside className="portal-sidebar admin-sidebar" aria-label="Admin navigation">
        <div className="sidebar-heading">Admin Panel</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-link"
          style={{ marginTop: 'auto' }}
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </aside>

      <div className="portal-main">
        {loading && !stats ? (
          <LoadingSpinner text="Loading admin portal..." />
        ) : (
          <div style={{ maxWidth: 1200 }}>
            {/* Top Bar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.75rem',
              }}
            >
              <div>
                <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>
                  CampusFind Administration
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Manage campus item reports, ownership claims, and user accounts.
                </p>
              </div>
              {activeTab !== 'categories' && (
                <div style={{ position: 'relative', minWidth: 240 }}>
                  <Search
                    size={15}
                    color="var(--text-muted)"
                    style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '2.1rem' }}
                    placeholder="Search items, claims, or users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && stats && (
              <>
                <div className="grid grid-3" style={{ marginBottom: '2rem' }}>
                  <div className="metric-tile">
                    <div className="metric-tile-label">Registered users</div>
                    <div className="metric-tile-value">{stats.total_users}</div>
                  </div>
                  <div className="metric-tile">
                    <div className="metric-tile-label">Lost / Found items</div>
                    <div className="metric-tile-value">
                      {stats.total_lost_items} / {stats.total_found_items}
                    </div>
                  </div>
                  <div className="metric-tile">
                    <div className="metric-tile-label">Returned items</div>
                    <div className="metric-tile-value" style={{ color: 'var(--accent)' }}>
                      {stats.returned_items}
                    </div>
                  </div>
                  <div className="metric-tile">
                    <div className="metric-tile-label">Total claims</div>
                    <div className="metric-tile-value">{stats.total_claims}</div>
                  </div>
                  <div className="metric-tile">
                    <div className="metric-tile-label">Pending claims</div>
                    <div className="metric-tile-value" style={{ color: 'var(--warning-text)' }}>
                      {stats.pending_claims}
                    </div>
                  </div>
                  <div className="metric-tile">
                    <div className="metric-tile-label">Completed handovers</div>
                    <div className="metric-tile-value">{stats.completed_handovers}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                  <h2 style={{ fontSize: '1.15rem' }}>Recent claims</h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTab('claims')}>
                    Manage all claims
                  </button>
                </div>
                <ClaimsTable
                  claims={claims.slice(0, 6)}
                  onReview={(claim) => {
                    setSelectedClaim(claim);
                    setReviewRemarks(claim.admin_remarks || '');
                  }}
                />
              </>
            )}

            {/* Manage Items Tab */}
            {activeTab === 'items' && (
              <AdminItemsTable
                items={items}
                categories={categories}
                typeFilter={itemTypeFilter}
                categoryFilter={itemCategoryFilter}
                locationFilter={itemLocationFilter}
                statusFilter={itemStatusFilter}
                onTypeChange={setItemTypeFilter}
                onCategoryChange={setItemCategoryFilter}
                onLocationChange={setItemLocationFilter}
                onStatusFilterChange={setItemStatusFilter}
                onResetFilters={() => {
                  setItemTypeFilter('');
                  setItemCategoryFilter('');
                  setItemLocationFilter('');
                  setItemStatusFilter('');
                  setSearchTerm('');
                }}
                onStatusChange={handleItemStatusChange}
                onDelete={handleDeleteItem}
              />
            )}

            {/* Manage Claims Tab */}
            {activeTab === 'claims' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.2rem' }}>Manage Claims ({claims.length})</h2>
                  <select
                    className="form-control"
                    style={{ width: 190 }}
                    value={claimStatusFilter}
                    onChange={(e) => setClaimStatusFilter(e.target.value)}
                  >
                    <option value="">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <ClaimsTable
                  claims={claims}
                  onReview={(claim) => {
                    setSelectedClaim(claim);
                    setReviewRemarks(claim.admin_remarks || '');
                  }}
                />
              </div>
            )}

            {/* Manage Users Tab */}
            {activeTab === 'users' && (
              <div>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Manage Users ({users.length})</h2>
                {users.length === 0 ? (
                  <EmptyState title="No users found" />
                ) : (
                  <div className="table-wrapper">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Items</th>
                          <th>Claims</th>
                          <th>Joined</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.user_id}>
                            <td style={{ fontWeight: 500 }}>{u.name}</td>
                            <td>{u.email}</td>
                            <td>
                              <span className={`badge ${u.role === 'admin' ? 'badge-open' : 'badge-closed'}`}>
                                {u.role}
                              </span>
                            </td>
                            <td>{u.total_items}</td>
                            <td>{u.total_claims}</td>
                            <td>{formatDate(u.created_at)}</td>
                            <td>
                              {u.role !== 'admin' ? (
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDeleteUser(u.user_id)}
                                >
                                  <Trash2 size={13} />
                                  Remove
                                </button>
                              ) : (
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Admin</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Categories Tab */}
            {activeTab === 'categories' && (
              <div>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
                  Item Categories ({categoryBreakdown.length})
                </h2>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Category Name</th>
                        <th>Total Items</th>
                        <th>Lost</th>
                        <th>Found</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryBreakdown.map((row) => (
                        <tr key={row.category_name}>
                          <td style={{ fontWeight: 500 }}>{row.category_name}</td>
                          <td>{row.item_count}</td>
                          <td>{row.lost_count}</td>
                          <td>{row.found_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Claim Review & Handover Modal */}
      {selectedClaim && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-content">
            <div className="card-body" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Claim #{selectedClaim.claim_id}</h2>
                <StatusBadge status={selectedClaim.status} />
              </div>

              <div style={{ fontSize: '0.9rem', display: 'grid', gap: '0.4rem', marginBottom: '1rem' }}>
                <div>
                  <strong>Item:</strong> {selectedClaim.item_name}{' '}
                  <StatusBadge status={selectedClaim.item_status} />
                </div>
                <div>
                  <strong>Claimant:</strong> {selectedClaim.claimant_name} ({selectedClaim.claimant_email})
                </div>
                <div>
                  <strong>Submitted:</strong> {formatDate(selectedClaim.created_at)}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ fontSize: '0.83rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Ownership proof
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {selectedClaim.proof_description}
                </p>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-remarks">
                  Administrator remarks
                </label>
                <textarea
                  id="admin-remarks"
                  rows={3}
                  className="form-control"
                  placeholder="Add verification notes or pickup instructions..."
                  value={reviewRemarks}
                  onChange={(e) => setReviewRemarks(e.target.value)}
                  disabled={Boolean(selectedClaim.handover_at)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelectedClaim(null)}
                >
                  Close
                </button>

                {selectedClaim.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={actionLoading}
                      onClick={() => handleReviewClaim(selectedClaim.claim_id, 'rejected')}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      className="btn btn-teal"
                      disabled={actionLoading}
                      onClick={() => handleReviewClaim(selectedClaim.claim_id, 'approved')}
                    >
                      Approve claim
                    </button>
                  </>
                )}

                {selectedClaim.status === 'approved' && !selectedClaim.handover_at && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={actionLoading}
                    onClick={() => handleVerifyHandover(selectedClaim.claim_id)}
                  >
                    <CheckCircle2 size={15} />
                    Verify handover
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ClaimsTable({ claims, onReview }) {
  if (claims.length === 0) {
    return <EmptyState title="No claims found" description="Submitted claims will appear here." />;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Claimant</th>
            <th>Item</th>
            <th>Submitted</th>
            <th>Claim</th>
            <th>Handover</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim) => (
            <tr key={claim.claim_id}>
              <td>
                <div style={{ fontWeight: 500 }}>{claim.claimant_name}</div>
                <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                  {claim.claimant_email}
                </div>
              </td>
              <td>
                <Link
                  to={`/items/${claim.item_id}`}
                  style={{ fontWeight: 500, color: 'var(--navy)' }}
                >
                  {claim.item_name}
                </Link>
              </td>
              <td>{formatDate(claim.created_at)}</td>
              <td>
                <StatusBadge status={claim.status} />
              </td>
              <td>
                {claim.handover_at ? (
                  <span className="badge badge-returned">{formatDate(claim.handover_at)}</span>
                ) : (
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Pending</span>
                )}
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onReview(claim)}
                >
                  <Eye size={13} />
                  Review
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminItemsTable({
  items,
  categories,
  typeFilter,
  categoryFilter,
  locationFilter,
  statusFilter,
  onTypeChange,
  onCategoryChange,
  onLocationChange,
  onStatusFilterChange,
  onResetFilters,
  onStatusChange,
  onDelete,
}) {
  const FALLBACK_IMG = '/assets/items/fallback-item.png';

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <h2 style={{ fontSize: '1.2rem' }}>Manage Items ({items.length})</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <select
            className="form-control"
            style={{ width: 120, padding: '0.42rem 0.6rem', fontSize: '0.85rem' }}
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            aria-label="Filter by type"
          >
            <option value="">All types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>

          <select
            className="form-control"
            style={{ width: 165, padding: '0.42rem 0.6rem', fontSize: '0.85rem' }}
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: 185, padding: '0.42rem 0.6rem', fontSize: '0.85rem' }}
            value={locationFilter}
            onChange={(e) => onLocationChange(e.target.value)}
            aria-label="Filter by location"
          >
            <option value="">All locations</option>
            {CAMPUS_LOCATION_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: 130, padding: '0.42rem 0.6rem', fontSize: '0.85rem' }}
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="claimed">Claimed</option>
            <option value="returned">Returned</option>
            <option value="closed">Closed</option>
          </select>

          {(typeFilter || categoryFilter || locationFilter || statusFilter) && (
            <button type="button" className="btn btn-outline btn-sm" onClick={onResetFilters}>
              Clear
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No items match your filters" />
      ) : (
        <div className="table-wrapper">
          <table className="data-table admin-items-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Item</th>
                <th>Category</th>
                <th>Location</th>
                <th>Posted by</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const thumb = getImageUrl(item.image_url) || FALLBACK_IMG;
                return (
                  <tr key={item.item_id}>
                    <td>
                      <img
                        src={thumb}
                        alt={item.item_name}
                        style={{
                          width: 48,
                          height: 36,
                          objectFit: 'cover',
                          borderRadius: 6,
                          border: '1px solid var(--border)',
                          background: 'var(--bg)',
                        }}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <Link
                        to={`/items/${item.item_id}`}
                        style={{ fontWeight: 500, color: 'var(--navy)' }}
                      >
                        {item.item_name}
                      </Link>
                      <div style={{ marginTop: '0.2rem' }}>
                        <TypeBadge type={item.item_type} />
                      </div>
                    </td>
                    <td>{item.category_name}</td>
                    <td style={{ maxWidth: 185 }}>
                      <div>{item.location}</div>
                      {item.location_details && (
                        <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                          {item.location_details}
                        </div>
                      )}
                    </td>
                    <td style={{ maxWidth: 210, wordBreak: 'break-word' }}>
                      <div>{item.posted_by_name}</div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                        {item.posted_by_email}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(item.item_date)}</td>
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: '0.3rem 0.45rem', fontSize: '0.82rem', width: 102 }}
                        value={item.status}
                        onChange={(e) => onStatusChange(item.item_id, e.target.value)}
                      >
                        <option value="open">Open</option>
                        <option value="claimed">Claimed</option>
                        <option value="returned">Returned</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        style={{ padding: '0.34rem 0.6rem' }}
                        onClick={() => onDelete(item.item_id)}
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
