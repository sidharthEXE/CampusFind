import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  AlertTriangle,
  CheckCircle,
  PackageSearch,
  ShieldCheck,
  FileText,
  Laptop,
  BookOpen,
  Watch,
  Shirt,
  Briefcase,
  KeyRound,
  Shapes,
  ArrowRight,
  Users,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORY_ICONS = {
  Electronics: Laptop,
  Documents: FileText,
  Books: BookOpen,
  Accessories: Watch,
  Clothing: Shirt,
  Bags: Briefcase,
  Keys: KeyRound,
  Others: Shapes,
};

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentItems, setRecentItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    total_items: 0,
    total_lost: 0,
    total_found: 0,
    total_returned: 0,
    total_users: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [itemsRes, catRes, statsRes] = await Promise.all([
          api.get('/items', { params: { limit: 6 } }),
          api.get('/categories'),
          api.get('/items/stats'),
        ]);
        if (!active) return;
        setRecentItems(itemsRes.data.data.items || []);
        setCategories(catRes.data.data.categories || []);
        setStats(statsRes.data.data.stats || {});
      } catch {
        // Gracefully show empty sections if backend/DB is unavailable
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/browse?search=${encodeURIComponent(trimmed)}` : '/browse');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-pill">
            <Sparkles size={14} />
            Brainware University Lost &amp; Found
          </div>
          <h1>Lost something on campus? Let&apos;s help you find it.</h1>
          <p>Browse found items or report something you&apos;ve lost.</p>

          <form onSubmit={handleSearchSubmit} className="hero-search">
            <input
              type="text"
              placeholder="Search for laptops, ID cards, keys, backpacks, library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search lost and found items"
            />
            <button type="submit" className="btn btn-teal">
              <Search size={17} />
              Search
            </button>
          </form>

          <div className="hero-cta-group">
            <Link
              to="/report?type=lost"
              className="btn btn-lg btn-primary"
              style={{ border: '1px solid rgba(255,255,255,0.22)' }}
            >
              <AlertTriangle size={17} />
              Report Lost Item
            </Link>
            <Link to="/browse?type=found" className="btn btn-lg btn-teal">
              <CheckCircle size={17} />
              Browse Found Items
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section style={{ marginTop: '-1.75rem', position: 'relative', zIndex: 2 }}>
        <div className="container">
          <div className="grid grid-4">
            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'var(--navy-soft)', color: 'var(--navy)' }}>
                <PackageSearch size={22} />
              </div>
              <div>
                <div className="stat-value">{stats.total_items}</div>
                <div className="stat-label">Total Reports</div>
              </div>
            </div>

            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'var(--danger-bg)', color: 'var(--danger-text)' }}>
                <AlertTriangle size={22} />
              </div>
              <div>
                <div className="stat-value">{stats.total_lost}</div>
                <div className="stat-label">Lost Items</div>
              </div>
            </div>

            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-hover)' }}>
                <CheckCircle size={22} />
              </div>
              <div>
                <div className="stat-value">{stats.total_returned}</div>
                <div className="stat-label">Items Returned</div>
              </div>
            </div>

            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'var(--info-bg)', color: 'var(--info-text)' }}>
                <Users size={22} />
              </div>
              <div>
                <div className="stat-value">{stats.total_users}</div>
                <div className="stat-label">Campus Members</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="page-section">
        <div className="container">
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
              <h2 style={{ fontSize: '1.55rem', marginBottom: '0.25rem' }}>Recently Reported Items</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
                Latest open lost and found listings across campus buildings.
              </p>
            </div>
            <Link to="/browse" className="btn btn-outline btn-sm">
              Browse All Items
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading recent campus items..." />
          ) : recentItems.length === 0 ? (
            <EmptyState
              title="No open items reported yet"
              description="Be the first to report a lost or found item on campus."
              action={
                <Link to="/report" className="btn btn-primary btn-sm">
                  Report an Item
                </Link>
              }
            />
          ) : (
            <div className="grid grid-3">
              {recentItems.map((item) => (
                <ItemCard key={item.item_id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section
        style={{
          padding: '3.25rem 0',
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Browse by Category</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
              Filter campus belongings by item category.
            </p>
          </div>

          <div className="grid grid-4">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.category_name] || Shapes;
              return (
                <Link
                  key={cat.category_id}
                  to={`/browse?category=${cat.category_id}`}
                  className="card card-hover"
                  style={{ padding: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.95rem' }}
                >
                  <div
                    className="stat-icon"
                    style={{ background: 'var(--navy-soft)', color: 'var(--navy)' }}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.98rem', marginBottom: '0.12rem' }}>{cat.category_name}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {cat.open_item_count || 0} open listings
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="page-section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
            <h2 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>How It Works</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
              A straightforward 4-step workflow from reporting to verified handover.
            </p>
          </div>

          <div className="grid grid-4">
            {[
              {
                step: '01',
                title: 'Report Lost or Found',
                desc: 'Submit item details, campus location, date, and an optional photo.',
                icon: AlertTriangle,
              },
              {
                step: '02',
                title: 'Search & Filter',
                desc: 'Browse open listings by keyword, category, campus building, or date.',
                icon: Search,
              },
              {
                step: '03',
                title: 'Submit Claim',
                desc: 'Provide identifying details to prove an item belongs to you.',
                icon: FileText,
              },
              {
                step: '04',
                title: 'Verified Handover',
                desc: 'Campus staff review your proof and record physical pickup at the desk.',
                icon: ShieldCheck,
              },
            ].map((item) => (
              <div key={item.step} className="card" style={{ padding: '1.35rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.9rem',
                  }}
                >
                  <div
                    className="stat-icon"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent-hover)', width: 40, height: 40 }}
                  >
                    <item.icon size={18} />
                  </div>
                  <span
                    style={{
                      fontFamily: 'Manrope, sans-serif',
                      fontWeight: 700,
                      fontSize: '1.15rem',
                      color: 'var(--border-strong)',
                    }}
                  >
                    {item.step}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.02rem', marginBottom: '0.35rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
