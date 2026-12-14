import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, RotateCcw, ChevronLeft, ChevronRight, PlusCircle } from 'lucide-react';
import api from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { CAMPUS_LOCATION_GROUPS } from '../constants/locations';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function BrowseItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [itemType, setItemType] = useState(searchParams.get('type') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedLocation = useDebounce(location, 300);

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (itemType) params.type = itemType;
    if (categoryId) params.category = categoryId;
    if (debouncedLocation) params.location = debouncedLocation;
    if (date) params.date = date;
    if (page > 1) params.page = String(page);
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, itemType, categoryId, debouncedLocation, date, page, setSearchParams]);

  useEffect(() => {
    let active = true;
    async function fetchItems() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/items', {
          params: {
            search: debouncedSearch || undefined,
            type: itemType || undefined,
            category: categoryId || undefined,
            location: debouncedLocation || undefined,
            date: date || undefined,
            page,
            limit: 9,
          },
        });
        if (!active) return;
        setItems(data.data.items || []);
        setPagination(data.data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load items right now.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchItems();
    return () => {
      active = false;
    };
  }, [debouncedSearch, itemType, categoryId, debouncedLocation, date, page]);

  const resetFilters = () => {
    setSearch('');
    setItemType('');
    setCategoryId('');
    setLocation('');
    setDate('');
    setPage(1);
  };

  return (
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
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Browse campus items</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              {pagination.total} open {pagination.total === 1 ? 'listing' : 'listings'}, newest first
            </p>
          </div>
          <Link to="/report" className="btn btn-primary btn-sm">
            <PlusCircle size={15} />
            Report an item
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="card" style={{ marginBottom: '1.75rem' }}>
          <div className="card-body">
            <div className="grid grid-3" style={{ gap: '0.9rem' }}>
              <div>
                <label className="form-label" htmlFor="filter-search">
                  Search
                </label>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={15}
                    color="var(--text-muted)"
                    style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    id="filter-search"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '2.1rem' }}
                    placeholder="Item name or keyword..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="filter-type">
                  Status type
                </label>
                <select
                  id="filter-type"
                  className="form-control"
                  value={itemType}
                  onChange={(e) => {
                    setItemType(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All items</option>
                  <option value="lost">Lost items</option>
                  <option value="found">Found items</option>
                </select>
              </div>

              <div>
                <label className="form-label" htmlFor="filter-category">
                  Category
                </label>
                <select
                  id="filter-category"
                  className="form-control"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.category_id} value={c.category_id}>
                      {c.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" htmlFor="filter-location">
                  Campus location
                </label>
                <select
                  id="filter-location"
                  className="form-control"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All campus locations</option>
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
              </div>

              <div>
                <label className="form-label" htmlFor="filter-date">
                  Date reported
                </label>
                <input
                  id="filter-date"
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn btn-outline"
                  style={{ width: '100%' }}
                >
                  <RotateCcw size={14} />
                  Clear filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <LoadingSpinner text="Loading campus items..." />
        ) : error ? (
          <EmptyState
            title="Could not load items"
            description={error}
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                Try again
              </button>
            }
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No matching items found"
            description="Try a different keyword or clear your filters."
            action={
              <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
                Reset filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-3">
              {items.map((item) => (
                <ItemCard key={item.item_id} item={item} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginTop: '2.25rem',
                }}
              >
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
