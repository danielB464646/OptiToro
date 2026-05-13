'use client';

import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  highlight?: boolean;
  loading?: boolean;
}

export default function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  highlight = false,
  loading = false,
}: KpiCardProps) {
  if (loading) {
    return (
      <div className="kpi-card">
        <div className="shimmer h-4 w-24 mb-3 rounded" />
        <div className="shimmer h-8 w-32 mb-2 rounded" />
        <div className="shimmer h-3 w-20 rounded" />
      </div>
    );
  }

  return (
    <div className={`kpi-card group ${highlight ? 'border-neon-green/20' : ''}`}>
      {/* Icon + trend */}
      <div className="flex items-start justify-between mb-4">
        <div
          className={`p-2 rounded-lg ${
            highlight ? 'bg-neon-green/10' : 'bg-white/5'
          }`}
        >
          <Icon
            size={18}
            className={highlight ? 'text-neon-green' : 'text-text-secondary'}
          />
        </div>
        {trend && (
          <span
            className={`text-xs font-mono font-semibold px-2 py-1 rounded-full ${
              trend.positive
                ? 'text-neon-green-dim bg-green-500/10'
                : 'text-alert-red bg-red-500/10'
            }`}
          >
            {trend.positive ? '▲' : '▼'} {trend.value}
          </span>
        )}
      </div>

      {/* Value */}
      <div className="mb-1">
        <span
          className={`text-2xl font-bold tracking-tight ${
            highlight ? 'neon-text' : 'text-text-primary'
          }`}
        >
          {value}
        </span>
      </div>

      {/* Title */}
      <div className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-1">
        {title}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <div className="text-xs text-text-secondary mt-1">{subtitle}</div>
      )}

      {/* Bottom accent line on hover */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-px transition-opacity duration-300 opacity-0 group-hover:opacity-100 ${
          highlight ? 'bg-neon-green/30' : 'bg-white/10'
        }`}
      />
    </div>
  );
}
