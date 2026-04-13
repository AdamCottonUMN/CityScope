const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '48px 24px',
    color: 'var(--text-muted)',
    fontSize: '14px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid var(--border)',
    borderTop: '3px solid var(--primary)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
};

const keyframes = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export default function LoadingSpinner({ label = 'Fetching city data…' }) {
  return (
    <>
      <style>{keyframes}</style>
      <div style={styles.wrapper}>
        <div style={styles.spinner} />
        <span>{label}</span>
      </div>
    </>
  );
}
