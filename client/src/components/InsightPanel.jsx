export default function InsightPanel({ insights }) {
  if (!insights?.length) return null;

  return (
    <div style={{
      background: 'var(--card)',
      borderRadius: 'var(--radius)',
      border: '1px solid var(--border)',
      boxShadow: 'var(--shadow)',
      padding: '24px 28px',
      maxWidth: '860px',
      margin: '0 auto',
    }}>
      <div style={{
        fontSize: '11px',
        fontWeight: 600,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginBottom: '16px',
      }}>
        Analysis
      </div>

      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {insights.map((text, i) => (
          <li key={i} style={{ display: 'flex', gap: '12px', fontSize: '14px', lineHeight: 1.6 }}>
            <span style={{ color: 'var(--good)', fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>—</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <p style={{
        marginTop: '20px',
        fontSize: '11px',
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border)',
        paddingTop: '12px',
      }}>
        Economic and education data: U.S. Census Bureau ACS 5-Year Estimates (2022). Life expectancy: USALEEP (NCHS/Census Bureau collaboration), averaged across census tracts. Score weights: income 28%, housing costs 25% (rent/owner split scales with population), unemployment 20%, education 15%, life expectancy 12%. Missing metrics are excluded and remaining weights re-normalized.
      </p>
    </div>
  );
}
