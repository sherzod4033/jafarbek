interface LoadingProps {
  label?: string;
}

export function Loading({ label = 'Загрузка...' }: LoadingProps): JSX.Element {
  return (
    <div
      className="muted"
      role="status"
      aria-live="polite"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 10px',
        border: '1px solid #e2e8f0',
        borderRadius: 8,
        background: '#f8fafc'
      }}
    >
      <span
        aria-hidden="true"
        style={{ width: 8, height: 8, borderRadius: '50%', background: '#64748b', display: 'inline-block' }}
      />
      <span>{label}</span>
    </div>
  );
}
