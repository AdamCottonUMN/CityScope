import MetricBar from './MetricBar.jsx';

function scoreColor(score) {
  if (score >= 65) return 'var(--good)';
  if (score >= 40) return '#B07B2A';
  return 'var(--bad)';
}

function fmt(n, type) {
  if (n == null) return 'N/A';
  if (type === 'currency') return `$${n.toLocaleString()}`;
  if (type === 'rent')     return `$${n.toLocaleString()}/mo`;
  if (type === 'pct')      return `${n}%`;
  if (type === 'pop')      return n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
    ? `${(n / 1_000).toFixed(0)}K`
    : n.toString();
  return n;
}

export default function CityCard({ data, betterMetrics, isWinner }) {
  const { name, state, metrics, score } = data;

  return (
    <div style={{
      background: 'var(--card)',
      borderRadius: 'var(--radius)',
      border: '1px solid var(--border)',
      borderLeft: isWinner ? '4px solid var(--good)' : '1px solid var(--border)',
      boxShadow: 'var(--shadow)',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      flex: 1,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.3px', lineHeight: 1.1 }}>
            {name}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '3px' }}>
            {state}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '42px', fontWeight: 800, color: scoreColor(score.total), lineHeight: 1 }}>
            {score.total}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            score
          </div>
        </div>
      </div>

      <div style={{ height: '1px', background: 'var(--border)' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <MetricBar
          label="Median Household Income"
          formattedValue={fmt(metrics.income, 'currency')}
          score={score.breakdown.income}
          isBetter={betterMetrics.income}
        />
        <MetricBar
          label="Median Rent"
          formattedValue={fmt(metrics.rent, 'rent')}
          score={score.breakdown.rent}
          isBetter={betterMetrics.rent}
        />
        {metrics.ownerCosts != null && (
          <MetricBar
            label="Median Owner Costs"
            formattedValue={fmt(metrics.ownerCosts, 'rent')}
            score={score.breakdown.ownerCosts}
            isBetter={betterMetrics.ownerCosts}
            tooltip="Median Selected Monthly Owner Costs (ACS B25088). Includes mortgage principal & interest, property taxes, homeowner's insurance, utilities, and condo/HOA fees. Weighted in the score based on city population - smaller cities favor this metric since they tend to have more homeowners."
          />
        )}
        <MetricBar
          label="Unemployment"
          formattedValue={fmt(metrics.unemployment, 'pct')}
          score={score.breakdown.unemployment}
          isBetter={betterMetrics.unemployment}
        />
        {metrics.lifeExpectancy != null && (
          <MetricBar
            label="Life Expectancy"
            formattedValue={`${metrics.lifeExpectancy.toFixed(1)} yrs`}
            score={score.breakdown.lifeExpectancy}
            isBetter={betterMetrics.lifeExpectancy}
          />
        )}
        {metrics.bachelorRate != null && (
          <MetricBar
            label="Bachelor's Degree+"
            formattedValue={`${metrics.bachelorRate}%`}
            score={score.breakdown.education}
            isBetter={betterMetrics.bachelorRate}
            tooltip="Share of residents 25+ with a bachelor's degree or higher (ACS B15003). Includes bachelor's, master's, professional, and doctoral degrees. Source: U.S. Census Bureau ACS 5-Year Estimates."
          />
        )}
        <MetricBar
          label="Population"
          formattedValue={fmt(metrics.population, 'pop')}
          score={null}
          isBetter={false}
        />
      </div>
    </div>
  );
}
