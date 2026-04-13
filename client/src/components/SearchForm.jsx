import React from 'react';

const STATES = [
  ['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],
  ['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['DC','Washington D.C.'],['FL','Florida'],
  ['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],
  ['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],
  ['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],
  ['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],
  ['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],
  ['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],
  ['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],
  ['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],
  ['WY','Wyoming'],
];

const s = {
  form: {
    background: 'var(--card)',
    borderRadius: 'var(--radius)',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow)',
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxWidth: '860px',
    margin: '0 auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    columnGap: '16px',
    rowGap: '8px',
  },
  label: {
    fontWeight: 600,
    fontSize: '11px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    alignSelf: 'end',
  },
  inputRow: {
    display: 'flex',
    gap: '8px',
    minWidth: 0,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '15px',
    color: 'var(--text)',
    background: 'var(--bg)',
    outline: 'none',
  },
  select: {
    width: '150px',
    flexShrink: 0,
    padding: '10px 6px',
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    color: 'var(--text)',
    background: 'var(--bg)',
    outline: 'none',
    cursor: 'pointer',
  },
  vs: {
    fontWeight: 700,
    fontSize: '13px',
    color: 'var(--text-muted)',
    textAlign: 'center',
    alignSelf: 'center',
    letterSpacing: '0.05em',
  },
  button: {
    alignSelf: 'center',
    padding: '11px 36px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '14px',
    fontWeight: 600,
    letterSpacing: '0.02em',
  },
};

function CityInputs({ value, onChange }) {
  return (
    <div style={s.inputRow}>
      <input
        style={s.input}
        placeholder="e.g. Austin"
        value={value.city}
        onChange={e => onChange({ ...value, city: e.target.value })}
        required
      />
      <select
        style={s.select}
        value={value.state}
        onChange={e => onChange({ ...value, state: e.target.value })}
      >
        {STATES.map(([abbr, name]) => (
          <option key={abbr} value={abbr}>{name}</option>
        ))}
      </select>
    </div>
  );
}

export default function SearchForm({ onCompare, loading }) {
  const [city1, setCity1] = React.useState({ city: '', state: 'CA' });
  const [city2, setCity2] = React.useState({ city: '', state: 'TX' });

  function handleSubmit(e) {
    e.preventDefault();
    if (!city1.city.trim() || !city2.city.trim()) return;
    onCompare(city1, city2);
  }

  return (
    <form style={s.form} onSubmit={handleSubmit}>
      <div style={s.grid}>
        <span style={s.label}>City A</span>
        <span />
        <span style={s.label}>City B</span>

        <CityInputs value={city1} onChange={setCity1} />
        <div style={s.vs}>VS</div>
        <CityInputs value={city2} onChange={setCity2} />
      </div>
      <button type="submit" style={s.button} disabled={loading}>
        {loading ? 'Loading…' : 'Compare Cities'}
      </button>
    </form>
  );
}
