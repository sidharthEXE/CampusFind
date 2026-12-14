import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={26} />
      </div>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>{title}</h3>
      {description && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 440, margin: '0 auto 1.25rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
