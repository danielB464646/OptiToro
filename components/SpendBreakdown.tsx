'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { MonthlySpend } from '@/lib/metrics';

const DEPT_COLORS: Record<string, string> = {
  'R&D': '#39FF14',
  'Marketing': '#f59e0b',
  'Customer Support': '#60a5fa',
  'Ops': '#a78bfa',
};

const DEPARTMENTS = ['R&D', 'Marketing', 'Customer Support', 'Ops'];

interface SpendBreakdownProps {
  data: MonthlySpend[];
  loading?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + (p.value || 0), 0);
  return (
    <div className="glass-card p-3 text-xs border border-bg-border shadow-card min-w-[160px]">
      <div className="font-bold text-text-primary mb-2">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-4 text-text-secondary mb-0.5">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            {p.name}
          </span>
          <span className="font-mono">${(p.value || 0).toLocaleString()}</span>
        </div>
      ))}
      <div className="border-t border-bg-border mt-2 pt-2 flex justify-between font-semibold">
        <span className="text-text-secondary">Total</span>
        <span className="font-mono text-text-primary">${total.toLocaleString()}</span>
      </div>
    </div>
  );
}

export default function SpendBreakdown({ data, loading }: SpendBreakdownProps) {
  const [activeDepts, setActiveDepts] = useState<Set<string>>(new Set(DEPARTMENTS));

  const toggleDept = (dept: string) => {
    setActiveDepts((prev) => {
      const next = new Set(prev);
      if (next.has(dept)) {
        if (next.size > 1) next.delete(dept);
      } else {
        next.add(dept);
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="chart-container h-80 flex items-center justify-center">
        <div className="shimmer w-full h-64 rounded" />
      </div>
    );
  }

  return (
    <div className="chart-container">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="font-semibold text-text-primary">Spend Breakdown</h3>
          <p className="text-xs text-text-secondary mt-0.5">Monthly AI costs by department</p>
        </div>

        {/* Department filter chips */}
        <div className="flex flex-wrap gap-2">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              onClick={() => toggleDept(dept)}
              className="chip"
              style={{
                backgroundColor: activeDepts.has(dept)
                  ? `${DEPT_COLORS[dept]}20`
                  : 'rgba(255,255,255,0.05)',
                color: activeDepts.has(dept) ? DEPT_COLORS[dept] : '#475569',
                border: `1px solid ${activeDepts.has(dept) ? DEPT_COLORS[dept] + '40' : 'transparent'}`,
              }}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barSize={28}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.04)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          {DEPARTMENTS.filter((d) => activeDepts.has(d)).map((dept) => (
            <Bar
              key={dept}
              dataKey={dept}
              stackId="spend"
              fill={DEPT_COLORS[dept]}
              fillOpacity={0.85}
              radius={dept === [...activeDepts].at(-1) ? [4, 4, 0, 0] : undefined}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
