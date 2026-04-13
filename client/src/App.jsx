import React from 'react';
import SearchForm from './components/SearchForm.jsx';
import CityCard from './components/CityCard.jsx';
import InsightPanel from './components/InsightPanel.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';

function resolveBetterMetrics(c1, c2) {
  const le1 = c1.metrics.lifeExpectancy;
  const le2 = c2.metrics.lifeExpectancy;
  const ed1 = c1.metrics.bachelorRate;
  const ed2 = c2.metrics.bachelorRate;
  return {
    city1: {
      income:         c1.metrics.income       >= c2.metrics.income,
      rent:           c1.metrics.rent         <= c2.metrics.rent,
      ownerCosts:     c1.metrics.ownerCosts   <= c2.metrics.ownerCosts,
      unemployment:   c1.metrics.unemployment <= c2.metrics.unemployment,
      lifeExpectancy: le1 != null && le2 != null ? le1 >= le2 : false,
      bachelorRate:   ed1 != null && ed2 != null ? ed1 >= ed2 : false,
    },
    city2: {
      income:         c2.metrics.income       >= c1.metrics.income,
      rent:           c2.metrics.rent         <= c1.metrics.rent,
      ownerCosts:     c2.metrics.ownerCosts   <= c1.metrics.ownerCosts,
      unemployment:   c2.metrics.unemployment <= c1.metrics.unemployment,
      lifeExpectancy: le1 != null && le2 != null ? le2 >= le1 : false,
      bachelorRate:   ed1 != null && ed2 != null ? ed2 >= ed1 : false,
    },
  };
}

function generateInsights(c1, c2) {
  const insights = [];
  const pct = (a, b) => Math.round(Math.abs(a - b) / b * 100);

  // Income
  if (c1.metrics.income > c2.metrics.income * 1.05) {
    insights.push(`${c1.name} offers ${pct(c1.metrics.income, c2.metrics.income)}% higher median household income ($${c1.metrics.income.toLocaleString()} vs $${c2.metrics.income.toLocaleString()}).`);
  } else if (c2.metrics.income > c1.metrics.income * 1.05) {
    insights.push(`${c2.name} offers ${pct(c2.metrics.income, c1.metrics.income)}% higher median household income ($${c2.metrics.income.toLocaleString()} vs $${c1.metrics.income.toLocaleString()}).`);
  } else {
    insights.push(`Both cities have comparable median household incomes (~$${Math.round((c1.metrics.income + c2.metrics.income) / 2).toLocaleString()}).`);
  }

  // Rent
  if (c1.metrics.rent < c2.metrics.rent * 0.95) {
    insights.push(`${c1.name} is more affordable for renters - median rent is $${c1.metrics.rent}/mo vs $${c2.metrics.rent}/mo in ${c2.name}.`);
  } else if (c2.metrics.rent < c1.metrics.rent * 0.95) {
    insights.push(`${c2.name} is more affordable for renters - median rent is $${c2.metrics.rent}/mo vs $${c1.metrics.rent}/mo in ${c1.name}.`);
  } else {
    insights.push(`Rental costs are comparable in both cities (~$${Math.round((c1.metrics.rent + c2.metrics.rent) / 2)}/mo).`);
  }

  // Owner costs
  const oc1 = c1.metrics.ownerCosts, oc2 = c2.metrics.ownerCosts;
  if (oc1 != null && oc2 != null) {
    if (oc1 < oc2 * 0.95) {
      insights.push(`Homeownership is cheaper in ${c1.name} - median monthly owner costs are $${oc1.toLocaleString()} vs $${oc2.toLocaleString()} in ${c2.name}.`);
    } else if (oc2 < oc1 * 0.95) {
      insights.push(`Homeownership is cheaper in ${c2.name} - median monthly owner costs are $${oc2.toLocaleString()} vs $${oc1.toLocaleString()} in ${c1.name}.`);
    }
  }

  // Unemployment
  if (c1.metrics.unemployment != null && c2.metrics.unemployment != null) {
    if (c1.metrics.unemployment < c2.metrics.unemployment * 0.9) {
      insights.push(`${c1.name} has a tighter job market: ${c1.metrics.unemployment}% unemployment vs ${c2.metrics.unemployment}% in ${c2.name}.`);
    } else if (c2.metrics.unemployment < c1.metrics.unemployment * 0.9) {
      insights.push(`${c2.name} has a tighter job market: ${c2.metrics.unemployment}% unemployment vs ${c1.metrics.unemployment}% in ${c1.name}.`);
    } else {
      insights.push(`Both cities have comparable unemployment rates (${c1.metrics.unemployment}% vs ${c2.metrics.unemployment}%).`);
    }
  }

  // Education
  const ed1 = c1.metrics.bachelorRate, ed2 = c2.metrics.bachelorRate;
  if (ed1 != null && ed2 != null) {
    if (ed1 > ed2 + 3) {
      insights.push(`${c1.name} has a higher share of college-educated residents - ${ed1}% hold a bachelor's degree or higher vs ${ed2}% in ${c2.name}.`);
    } else if (ed2 > ed1 + 3) {
      insights.push(`${c2.name} has a higher share of college-educated residents - ${ed2}% hold a bachelor's degree or higher vs ${ed1}% in ${c1.name}.`);
    } else {
      insights.push(`Both cities have similar educational attainment (~${((ed1 + ed2) / 2).toFixed(1)}% with a bachelor's degree or higher).`);
    }
  }

  // Overall
  const diff = c1.score.total - c2.score.total;
  if (diff > 10) {
    insights.push(`Overall, ${c1.name} scores notably higher (${c1.score.total} vs ${c2.score.total}), offering a stronger balance across all measured factors.`);
  } else if (diff < -10) {
    insights.push(`Overall, ${c2.name} scores notably higher (${c2.score.total} vs ${c1.score.total}), offering a stronger balance across all measured factors.`);
  } else {
    insights.push(`The cities are closely matched overall (${c1.score.total} vs ${c2.score.total}). Your decision may come down to lifestyle factors and personal priorities.`);
  }

  return insights;
}

