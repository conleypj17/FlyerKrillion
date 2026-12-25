import { LEVELS, levelOf } from '../levels.js';

const NAVY = '#0B2A5B';

// How today's finished rounds are spread out, with your score marked
export function StandingChart({ standing, total }) {
  const { bins, binSize } = standing;
  const W = 760, H = 200, L = 20, R = 20, T = 28, B = 40;
  const span = bins.length * binSize;
  const peak = Math.max(...bins, 1);
  const x = v => L + (v / span) * (W - L - R);
  const y = c => T + (1 - c / peak) * (H - T - B);
  const pts = bins.map((c, i) => [x((i + 0.5) * binSize), y(c)]);
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join('');
  const area = `${line}L${pts.at(-1)[0]},${H - B}L${pts[0][0]},${H - B}Z`;
  const me = x(Math.min(total, span));
  const anchor = me < 50 ? 'start' : me > W - 50 ? 'end' : 'middle';
  const ticks = Array.from({ length: span / 1000 + 1 }, (_, k) => k * 1000);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="How today’s round scores are spread out">
      <path d={area} fill="#5A9BD4" opacity=".35" />
      <path d={line} fill="none" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke={NAVY} strokeWidth="2" />
      <line x1={me} x2={me} y1={T - 8} y2={H - B} stroke="#C8102E" strokeWidth="3" strokeDasharray="6 4" />
      <text x={me} y={T - 12} textAnchor={anchor} fill="#C8102E" style={{ fill: '#C8102E', fontWeight: 700 }}>You</text>
      {ticks.map(v => (
        <text key={v} x={x(v)} y={H - 22} textAnchor="middle">{v === 0 ? '0' : `${v / 1000}k`}</text>
      ))}
      <text x={W / 2} y={H - 6} textAnchor="middle">Round score (ft)</text>
    </svg>
  );
}

// Every possible answer for each question, plotted by how high it flies
export function AltitudeChart({ questions }) {
  const n = questions.length;
  const W = 760, H = 440, L = 170, R = 16, T = 12, B = 36;
  const plotW = W - L - R, plotH = H - T - B;
  const colW = plotW / n;
  const MAXY = 1100; // a little room above the top level
  const y = alt => T + (1 - alt / MAXY) * plotH;
  const last = LEVELS.length - 1;

  const dots = questions.flatMap((q, qi) => {
    const seen = {};
    return q.answers.map(a => {
      const k = (seen[a.altitude] = (seen[a.altitude] ?? -1) + 1); // fan out answers at the same height
      return {
        key: `${qi}-${a.text}`,
        cx: L + colW * (qi + 0.5) + ((k % 7) - 3) * 8,
        cy: y(a.altitude) - Math.floor(k / 7) * 8,
        color: LEVELS[levelOf(a.altitude)].color,
        mine: a.text === q.yourAnswer,
        text: a.text
      };
    });
  }).sort((a, b) => a.mine - b.mine); // your answers are drawn on top

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Every answer plotted by altitude">
      {LEVELS.slice(1).map((l, k) => {
        const i = k + 1;
        const top = y(i === last ? MAXY : (l.value + LEVELS[i + 1].value) / 2);
        const bottom = y(i === 1 ? 0 : (LEVELS[i - 1].value + l.value) / 2);
        const mid = (top + bottom) / 2;
        return (
          <g key={l.name}>
            <rect x={L} y={top} width={plotW} height={bottom - top} fill={l.color} opacity=".22" />
            <rect x="6" y={mid - 7} width="14" height="14" rx="3" fill={l.color} stroke={NAVY} strokeWidth="1.5" />
            <text x="28" y={mid + 4.5}>{l.name}</text>
          </g>
        );
      })}
      {questions.map((q, qi) => (
        <text key={q.text} x={L + colW * (qi + 0.5)} y={H - 12} textAnchor="middle" style={{ fontWeight: 700 }}>{qi + 1}</text>
      ))}
      {dots.map(d => (
        <circle key={d.key} cx={d.cx} cy={d.cy} r={d.mine ? 9 : 4.5} fill={d.color}
          stroke={NAVY} strokeWidth={d.mine ? 3 : 1}><title>{d.text}</title></circle>
      ))}
    </svg>
  );
}
