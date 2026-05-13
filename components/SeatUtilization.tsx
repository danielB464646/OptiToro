'use client';

import { SeatUtilization } from '@/lib/metrics';
import { Users, AlertTriangle } from 'lucide-react';

interface SeatUtilizationPanelProps {
  data: SeatUtilization[];
  loading?: boolean;
}

function UtilizationBar({ pct }: { pct: number }) {
  const color = pct >= 80 ? '#39FF14' : pct >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="w-full h-1.5 bg-bg-border rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export default function SeatUtilizationPanel({ data, loading }: SeatUtilizationPanelProps) {
  const totalWaste = data.reduce((s, d) => s + d.wasteCost, 0);

  if (loading) {
    return (
      <div className="glass-card p-5">
        <div className="shimmer h-4 w-40 mb-4 rounded" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="mb-4">
            <div className="shimmer h-3 w-28 mb-2 rounded" />
            <div className="shimmer h-2 w-full rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Users size={15} className="text-text-secondary" />
          <h3 className="font-semibold text-text-primary text-sm">Seat Utilization</h3>
        </div>
        {totalWaste > 0 && (
          <div className="flex items-center gap-1 text-xs text-alert-amber font-mono">
            <AlertTriangle size={11} />
            ~${totalWaste.toLocaleString()} wasted
          </div>
        )}
      </div>
      <p className="text-xs text-text-muted mb-4">Per-seat tool utilization vs licensed seats</p>

      <div className="space-y-4">
        {data.map((item) => {
          const color =
            item.utilizationPct >= 80
              ? '#39FF14'
              : item.utilizationPct >= 50
              ? '#f59e0b'
              : '#ef4444';

          return (
            <div key={item.tool}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-text-primary truncate max-w-[120px]">
                  {item.tool}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-text-muted font-mono">
                    {item.activeUsers}/{item.seatsLicensed} seats
                  </span>
                  <span
                    className="text-xs font-bold font-mono w-10 text-right"
                    style={{ color }}
                  >
                    {item.utilizationPct}%
                  </span>
                </div>
              </div>
              <UtilizationBar pct={item.utilizationPct} />
              {item.wasteCost > 0 && (
                <div className="text-xs text-text-muted mt-1">
                  ~${item.wasteCost.toLocaleString()} unused spend
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-5 pt-4 border-t border-bg-border text-xs text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-neon-green" /> ≥80% Healthy
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-alert-amber" /> 50-79% Review
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-alert-red" /> &lt;50% Waste
        </span>
      </div>
    </div>
  );
}
