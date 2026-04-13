import React from 'react';

function InfoTooltip({ text }) {
  const [visible, setVisible] = React.useState(false);

  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: '5px' }}>
      <span
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        style={{
          width: '13px',
          height: '13px',
          borderRadius: '50%',
          border: '1.5px solid var(--border)',
          color: 'var(--text-muted)',
          fontSize: '9px',
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'default',
          flexShrink: 0,
          userSelect: 'none',
          lineHeight: 1,
        }}
      >
        i
      </span>
      {visible && (
        <span style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#1C1917',
          color: '#F5F5F4',
          fontSize: '11px',
          lineHeight: '1.5',
          padding: '8px 11px',
          borderRadius: '6px',
          width: '230px',
          zIndex: 100,
          pointerEvents: 'none',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          whiteSpace: 'normal',
        }}>
          {text}
          <span style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            borderTop: '5px solid #1C1917',
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
          }} />
        </span>
      )}
    </span>
  );
}

const s = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  labelRow: {
    display: 'flex',
    alignItems: 'center',
  },
  label: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
  },
  value: (isBetter) => ({
    fontSize: '18px',
    fontWeight: 700,
    color: isBetter ? 'var(--good)' : 'var(--text)',
    lineHeight: 1,
  }),
  track: {
    height: '3px',
    background: 'var(--border)',
    borderRadius: '0 2px 2px 0',
    overflow: 'hidden',
  },
  fill: (pct, isBetter) => ({
    height: '100%',
    width: `${pct}%`,
    background: isBetter ? 'var(--good)' : '#C4C3BB',
    transition: 'width 0.5s ease',
  }),
};

export default function MetricBar({ label, formattedValue, score, isBetter, tooltip }) {
  return (
    <div style={s.wrapper}>
      <div style={s.labelRow}>
        <span style={s.label}>{label}</span>
        {tooltip && <InfoTooltip text={tooltip} />}
      </div>
      <span style={s.value(isBetter)}>{formattedValue ?? 'N/A'}</span>
      {score != null && (
        <div style={s.track}>
          <div style={s.fill(score, isBetter)} />
        </div>
      )}
    </div>
  );
}