const s = {
  page: {
    minHeight: '100vh',
    paddingBottom: '60px',
  },
  header: {
    background: 'var(--card)',
    borderBottom: '1px solid var(--border)',
    padding: '18px 24px',
    display: 'flex',
    alignItems: 'baseline',
    gap: '12px',
  },
  logo: {
    fontSize: '22px',
    fontWeight: 800,
    letterSpacing: '-0.4px',
    color: 'var(--text)',
  },
  tagline: {
    fontSize: '13px',
    color: 'var(--text-muted)',
  },
  container: {
    maxWidth: '960px',
    margin: '0 auto',
    padding: '32px 20px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  error: {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: 'var(--radius-sm)',
    padding: '12px 16px',
    color: '#B91C1C',
    fontSize: '14px',
  },
  comparison: {
    display: 'flex',
    gap: '0',
    alignItems: 'stretch',
  },
  vsDivider: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '48px',
    position: 'relative',
  },
  vsLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: '1px',
    background: 'var(--border)',
  },
  vsText: {
    position: 'relative',
    background: 'var(--bg)',
    padding: '4px 0',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    letterSpacing: '0.08em',
  },
};

export default function App() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [results, setResults] = React.useState(null);

  async function handleCompare(city1Input, city2Input) {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch('/api/cities/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city1: city1Input, city2: city2Input }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? 'Something went wrong. Please try again.');
      }

      const insights = generateInsights(data.city1, data.city2);
      setResults({ ...data, insights });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const better = results ? resolveBetterMetrics(results.city1, results.city2) : null;
  const winner =
    results && Math.abs(results.city1.score.total - results.city2.score.total) > 5
      ? results.city1.score.total > results.city2.score.total ? 'city1' : 'city2'
      : null;

  return (
    <div style={s.page}>
      <header style={s.header}>
        <span style={s.logo}>CityScope</span>
        <span style={s.tagline}>Compare U.S. cities with real government data</span>
      </header>

      <div style={s.container}>
        <SearchForm onCompare={handleCompare} loading={loading} />

        {loading && <LoadingSpinner />}

        {error && (
          <div style={s.error}>{error}</div>
        )}

        {results && (
          <>
            <div style={s.comparison}>
              <CityCard
                data={results.city1}
                betterMetrics={better.city1}
                isWinner={winner === 'city1'}
              />
              <div style={s.vsDivider}>
                <div style={s.vsLine} />
                <span style={s.vsText}>vs</span>
              </div>
              <CityCard
                data={results.city2}
                betterMetrics={better.city2}
                isWinner={winner === 'city2'}
              />
            </div>
            <InsightPanel insights={results.insights} />
          </>
        )}
      </div>
    </div>
  );
}
