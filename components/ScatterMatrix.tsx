'use client';

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { ScatterPoint } from '@/lib/metrics';

const DEPT_COLORS: Record<string, string> = {
  'R&D': '#39FF14',
  'Marketing': '#f59e0b',
  'Customer Support': '#60a5fa',
  'Ops': '#a78bfa',
};

function getDeptColor(dept: string) {
  return DEPT_COLORS[dept] ?? '#94a3b8';
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ScatterPoint }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;

  return (
    <div className="glass-card p-3 text-xs border border-bg-border shadow-card">
      <div className="font-bold text-text-primary text-sm mb-2">{d.tool}</div>
      <div className="space-y-1 text-text-secondary">
        <div className="flex justify-between gap-4">
          <span>Department</span>
          <span className="font-mono" style={{ color: getDeptColor(d.department) }}>
            {d.department}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Total Cost</span>
          <span className="font-mono text-alert-red">${d.x.toLocaleString()}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Hours Saved</span>
          <span className="font-mono text-neon-green-dim">{d.y.toLocaleString()} hrs</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>CPHS</span>
          <span className="font-mono">${d.cphs}/hr</span>
        </div>
        <div className="border-t border-bg-border mt-2 pt-2 flex justify-between gap-4">
          <span>AAI Score</span>
          <span
            className="font-bold font-mono"
            style={{ color: d.aai >= 60 ? '#39FF14' : d.aai >= 35 ? '#f59e0b' : '#ef4444' }}
          >
            {d.aai}/100
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Pricing</span>
          <span className="font-mono text-text-muted">{d.pricing_model}</span>
        </div>
      </div>
    </div>
  );
}

interface ScatterMatrixProps {
  data: ScatterPoint[];
  loading?: boolean;
}

export default function ScatterMatrix({ data, loading }: ScatterMatrixProps) {
  if (loading) {
    return (
      <div className="chart-container h-80 flex items-center justify-center">
        <div className="shimmer w-full h-64 rounded" />
      </div>
    );
  }

  const medX = data.length ? data.reduce((s, d) => s + d.x, 0) / data.length : 500;
  const medY = data.length ? data.reduce((s, d) => s + d.y, 0) / data.length : 100;

  return (
    <div className="chart-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-text-primary">ROI Scatter Matrix</h3>
          <p className="text-xs text-text-secondary mt-0.5">Cost vs. Hours Saved — bubble = tool</p>
        </div>
        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-xs">
          {Object.entries(DEPT_COLORS).map(([dept, color]) => (
            <span key={dept} className="flex items-center gap-1.5 text-text-secondary">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              {dept}
            </span>
          ))}
        </div>
      </div>

      {/* Quadrant labels */}
      <div className="relative">
        <div className="absolute top-2 left-4 text-xs text-text-muted font-mono z-10">
          ↑ HIGH YIELD
        </div>
        <div className="absolute top-2 right-4 text-xs text-alert-red font-mono z-10">
          MONEY SINK ↑
        </div>
        <div className="absolute bottom-8 left-4 text-xs text-text-muted font-mono z-10">
          ↓ UNDERUSED
        </div>
        <div className="absolute bottom-8 right-4 text-xs text-neon-green-dim font-mono z-10">
          EFFICIENT CHEAP ↓
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              type="number"
              dataKey="x"
              name="Cost"
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: '#1e1e30' }}
              tickLine={false}
              label={{ value: 'Total Cost ($)', position: 'insideBottom', offset: -10, fill: '#475569', fontSize: 11 }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Hours Saved"
              tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: '#1e1e30' }}
              tickLine={false}
              label={{ value: 'Hours Saved', angle: -90, position: 'insideLeft', offset: 10, fill: '#475569', fontSize: 11 }}
            />
            {/* Quadrant lines */}
            <ReferenceLine
              x={medX}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="4 4"
            />
            <ReferenceLine
              y={medY}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="4 4"
            />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} />
            <Scatter data={data} name="Tools">
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={getDeptColor(entry.department)}
                  fillOpacity={0.85}
                  stroke={getDeptColor(entry.department)}
                  strokeWidth={1}
                  strokeOpacity={0.4}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
