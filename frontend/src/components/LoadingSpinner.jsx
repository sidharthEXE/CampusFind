export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="loading-container">
      <div className="spinner" />
      <p style={{ fontSize: '0.92rem', fontWeight: 500 }}>{text}</p>
    </div>
  );
}
