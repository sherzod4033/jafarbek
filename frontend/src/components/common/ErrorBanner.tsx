interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps): JSX.Element {
  return (
    <div
      role="alert"
      style={{
        border: '1px solid #fecaca',
        background: '#fff7f7',
        padding: '10px 12px',
        borderRadius: 10,
        fontSize: 14,
        display: 'grid',
        gap: 3
      }}
    >
      <strong style={{ color: '#991b1b' }}>Ошибка запроса</strong>
      <span style={{ color: '#7f1d1d' }}>{message}</span>
    </div>
  );
}
