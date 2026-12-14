export function TypeBadge({ type }) {
  const normalized = (type || '').toLowerCase();
  return (
    <span className={`badge ${normalized === 'lost' ? 'badge-lost' : 'badge-found'}`}>
      {normalized === 'lost' ? 'Lost' : 'Found'}
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  const classMap = {
    open: 'badge-open',
    claimed: 'badge-claimed',
    returned: 'badge-returned',
    closed: 'badge-closed',
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
  };
  return <span className={`badge ${classMap[normalized] || 'badge-closed'}`}>{normalized}</span>;
}
