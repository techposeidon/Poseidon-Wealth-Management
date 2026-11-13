import { useState } from 'react';
import { COMPANY_COLORS } from './chartColors';

const INK = {
  primary: '#191919',
  secondary: '#52514e',
  muted: '#8a8984',
  grid: '#E9E9E3',
  axis: '#C9C9C0',
  hover: '#F6F6F2',
};

const WIDTH = 720;
const SHORT_LABELS = { roe: 'ROE' };

const formatPoints = (value) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}`;

// Split long ratio names over two lines so the axis labels fit their band.
const labelLines = (row) => {
  const text = SHORT_LABELS[row.metric] || row.label || row.metric;
  if (text.length <= 12 || !text.includes(' ')) return [text];
  const middle = text.length / 2;
  const splitAt = [...text.matchAll(/ /g)]
    .map((match) => match.index)
    .reduce((best, index) => (Math.abs(index - middle) < Math.abs(best - middle) ? index : best));
  return [text.slice(0, splitAt), text.slice(splitAt + 1)];
};

// Bar with a rounded data end; the end on the baseline stays square.
const barPath = (x, y, width, height, growsUp) => {
  const r = Math.min(4, width / 2, height);
  if (growsUp) {
    return `M${x},${y + height} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${y + height} Z`;
  }
  return `M${x},${y} V${y + height - r} Q${x},${y + height} ${x + r},${y + height} H${x + width - r} Q${x + width},${y + height} ${x + width},${y + height - r} V${y} Z`;
};

const Legend = ({ items }) => (
  <div className="flex flex-wrap gap-x-5 gap-y-1 mb-3">
    {items.map((item) => (
      <span key={item.label} className="inline-flex items-center gap-2 text-xs text-[#52514e]">
        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
        {item.label}
      </span>
    ))}
  </div>
);

// Tooltips sit beside the hovered ratio, inside the plot: the horizontal scroll wrapper clips
// anything drawn above or below the chart.
const besideBand = (index, count, band, left) => (
  index < count / 2
    ? { x: left + band * (index + 1), side: 'right' }
    : { x: left + band * index, side: 'left' }
);

const Tooltip = ({ tip }) => {
  if (!tip) return null;
  return (
    <div
      className="absolute z-10 pointer-events-none bg-white border border-[#191919]/10 rounded-lg shadow-lg px-3 py-2 text-xs min-w-[150px]"
      style={{
        left: `${(tip.x / WIDTH) * 100}%`,
        top: `${(tip.y / tip.height) * 100}%`,
        transform: tip.side === 'right' ? 'translateX(8px)' : 'translateX(calc(-100% - 8px))',
      }}
    >
      <p className="text-[#52514e] mb-1">{tip.title}</p>
      {tip.lines.map((line) => (
        <p key={line.label} className="flex items-center gap-2 whitespace-nowrap">
          {line.color && <span className="w-3 h-0.5 rounded-full shrink-0" style={{ backgroundColor: line.color }} />}
          <span className="font-semibold text-[#191919] tabular-nums">{line.value}</span>
          <span className="text-[#52514e]">{line.label}</span>
        </p>
      ))}
    </div>
  );
};

const XLabels = ({ rows, band, left, top }) =>
  rows.map((row, i) => (
    <text key={row.metric} x={left + band * (i + 0.5)} y={top} textAnchor="middle" fontSize="11" fill={INK.secondary}>
      {labelLines(row).map((line, n) => (
        <tspan key={n} x={left + band * (i + 0.5)} dy={n === 0 ? 0 : 14}>{line}</tspan>
      ))}
    </text>
  ));

// Transparent full-height target per ratio: hover or keyboard focus shows that ratio's tooltip.
const HitTargets = ({ rows, band, left, top, height, ariaLabel, onActivate, onDeactivate }) =>
  rows.map((row, i) => (
    <rect
      key={row.metric}
      x={left + band * i}
      y={top}
      width={band}
      height={height}
      fill="transparent"
      tabIndex={0}
      role="img"
      aria-label={ariaLabel(row)}
      className="focus:outline-none cursor-default"
      onMouseEnter={() => onActivate(i)}
      onMouseLeave={onDeactivate}
      onFocus={() => onActivate(i)}
      onBlur={onDeactivate}
    />
  ));

// ============ CHART 1: NORMALIZED 0-100 COMPARISON ============
export const NormalizedComparisonChart = ({ metrics, companyA, companyB }) => {
  const [active, setActive] = useState(null);
  const height = 300;
  const margin = { top: 16, right: 12, bottom: 50, left: 40 };
  const plotWidth = WIDTH - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const band = plotWidth / metrics.length;
  const barWidth = Math.min(24, (band * 0.56 - 2) / 2);
  const y = (score) => margin.top + plotHeight * (1 - score / 100);
  const scoreText = (score) => (score === null ? 'N/A' : score.toFixed(1));

  const activeRow = active === null ? null : metrics[active];
  const tip = activeRow && {
    ...besideBand(active, metrics.length, band, margin.left),
    y: margin.top,
    height,
    title: activeRow.label,
    lines: [
      { color: COMPANY_COLORS.A, value: scoreText(activeRow.company_a_score), label: companyA },
      { color: COMPANY_COLORS.B, value: scoreText(activeRow.company_b_score), label: companyB },
    ],
  };

  return (
    <div>
      <Legend items={[{ label: companyA, color: COMPANY_COLORS.A }, { label: companyB, color: COMPANY_COLORS.B }]} />
      <div className="overflow-x-auto">
        <div className="relative min-w-[600px]">
          <svg
            viewBox={`0 0 ${WIDTH} ${height}`}
            className="w-full h-auto block"
            role="group"
            aria-label={`Normalized 0 to 100 scores for ${companyA} and ${companyB} on each ratio`}
          >
            {activeRow && (
              <rect x={margin.left + band * active} y={margin.top} width={band} height={plotHeight} fill={INK.hover} />
            )}
            {[0, 25, 50, 75, 100].map((tick) => (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={WIDTH - margin.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke={tick === 0 ? INK.axis : INK.grid}
                  strokeWidth="1"
                  shapeRendering="crispEdges"
                />
                <text x={margin.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize="11" fill={INK.secondary}>
                  {tick}
                </text>
              </g>
            ))}
            {metrics.map((row, i) => {
              const center = margin.left + band * (i + 0.5);
              if (row.company_a_score === null || row.company_b_score === null) {
                return (
                  <text key={row.metric} x={center} y={y(0) - 8} textAnchor="middle" fontSize="11" fill={INK.muted}>
                    N/A
                  </text>
                );
              }
              return (
                <g key={row.metric}>
                  <path d={barPath(center - barWidth - 1, y(row.company_a_score), barWidth, y(0) - y(row.company_a_score), true)} fill={COMPANY_COLORS.A} />
                  <path d={barPath(center + 1, y(row.company_b_score), barWidth, y(0) - y(row.company_b_score), true)} fill={COMPANY_COLORS.B} />
                </g>
              );
            })}
            <XLabels rows={metrics} band={band} left={margin.left} top={y(0) + 20} />
            <HitTargets
              rows={metrics}
              band={band}
              left={margin.left}
              top={margin.top}
              height={plotHeight + 40}
              ariaLabel={(row) => `${row.label}: ${companyA} ${scoreText(row.company_a_score)}, ${companyB} ${scoreText(row.company_b_score)}`}
              onActivate={setActive}
              onDeactivate={() => setActive(null)}
            />
          </svg>
          <Tooltip tip={tip} />
        </div>
      </div>
    </div>
  );
};

// ============ CHART 2: RELATIVE PERFORMANCE DIFFERENCE ============
export const PerformanceDifferenceChart = ({ metrics, companyA, companyB }) => {
  const [active, setActive] = useState(null);
  const rows = metrics.map((row) => ({
    ...row,
    difference: row.company_a_score === null || row.company_b_score === null ? null : row.company_a_score - row.company_b_score,
  }));
  // The axis covers only the side(s) of zero the data reaches, rounded out to whole steps.
  const differences = rows.filter((row) => row.difference !== null).map((row) => row.difference);
  const high = Math.max(0, ...differences);
  const low = Math.min(0, ...differences);
  const span = high - low;
  const step = span <= 50 ? 10 : span <= 120 ? 20 : 25;
  const lower = Math.floor(low / step) * step;
  const rounded = Math.ceil(high / step) * step;
  const upper = rounded === lower ? step : rounded; // every difference zero: keep a visible scale

  const height = 320;
  const margin = { top: 24, right: 12, bottom: 70, left: 44 };
  const plotWidth = WIDTH - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const band = plotWidth / rows.length;
  const barWidth = Math.min(24, band * 0.4);
  const y = (value) => margin.top + (plotHeight * (upper - value)) / (upper - lower);
  const zero = y(0);
  const ticks = [];
  for (let tick = lower; tick <= upper; tick += step) ticks.push(tick);

  const leader = (row) => (row.difference > 0 ? companyA : row.difference < 0 ? companyB : 'Neither company');
  const activeRow = active === null ? null : rows[active];
  const tip = activeRow && {
    ...besideBand(active, rows.length, band, margin.left),
    y: margin.top,
    height,
    title: activeRow.label,
    lines: activeRow.difference === null
      ? [{ value: 'N/A', label: 'not available for both companies' }]
      : [
          { value: `${formatPoints(activeRow.difference)} pts`, label: `${leader(activeRow)} ahead` },
          { color: COMPANY_COLORS.A, value: activeRow.company_a_score.toFixed(1), label: companyA },
          { color: COMPANY_COLORS.B, value: activeRow.company_b_score.toFixed(1), label: companyB },
        ],
  };

  return (
    <div>
      <Legend items={[{ label: `${companyA} ahead (above 0)`, color: COMPANY_COLORS.A }, { label: `${companyB} ahead (below 0)`, color: COMPANY_COLORS.B }]} />
      <div className="overflow-x-auto">
        <div className="relative min-w-[600px]">
          <svg
            viewBox={`0 0 ${WIDTH} ${height}`}
            className="w-full h-auto block"
            role="group"
            aria-label={`Score difference, ${companyA} minus ${companyB}, for each ratio`}
          >
            {activeRow && (
              <rect x={margin.left + band * active} y={margin.top - 18} width={band} height={plotHeight + 36} fill={INK.hover} />
            )}
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={WIDTH - margin.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke={tick === 0 ? INK.axis : INK.grid}
                  strokeWidth="1"
                  shapeRendering="crispEdges"
                />
                <text x={margin.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize="11" fill={INK.secondary}>
                  {`${tick > 0 ? '+' : tick < 0 ? '−' : ''}${Math.abs(tick)}`}
                </text>
              </g>
            ))}
            {rows.map((row, i) => {
              const center = margin.left + band * (i + 0.5);
              if (row.difference === null) {
                return (
                  <text key={row.metric} x={center} y={zero - 8} textAnchor="middle" fontSize="11" fill={INK.muted}>
                    N/A
                  </text>
                );
              }
              const growsUp = row.difference >= 0;
              const top = growsUp ? y(row.difference) : zero;
              const barHeight = Math.abs(y(row.difference) - zero);
              const color = row.difference > 0 ? COMPANY_COLORS.A : row.difference < 0 ? COMPANY_COLORS.B : INK.muted;
              return (
                <g key={row.metric}>
                  <path d={barPath(center - barWidth / 2, top, barWidth, barHeight, growsUp)} fill={color} />
                  <text
                    x={center}
                    y={growsUp ? top - 6 : top + barHeight + 14}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill={INK.primary}
                  >
                    {formatPoints(row.difference)}
                  </text>
                </g>
              );
            })}
            <XLabels rows={rows} band={band} left={margin.left} top={height - margin.bottom + 34} />
            <HitTargets
              rows={rows}
              band={band}
              left={margin.left}
              top={margin.top - 18}
              height={height - margin.top}
              ariaLabel={(row) =>
                row.difference === null
                  ? `${row.label}: not available`
                  : `${row.label}: ${formatPoints(row.difference)} points, ${leader(row)} ahead`
              }
              onActivate={setActive}
              onDeactivate={() => setActive(null)}
            />
          </svg>
          <Tooltip tip={tip} />
        </div>
      </div>
    </div>
  );
};
