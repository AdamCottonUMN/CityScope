const RANGES = {
  income:         { min: 25_000, max: 130_000 },
  rent:           { min: 500,    max: 3_000   },
  ownerCosts:     { min: 800,    max: 5_000   },
  unemployment:   { min: 2,      max: 15      },
  lifeExpectancy: { min: 70,     max: 85      },
  bachelorRate:   { min: 10,     max: 60      },
};

function normalize(value, min, max, higherIsBetter) {
  const clamped = Math.max(min, Math.min(max, value));
  const raw = (clamped - min) / (max - min);
  return Math.round((higherIsBetter ? raw : 1 - raw) * 100);
}

function housingFractions(population) {
  const t = Math.max(0, Math.min(1, ((population ?? 50_000) - 50_000) / (1_000_000 - 50_000)));
  const rentFrac = 0.35 + t * 0.30;
  return { rentFrac, ownerFrac: 1 - rentFrac };
}

export function computeScore(metrics) {
  const { income, rent, ownerCosts, unemployment, lifeExpectancy, bachelorRate, population } = metrics;

  const incomeScore       = normalize(income,       RANGES.income.min,       RANGES.income.max,       true);
  const rentScore         = normalize(rent,         RANGES.rent.min,         RANGES.rent.max,         false);
  const ownerScore        = ownerCosts    != null ? normalize(ownerCosts,    RANGES.ownerCosts.min,    RANGES.ownerCosts.max,    false) : null;
  const unemploymentScore = normalize(unemployment, RANGES.unemployment.min, RANGES.unemployment.max, false);
  const lifeExpScore      = lifeExpectancy != null ? normalize(lifeExpectancy, RANGES.lifeExpectancy.min, RANGES.lifeExpectancy.max, true) : null;
  const educationScore    = bachelorRate  != null ? normalize(bachelorRate,  RANGES.bachelorRate.min,  RANGES.bachelorRate.max,  true) : null;

  const { rentFrac, ownerFrac } = housingFractions(population);
  const HOUSING = 0.25;

  const components = [
    { score: incomeScore,       weight: 0.28           },
    { score: rentScore,         weight: HOUSING * rentFrac },
    { score: ownerScore,        weight: HOUSING * ownerFrac },
    { score: unemploymentScore, weight: 0.20           },
    { score: lifeExpScore,      weight: 0.12           },
    { score: educationScore,    weight: 0.15           },
  ].filter(c => c.score != null);

  const totalWeight = components.reduce((s, c) => s + c.weight, 0);
  const total = Math.round(
    components.reduce((s, c) => s + c.score * (c.weight / totalWeight), 0)
  );

  return {
    total,
    breakdown: { income: incomeScore, rent: rentScore, ownerCosts: ownerScore, unemployment: unemploymentScore, lifeExpectancy: lifeExpScore, education: educationScore },
  };
}

