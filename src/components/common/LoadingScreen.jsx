export function LoadingScreen({ label = 'Loading page…' }) {
  return (
    <div
      style={{
        minHeight: '55vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        color: 'var(--text-muted)',
      }}
      role="status"
      aria-live="polite"
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: '3px solid #e2e8f0',
          borderTopColor: 'var(--brand-primary)',
          animation: 'spin 0.75s linear infinite',
        }}
      />
      <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{label}</span>
    </div>
  );
}
