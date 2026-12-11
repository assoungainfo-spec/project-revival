import type { ReactNode } from 'react';
import { MoreHorizontal } from 'lucide-react';

type IconType = typeof MoreHorizontal;

export function PageHeader({ title, subtitle, date, action }: {
  title: string;
  subtitle: string;
  date?: string;
  action?: ReactNode;
}) {
  return (
    <section className="welcome-row">
      <div>
        {date && <div className="eyebrow"><span className="eyebrow-dot" /> {date}</div>}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </section>
  );
}

export function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 100;
  const h = 36;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const points = data.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return [x, y];
  });
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${(p[0] ?? 0).toFixed(1)},${(p[1] ?? 0).toFixed(1)}`).join(' ');
  const areaD = `${pathD} L${w},${h} L0,${h} Z`;
  const gradId = `spark-${color.replace('#', '')}`;
  return (
    <div className="sparkline-wrap">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#${gradId})`} />
        <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={points[points.length - 1]?.[0]} cy={points[points.length - 1]?.[1]} r="2.5" fill={color} />
      </svg>
    </div>
  );
}

export function StatCard({ label, value, unit, trendType, trendLabel, subLabel, icon: Icon, variant, children }: {
  label: string;
  value: string;
  unit?: string;
  trendType?: 'positive' | 'warning' | 'negative';
  trendLabel?: string;
  subLabel?: string;
  icon: IconType;
  variant: 'blue' | 'green' | 'gold' | 'navy' | 'red' | 'purple';
  children?: ReactNode;
}) {
  return (
    <div className={`stat-card stat-${variant}`}>
      <div className="stat-heading"><span>{label}</span><div className="stat-icon"><Icon size={19} /></div></div>
      <div className="stat-value">{value}{unit && <em>{unit}</em>}</div>
      <div className="stat-meta">
        {trendLabel && <span className={`trend ${trendType || 'positive'}`}>{trendLabel}</span>}
        {subLabel && <span>{subLabel}</span>}
      </div>
      {children}
    </div>
  );
}

export function SectionCard({ title, subtitle, action, children }: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="module-card">
      <div className="section-heading">
        <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
        {action ?? <button className="more-button" aria-label="Plus d'options"><MoreHorizontal size={20} /></button>}
      </div>
      {children}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, width = 540 }: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  if (!open) return null;
  return (
    <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog" style={{ maxWidth: width }}>
        <div className="modal-header">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">
            <MoreHorizontal size={20} style={{ transform: 'rotate(45deg)' }} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function Badge({ text, variant }: { text: string; variant: 'blue' | 'green' | 'gold' | 'red' | 'gray' | 'purple' }) {
  return <span className={`badge badge-${variant}`}>{text}</span>;
}

export function AreaChart({ data, labels, color, height = 200 }: {
  data: number[];
  labels: string[];
  color: string;
  height?: number;
}) {
  const w = 600;
  const h = height;
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const max = Math.max(...data) * 1.1;
  const min = 0;
  const range = max - min || 1;
  const step = chartW / (data.length - 1);
  const points = data.map((v, i) => {
    const x = padL + i * step;
    const y = padT + chartH - ((v - min) / range) * chartH;
    return [x, y];
  });
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${(p[0] ?? 0).toFixed(1)},${(p[1] ?? 0).toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${padL + chartW},${padT + chartH} L${padL},${padT + chartH} Z`;
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => padT + chartH * (1 - f));
  const gradId = `area-${color.replace('#', '')}`;
  return (
    <div className="area-chart-wrap">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" className="area-chart-svg">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridLines.map((gy, i) => (
          <line key={i} x1={padL} y1={gy} x2={padL + chartW} y2={gy} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4" />
        ))}
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r="3.5" fill="#fff" stroke={color} strokeWidth="2" />
          </g>
        ))}
        {labels.map((label, i) => (
          <text key={i} x={padL + i * step} y={h - 8} textAnchor="middle" fontSize="11" fill="#9ca3af" fontWeight="500">{label}</text>
        ))}
        {gridLines.map((gy, i) => {
          const val = Math.round(max * (1 - i / (gridLines.length - 1)));
          return <text key={i} x={padL - 8} y={gy + 4} textAnchor="end" fontSize="10" fill="#9ca3af" fontWeight="500">{val}</text>;
        })}
      </svg>
    </div>
  );
}

export function DonutChart({ segments, size = 160 }: {
  segments: { label: string; value: number; color: string }[];
  size?: number;
}) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 12;
  const innerR = r * 0.62;
  const startAngles = segments.map((_, i) =>
    -Math.PI / 2 + segments.slice(0, i).reduce((sum, s) => sum + (s.value / total) * Math.PI * 2, 0),
  );
  const arcs = segments.map((seg, i) => {
    const angle = (seg.value / total) * Math.PI * 2;
    const startAngle = startAngles[i] ?? -Math.PI / 2;
    const endAngle = startAngle + angle;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const x3 = cx + innerR * Math.cos(endAngle);
    const y3 = cy + innerR * Math.sin(endAngle);
    const x4 = cx + innerR * Math.cos(startAngle);
    const y4 = cy + innerR * Math.sin(startAngle);
    const largeArc = angle > Math.PI ? 1 : 0;
    const path = `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${largeArc} 1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${innerR},${innerR} 0 ${largeArc} 0 ${x4.toFixed(1)},${y4.toFixed(1)} Z`;
    return { path, ...seg };
  });
  return (
    <div className="donut-chart-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="donut-chart-svg">
        {arcs.map((arc, i) => (
          <path key={i} d={arc.path} fill={arc.color} className="donut-segment" />
        ))}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="800" fill="#111827" fontFamily="Plus Jakarta Sans, sans-serif">{total}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fontSize="10" fill="#9ca3af" fontWeight="500">Élèves</text>
      </svg>
    </div>
  );
}
