interface EmptyStateProps {
  title: string;
  description?: string;
  ctaTitle?: string;
  ctaHint?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, ctaTitle, ctaHint, actionLabel, onAction }: EmptyStateProps): JSX.Element {
  return (
    <div
      style={{
        border: '1px dashed #cbd5e1',
        borderRadius: 12,
        padding: 18,
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)'
      }}
    >
      <strong style={{ display: 'inline-block', marginBottom: 6, color: '#0f172a' }}>{title}</strong>
      {description ? <p className="muted" style={{ margin: 0 }}>{description}</p> : null}
      {actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          style={{
            marginTop: 14,
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            borderRadius: 8,
            padding: '7px 10px',
            cursor: 'pointer'
          }}
        >
          {actionLabel}
        </button>
      ) : null}
      {ctaTitle ? (
        <div
          style={{
            marginTop: 14,
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            background: '#ffffff'
          }}
        >
          <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{ctaTitle}</div>
          {ctaHint ? <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>{ctaHint}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