export function generateInsights(city1, city2) {
  const insights = [];
  const pct = (a, b) => Math.round(Math.abs(a - b) / b * 100);

  if (city1.metrics.income > city2.metrics.income * 1.05) {
    insights.push(`${city1.name} offers ${pct(city1.metrics.income, city2.metrics.income)}% higher median household income ($${city1.metrics.income.toLocaleString()} vs $${city2.metrics.income.toLocaleString()}).`);
  } else if (city2.metrics.income > city1.metrics.income * 1.05) {
    insights.push(`${city2.name} offers ${pct(city2.metrics.income, city1.metrics.income)}% higher median household income ($${city2.metrics.income.toLocaleString()} vs $${city1.metrics.income.toLocaleString()}).`);
  } else {
    insights.push(`Both cities have similar median household incomes (~$${Math.round((city1.metrics.income + city2.metrics.income) / 2).toLocaleString()}).`);
  }

  if (city1.metrics.rent < city2.metrics.rent * 0.95) {
    insights.push(`${city1.name} is more affordable for renters - median rent is $${city1.metrics.rent}/mo vs $${city2.metrics.rent}/mo in ${city2.name}.`);
  } else if (city2.metrics.rent < city1.metrics.rent * 0.95) {
    insights.push(`${city2.name} is more affordable for renters - median rent is $${city2.metrics.rent}/mo vs $${city1.metrics.rent}/mo in ${city1.name}.`);
  } else {
    insights.push(`Rental costs are comparable in both cities (~$${Math.round((city1.metrics.rent + city2.metrics.rent) / 2)}/mo).`);
  }

  const oc1 = city1.metrics.ownerCosts, oc2 = city2.metrics.ownerCosts;
  if (oc1 != null && oc2 != null) {
    if (oc1 < oc2 * 0.95) {
      insights.push(`Homeownership is cheaper in ${city1.name} - median monthly owner costs are $${oc1.toLocaleString()} vs $${oc2.toLocaleString()} in ${city2.name}.`);
    } else if (oc2 < oc1 * 0.95) {
      insights.push(`Homeownership is cheaper in ${city2.name} - median monthly owner costs are $${oc2.toLocaleString()} vs $${oc1.toLocaleString()} in ${city1.name}.`);
    }
  }

  if (city1.metrics.unemployment < city2.metrics.unemployment * 0.9) {
    insights.push(`${city1.name} has a tighter job market with ${city1.metrics.unemployment}% unemployment vs ${city2.metrics.unemployment}% in ${city2.name}.`);
  } else if (city2.metrics.unemployment < city1.metrics.unemployment * 0.9) {
    insights.push(`${city2.name} has a tighter job market with ${city2.metrics.unemployment}% unemployment vs ${city1.metrics.unemployment}% in ${city1.name}.`);
  } else {
    insights.push(`Both cities have comparable unemployment rates (${city1.metrics.unemployment}% vs ${city2.metrics.unemployment}%).`);
  }

  const le1 = city1.metrics.lifeExpectancy, le2 = city2.metrics.lifeExpectancy;
  if (le1 != null && le2 != null) {
    if (le1 > le2 + 0.5) {
      insights.push(`Residents in ${city1.name}'s county live an average of ${le1} years vs ${le2} years in ${city2.name}'s county (county-level NCHS estimate).`);
    } else if (le2 > le1 + 0.5) {
      insights.push(`Residents in ${city2.name}'s county live an average of ${le2} years vs ${le1} years in ${city1.name}'s county (county-level NCHS estimate).`);
    } else {
      insights.push(`Both counties have similar life expectancy estimates (~${((le1 + le2) / 2).toFixed(1)} years, per NCHS data).`);
    }
  }

  const ed1 = city1.metrics.bachelorRate, ed2 = city2.metrics.bachelorRate;
  if (ed1 != null && ed2 != null) {
    if (ed1 > ed2 + 3) {
      insights.push(`${city1.name} has a higher share of college-educated residents - ${ed1}% hold a bachelor's degree or higher vs ${ed2}% in ${city2.name}.`);
    } else if (ed2 > ed1 + 3) {
      insights.push(`${city2.name} has a higher share of college-educated residents - ${ed2}% hold a bachelor's degree or higher vs ${ed1}% in ${city1.name}.`);
    } else {
      insights.push(`Both cities have similar educational attainment (~${((ed1 + ed2) / 2).toFixed(1)}% with a bachelor's degree or higher).`);
    }
  }

  const diff = city1.score.total - city2.score.total;
  if (diff > 10) {
    insights.push(`Overall, ${city1.name} scores notably higher (${city1.score.total} vs ${city2.score.total}), offering a stronger balance across all measured factors.`);
  } else if (diff < -10) {
    insights.push(`Overall, ${city2.name} scores notably higher (${city2.score.total} vs ${city1.score.total}), offering a stronger balance across all measured factors.`);
  } else {
    insights.push(`The cities are closely matched overall (${city1.score.total} vs ${city2.score.total}). Your choice may come down to lifestyle and personal priorities.`);
  }

  return insights;
}
