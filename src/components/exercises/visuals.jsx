// Supports visuels des exercices (SVG locaux, sans dépendance).

export function InteractiveClock({ h, m, size = 220 }) {
  const c = 100;
  const minuteAngle = (m / 60) * 360;
  const hourAngle = ((h % 12) / 12) * 360 + (m / 60) * 30;
  const hand = (angle, len) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x2: c + len * Math.cos(rad), y2: c + len * Math.sin(rad) };
  };
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Horloge à aiguilles">
      <circle cx={c} cy={c} r="94" fill="#fff" stroke="#25324A" stroke-width="6" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 - 90) * (Math.PI / 180);
        const r1 = i % 5 === 0 ? 80 : 86;
        return <line key={i} x1={c + r1 * Math.cos(a)} y1={c + r1 * Math.sin(a)} x2={c + 90 * Math.cos(a)} y2={c + 90 * Math.sin(a)} stroke="#25324A" stroke-width={i % 5 === 0 ? 3 : 1} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const a = (n * 30 - 90) * (Math.PI / 180);
        return <text key={n} x={c + 66 * Math.cos(a)} y={c + 66 * Math.sin(a) + 7} text-anchor="middle" font-size="20" font-weight="800" fill="#25324A">{n}</text>;
      })}
      <line x1={c} y1={c} {...hand(hourAngle, 44)} stroke="#25324A" stroke-width="9" stroke-linecap="round" />
      <line x1={c} y1={c} {...hand(minuteAngle, 72)} stroke="#3979D9" stroke-width="6" stroke-linecap="round" />
      <circle cx={c} cy={c} r="7" fill="#FFC857" stroke="#25324A" stroke-width="2" />
    </svg>
  );
}

export function FractionVisualizer({ shape, parts, shaded, size = 200 }) {
  if (shape === 'bar') {
    const w = 280 / parts;
    return (
      <svg width={size * 1.5} height={size / 2.5} viewBox="0 0 300 80" role="img" aria-label={`Bande partagée en ${parts} parts égales, ${shaded} coloriée(s)`}>
        {Array.from({ length: parts }, (_, i) => (
          <rect key={i} x={10 + i * w} y="10" width={w} height="60" fill={i < shaded ? '#3979D9' : '#fff'} stroke="#25324A" stroke-width="3" />
        ))}
      </svg>
    );
  }
  const c = 100;
  const r = 85;
  const slice = (i) => {
    const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2;
    const large = 1 / parts > 0.5 ? 1 : 0;
    return `M${c},${c} L${c + r * Math.cos(a0)},${c + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${c + r * Math.cos(a1)},${c + r * Math.sin(a1)} Z`;
  };
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={`Disque partagé en ${parts} parts égales, ${shaded} coloriée(s)`}>
      {Array.from({ length: parts }, (_, i) => (
        <path key={i} d={slice(i)} fill={i < shaded ? '#3979D9' : '#fff'} stroke="#25324A" stroke-width="3" />
      ))}
    </svg>
  );
}

export function ColumnOperation({ a, b, op }) {
  const width = Math.max(String(a).length, String(b).length) + 1;
  const pad = (n) => String(n).padStart(width, ' ').split('');
  const cell = { width: '1.1em', textAlign: 'center', display: 'inline-block' };
  return (
    <div role="img" aria-label={`${a} ${op === '+' ? 'plus' : 'moins'} ${b}, opération posée`}
      style={{ fontSize: '40px', fontWeight: 800, fontFamily: 'ui-monospace, monospace', lineHeight: 1.25, background: '#fff', padding: '8px 20px', borderRadius: '14px', border: '2px solid #e3e6f0' }}>
      <div>{pad(a).map((d, i) => <span key={i} style={cell}>{d}</span>)}</div>
      <div>
        {pad(b).map((d, i) => <span key={i} style={cell}>{i === 0 ? op : d}</span>)}
      </div>
      <div style={{ borderTop: '4px solid #25324A', marginTop: '4px', height: '8px' }} />
    </div>
  );
}

export function MoneyVisual({ items }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', alignItems: 'center' }} role="img"
      aria-label={`Argent : ${items.map((v) => `${v} euros`).join(', ')}`}>
      {items.map((v, i) =>
        v >= 5 ? (
          <svg key={i} width="110" height="60" viewBox="0 0 110 60" aria-hidden="true">
            <rect x="2" y="2" width="106" height="56" rx="8" fill={{ 5: '#cfd8dc', 10: '#f4c7b8', 20: '#c5d7f2', 50: '#f6dfa4' }[v]} stroke="#25324A" stroke-width="2.5" />
            <rect x="10" y="10" width="90" height="40" rx="6" fill="none" stroke="#25324A" stroke-width="1" stroke-dasharray="4 3" />
            <text x="55" y="40" text-anchor="middle" font-size="24" font-weight="800" fill="#25324A">{v} €</text>
          </svg>
        ) : (
          <svg key={i} width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="29" fill={v === 2 ? '#e6e6e6' : '#f3d27a'} stroke="#25324A" stroke-width="2.5" />
            <circle cx="32" cy="32" r="19" fill={v === 2 ? '#f3d27a' : '#e6e6e6'} stroke="#25324A" stroke-width="1.5" />
            <text x="32" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#25324A">{v} €</text>
          </svg>
        ),
      )}
    </div>
  );
}

export function ShapeVisual({ shape, rotation = 0, size = 200 }) {
  const common = { fill: '#DCEFFF', stroke: '#25324A', 'stroke-width': 5 };
  const el = {
    square: <rect x="45" y="45" width="110" height="110" {...common} />,
    rectangle: <rect x="20" y="60" width="160" height="80" {...common} />,
    triangle: <polygon points="100,25 180,170 20,170" {...common} />,
    circle: <circle cx="100" cy="100" r="75" {...common} />,
  }[shape];
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Figure géométrique">
      <g transform={`rotate(${rotation} 100 100)`}>{el}</g>
    </svg>
  );
}

export function ExerciseVisual({ visual }) {
  if (!visual) return null;
  const v = {
    clock: () => <InteractiveClock h={visual.h} m={visual.m} />,
    fraction: () => <FractionVisualizer {...visual} />,
    column: () => <ColumnOperation {...visual} />,
    money: () => <MoneyVisual items={visual.items} />,
    shape: () => <ShapeVisual shape={visual.shape} rotation={visual.rotation} />,
  }[visual.kind];
  return v ? <div class="visual">{v()}</div> : null;
}
