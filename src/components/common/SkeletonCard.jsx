export function SkeletonCard() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton" style={{ height: 12, width: '36%' }} />
        <div className="skeleton" style={{ height: 16, width: '88%' }} />
        <div className="skeleton" style={{ height: 14, width: '52%' }} />
        <div className="skeleton" style={{ height: 22, width: '40%', marginTop: 4 }} />
        <div className="skeleton" style={{ height: 36, width: '100%', marginTop: 6 }} />
      </div>
    </div>
  );
}
