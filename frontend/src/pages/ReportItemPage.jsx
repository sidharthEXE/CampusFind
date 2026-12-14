import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Upload, ArrowLeft } from 'lucide-react';
import api, { getImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { CAMPUS_LOCATION_GROUPS } from '../constants/locations';
import LoadingSpinner from '../components/LoadingSpinner';
import StudentSidebar from '../components/StudentSidebar';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ReportItemPage() {
  const { id: editId } = useParams();
  const isEditing = Boolean(editId);
  const [searchParams] = useSearchParams();
  const defaultType = searchParams.get('type') === 'found' ? 'found' : 'lost';

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    item_name: '',
    category_id: '',
    item_type: defaultType,
    description: '',
    location: '',
    location_details: '',
    contact_info: '',
    item_date: new Date().toISOString().slice(0, 10),
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        const cats = res.data.data.categories || [];
        setCategories(cats);
        if (!isEditing && cats.length > 0) {
          setForm((prev) => ({
            ...prev,
            category_id: prev.category_id || String(cats[0].category_id),
          }));
        }
      })
      .catch(() => showToast('Unable to load categories.', 'error'));
  }, [isEditing, showToast]);

  useEffect(() => {
    if (!isEditing) return;
    api
      .get(`/items/${editId}`)
      .then((res) => {
        const item = res.data.data.item;
        setForm({
          item_name: item.item_name || '',
          category_id: String(item.category_id || ''),
          item_type: item.item_type || 'lost',
          description: item.description || '',
          location: item.location || '',
          location_details: item.location_details || '',
          contact_info: item.contact_info || '',
          item_date: item.item_date ? String(item.item_date).slice(0, 10) : '',
        });
        if (item.image_url) {
          setPreviewUrl(getImageUrl(item.image_url));
        }
      })
      .catch((err) => {
        showToast(err.response?.data?.message || 'Unable to load item.', 'error');
        navigate('/dashboard');
      })
      .finally(() => setLoading(false));
  }, [editId, isEditing, navigate, showToast]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please choose a JPG, PNG, or WEBP image.',
      }));
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image must be 5 MB or smaller.',
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!form.item_name.trim() || form.item_name.trim().length < 2) {
      next.item_name = 'Please enter an item name (at least 2 characters).';
    }
    if (!form.category_id) {
      next.category_id = 'Please select a category.';
    }
    if (!['lost', 'found'].includes(form.item_type)) {
      next.item_type = 'Please select Lost or Found.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description = 'Please add a short description (at least 10 characters).';
    }
    if (!form.location.trim() || form.location.trim().length < 2) {
      next.location = 'Please enter where on campus it was lost or found.';
    }
    if (!form.item_date) {
      next.item_date = 'Please select a date.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('item_name', form.item_name.trim());
      payload.append('category_id', form.category_id);
      payload.append('item_type', form.item_type);
      payload.append('description', form.description.trim());
      payload.append('location', form.location.trim());
      if (form.location_details.trim()) {
        payload.append('location_details', form.location_details.trim());
      }
      if (form.contact_info.trim()) {
        payload.append('contact_info', form.contact_info.trim());
      }
      payload.append('item_date', form.item_date);
      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (isEditing) {
        await api.put(`/items/${editId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Listing updated.');
        navigate('/dashboard');
      } else {
        const { data } = await api.post('/items', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Item reported.');
        navigate(`/items/${data.data.item.item_id}`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save listing.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading listing..." />;

  const pageTitle = isEditing
    ? 'Edit item listing'
    : form.item_type === 'found'
      ? 'Report a found item'
      : 'Report a lost item';

  return (
    <div className="portal-shell">
      <StudentSidebar />

      <div className="portal-main">
        <div style={{ maxWidth: 700 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate(-1)}
            style={{ marginBottom: '0.75rem' }}
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <div style={{ marginBottom: '1.35rem' }}>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>{pageTitle}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Add clear details so the owner or finder can recognize the item.
            </p>
          </div>

          <div className="card">
            <div className="card-body" style={{ padding: '1.75rem' }}>
              <form onSubmit={handleSubmit} noValidate>
                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="item_type">
                      Report type
                    </label>
                    <select
                      id="item_type"
                      className="form-control"
                      value={form.item_type}
                      onChange={(e) => setForm({ ...form, item_type: e.target.value })}
                    >
                      <option value="lost">Lost item</option>
                      <option value="found">Found item</option>
                    </select>
                    {errors.item_type && <div className="form-error">{errors.item_type}</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="category_id">
                      Category
                    </label>
                    <select
                      id="category_id"
                      className="form-control"
                      value={form.category_id}
                      onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c.category_id} value={c.category_id}>
                          {c.category_name}
                        </option>
                      ))}
                    </select>
                    {errors.category_id && <div className="form-error">{errors.category_id}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="item_name">
                    Item name
                  </label>
                  <input
                    id="item_name"
                    type="text"
                    className="form-control"
                    placeholder="e.g., Silver MacBook charger, Blue backpack"
                    value={form.item_name}
                    onChange={(e) => setForm({ ...form, item_name: e.target.value })}
                  />
                  {errors.item_name && <div className="form-error">{errors.item_name}</div>}
                </div>

                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="location">
                      Campus location
                    </label>
                    <select
                      id="location"
                      className="form-control"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    >
                      <option value="">Select campus location</option>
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
                    {errors.location && <div className="form-error">{errors.location}</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="item_date">
                      Date {form.item_type === 'lost' ? 'lost' : 'found'}
                    </label>
                    <input
                      id="item_date"
                      type="date"
                      className="form-control"
                      max={new Date().toISOString().slice(0, 10)}
                      value={form.item_date}
                      onChange={(e) => setForm({ ...form, item_date: e.target.value })}
                    />
                    {errors.item_date && <div className="form-error">{errors.item_date}</div>}
                  </div>
                </div>

                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="location_details">
                      Additional location details (optional)
                    </label>
                    <input
                      id="location_details"
                      type="text"
                      className="form-control"
                      placeholder="e.g., Third-floor computer laboratory, desk row B"
                      value={form.location_details}
                      onChange={(e) => setForm({ ...form, location_details: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact_info">
                      Contact information (optional)
                    </label>
                    <input
                      id="contact_info"
                      type="text"
                      className="form-control"
                      placeholder="e.g., Campus email or extension for desk coordination"
                      value={form.contact_info}
                      onChange={(e) => setForm({ ...form, contact_info: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="description">
                    Description
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    className="form-control"
                    placeholder="Mention color, brand, size, or where it was last seen."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                  {errors.description && <div className="form-error">{errors.description}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="image">
                    Photo (optional)
                  </label>
                  <label
                    htmlFor="image"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.7rem',
                      padding: '0.95rem 1.1rem',
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--surface-subtle)',
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={18} color="var(--secondary)" />
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {imageFile ? imageFile.name : 'Choose a JPG, PNG, or WEBP file (max 5 MB)'}
                    </span>
                    <input
                      id="image"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                  {errors.image && <div className="form-error">{errors.image}</div>}

                  {previewUrl && (
                    <div style={{ marginTop: '0.85rem' }}>
                      <img
                        src={previewUrl}
                        alt="Item preview"
                        style={{
                          maxHeight: 200,
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border)',
                        }}
                      />
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting
                      ? 'Saving...'
                      : isEditing
                        ? 'Save changes'
                        : 'Submit report'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
