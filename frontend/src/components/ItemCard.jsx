import { Link } from 'react-router-dom';
import { Calendar, MapPin, Tag, ArrowRight } from 'lucide-react';
import { StatusBadge, TypeBadge } from './StatusBadge';
import { getImageUrl } from '../services/api';

const FALLBACK_IMG = '/assets/items/fallback-item.png';

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr).slice(0, 10);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ItemCard({ item }) {
  const imgUrl = getImageUrl(item.image_url);

  return (
    <article className="card card-hover item-card">
      <div className="item-card-media">
        <img
          src={imgUrl || FALLBACK_IMG}
          alt={item.item_name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== window.location.origin + FALLBACK_IMG) {
              e.currentTarget.src = FALLBACK_IMG;
            }
          }}
        />
      </div>

      <div className="item-card-body">
        <div className="item-card-top">
          <TypeBadge type={item.item_type} />
          <StatusBadge status={item.status} />
        </div>

        <h3 className="item-card-title">{item.item_name}</h3>

        <div className="item-meta">
          <div className="item-meta-row">
            <Tag size={14} color="var(--text-muted)" />
            <span>{item.category_name}</span>
          </div>
          <div className="item-meta-row">
            <MapPin size={14} color="var(--text-muted)" />
            <span>{item.location}</span>
          </div>
          <div className="item-meta-row">
            <Calendar size={14} color="var(--text-muted)" />
            <span>{formatDate(item.item_date)}</span>
          </div>
        </div>

        <div className="item-card-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {item.posted_by_name || 'Campus member'}
          </span>
          <Link
            to={`/items/${item.item_id}`}
            className="btn btn-outline btn-sm"
          >
            View Details
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
