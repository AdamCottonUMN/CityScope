# CityScope

Compare two U.S. cities side by side using real government data. Enter any two cities and get a breakdown of income, housing costs, unemployment, life expectancy, and educational attainment - plus an overall score and written analysis.

## Data sources

- **U.S. Census Bureau ACS 5-Year Estimates (2022)** - income, rent, owner costs, unemployment, education
- **USALEEP / NCHS** - life expectancy averaged across census tracts in each city's county

## How to use

**Prerequisites:** Node.js 18+

**1. Install dependencies**

```bash
cd server && npm install
cd ../client && npm install
```

**2. Start the server**

```bash
cd server && npm run dev
```

**3. Start the client** (in a separate terminal)

```bash
cd client && npm run dev
```

**4. Open** `http://localhost:5173` in your browser

Type a city name, pick a state, do the same for a second city, and click **Compare Cities**. Results usually load in a few seconds - life expectancy takes the longest since it requires a geocoding step.

## Optional API key

The Census API works without a key but is rate-limited to 500 requests/day per IP. For heavier use, get a free key at [api.census.gov/data/key_signup.html](https://api.census.gov/data/key_signup.html) and add it to `server/.env`:

```
CENSUS_API_KEY=your_key_here
```

## Scoring

Each city receives a 0-100 score weighted across all available metrics:

| Metric | Weight |
|---|---|
| Median household income | 28% |
| Housing costs (rent + owner costs) | 25% |
| Unemployment rate | 20% |
| Educational attainment | 15% |
| Life expectancy | 12% |

Housing weight is split between rent and owner costs based on city population - larger cities lean toward rent, smaller cities toward owner costs. If a metric is unavailable for a city, it is excluded and the remaining weights are scaled up proportionally.
