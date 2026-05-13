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
  ZAxis,
} from 'recharts';
import { UserMetrics } from '@/lib/metrics';
import { AlertTriangle, Shield, TrendingUp } from 'lucide-react';

const DEPT_COLORS: Record<string, string> = {
  'R&D': '#39FF14',
  'Marketing': '#f59e0b',
  'Customer Support': '#60a5fa',
  'Ops': '#a78bfa',
};

function getAnomalyColor(score: number): string {
  if (score >= 60) return '#ef4444';
  if (score >= 30) return '#f59e0b';
  return '#39FF14';
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: UserMetrics }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const u = payload[0].payload;
  const anomalyColor = getAnomalyColor(u.anomalyScore);

  return (
    <div className="glass-card p-3 text-xs border border-bg-border shadow-card max-w-[220px]">
      <div className="font-bold text-text-primary text-sm mb-1">{u.employee_name}</div>
      <div className="text-xs mb-2" style={{ color: DEPT_COLORS[u.department] ?? '#94a3b8' }}>
        {u.department} · {u.employee_id}
      </div>
      <div className="space-y-1 text-text-secondary">
        <div className="flex justify-between gap-3">
          <span>Total Cost</span>
          <span className="font-mono text-alert-red">${u.totalCost.toLocaleString()}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Hours Saved</span>
          <span className="font-mono text-neon-green-dim">{u.totalHours.toLocaleString()}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Sessions</span>
          <span className="font-mono">{u.totalSessions.toLocaleString()}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Hrs/Session</span>
          <span className="font-mono">{u.avgHoursPerSession.toFixed(1)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>AAI Score</span>
          <span className="font-mono font-bold" style={{ color: anomalyColor }}>{u.aai}/100</span>
        </div>
        <div className="border-t border-bg-border mt-2 pt-2">
          <div className="flex justify-between gap-3 mb-1">
            <span>Anomaly Score</span>
            <span className="font-mono font-bold" style={{ color: anomalyColor }}>
              {u.anomalyScore}/100
            </span>
          </div>
          {u.anomalyFlags.length > 0 && (
            <div className="space-y-0.5 mt-1.5">
              {u.anomalyFlags.map((flag, i) => (
                <div key={i} className="flex gap-1 text-alert-amber">
                  <AlertTriangle size={9} className="mt-0.5 shrink-0" />
                  <span style={{ fontSize: 10 }}>{flag}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="text-xs text-text-muted mt-1">
          Tools: {u.tools.slice(0, 3).join(', ')}
          {u.tools.length > 3 ? ` +${u.tools.length - 3}` : ''}
        </div>
      </div>
    </div>
  );
}

interface UserAnomalyChartProps {
  data: UserMetrics[];
  loading?: boolean;
}

export default function UserAnomalyChart({ data, loading }: UserAnomalyChartProps) {
  if (loading) {
    return (
      <div className="chart-container h-80 flex items-center justify-center">
        <div className="shimmer w-full h-64 rounded" />
      </div>
    );
  }

  const flaggedCount = data.filter((u) => u.anomalyScore >= 30).length;
  const criticalCount = data.filter((u) => u.anomalyScore >= 60).length;

  // Avg reference lines
  const avgX = data.length > 0 ? data.reduce((s, u) => s + u.avgCostPerSession, 0) / data.length : 0;
  const avgY = data.length > 0 ? data.reduce((s, u) => s + u.avgHoursPerSession, 0) / data.length : 0;

  return (
    <div className="chart-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="font-semibold text-text-primary">User Anomaly Radar</h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Cost/session vs Hours saved/session · Bubble size = total sessions · Color = anomaly score
          </p>
        </div>

        {/* Summary chips */}
        <div className="flex gap-2 flex-wrap">
          {criticalCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-alert-red border border-red-500/20">
              <AlertTriangle size={11} />
              {criticalCount} Critical
            </div>
          )}
          {flaggedCount > criticalCount && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-alert-amber border border-amber-500/20">
              <AlertTriangle size={11} />
              {flaggedCount - criticalCount} Flagged
            </div>
          )}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/10 text-neon-green-dim border border-green-500/20">
            <Shield size={11} />
            {data.length - flaggedCount} Normal
          </div>
        </div>
      </div>

      {/* Quadrant labels */}
      <div className="relative">
        <div className="absolute top-2 left-4 z-10 text-xs font-mono text-text-muted">
          LOW COST · LOW VALUE ↗
        </div>
        <div className="absolute top-2 right-4 z-10 text-xs font-mono text-alert-red">
          HIGH COST · LOW VALUE ← INVESTIGATE
        </div>
        <div className="absolute bottom-8 right-4 z-10 text-xs font-mono text-alert-amber">
          HIGH COST · HIGH VALUE →
        </div>
        <div className="absolute bottom-8 left-4 z-10 text-xs font-mono text-neon-green-dim">
          ↙ STAR PERFORMERS
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <ScatterChart margin={{ top: 28, right: 30, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              type="number"
              dataKey="avgCostPerSession"
              name="Cost/Session"
              tickFormatter={(v) => `$${v.toFixed(0)}`}
              tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: '#1e1e30' }}
              tickLine={false}
              label={{ value: 'Avg Cost / Session ($)', position: 'insideBottom', offset: -10, fill: '#475569', fontSize: 11 }}
            />
            <YAxis
              type="number"
              dataKey="avgHoursPerSession"
              name="Hours/Session"
              tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: '#1e1e30' }}
              tickLine={false}
              label={{ value: 'Avg Hours Saved / Session', angle: -90, position: 'insideLeft', offset: 10, fill: '#475569', fontSize: 11 }}
            />
            <ZAxis type="number" dataKey="totalSessions" range={[40, 400]} name="Sessions" />
            {/* Avg reference lines */}
            <ReferenceLine x={avgX} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <ReferenceLine y={avgY} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} />
            <Scatter data={data} name="Users">
              {data.map((entry, index) => {
                const color = getAnomalyColor(entry.anomalyScore);
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={color}
                    fillOpacity={entry.anomalyScore >= 30 ? 0.85 : 0.5}
                    stroke={color}
                    strokeWidth={entry.anomalyScore >= 60 ? 2 : 1}
                    strokeOpacity={0.6}
                  />
                );
              })}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Flagged user list */}
      {flaggedCount > 0 && (
        <div className="mt-4 pt-4 border-t border-bg-border">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={13} className="text-alert-amber" />
            <span className="text-xs font-semibold text-text-primary">Flagged Users</span>
          </div>
          <div className="space-y-2">
            {data
              .filter((u) => u.anomalyScore >= 30)
              .slice(0, 5)
              .map((u) => {
                const color = getAnomalyColor(u.anomalyScore);
                return (
                  <div key={u.employee_id} className="flex items-start gap-3 p-2.5 rounded-lg bg-white/2 border border-bg-border">
                    {/* Score badge */}
                    <div
                      className="text-xs font-bold font-mono w-10 h-6 rounded flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${color}15`, color }}
                    >
                      {u.anomalyScore}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-text-primary">{u.employee_name}</span>
                        <span className="text-xs font-mono" style={{ color: DEPT_COLORS[u.department] ?? '#94a3b8', fontSize: 10 }}>
                          {u.department}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                        {u.anomalyFlags.map((flag, i) => (
                          <span key={i} className="text-xs text-alert-amber" style={{ fontSize: 10 }}>
                            ⚠ {flag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono text-alert-red">${u.totalCost.toLocaleString()}</div>
                      <div className="text-xs text-text-muted">{u.totalSessions} sessions</div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-4 mt-4 text-xs text-text-muted flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-alert-red opacity-85" /> ≥60 Critical anomaly
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-alert-amber opacity-85" /> 30-59 Flagged
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-neon-green opacity-50" /> &lt;30 Normal
        </span>
        <span className="flex items-center gap-1.5">
          <TrendingUp size={11} /> Bubble size = session count
        </span>
      </div>
    </div>
  );
}
