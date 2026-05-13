'use client';

import { useState, useMemo } from 'react';
import { ToolAAI } from '@/lib/metrics';
import { Sliders, TrendingDown } from 'lucide-react';

interface WhatIfSimulatorProps {
  toolData: ToolAAI[];
  loading?: boolean;
}

export default function WhatIfSimulator({ toolData, loading }: WhatIfSimulatorProps) {
  const [budgetMultipliers, setBudgetMultipliers] = useState<Record<string, number>>({});

  // Only show the highest-cost tools
  const topTools = useMemo(
    () => toolData.slice().sort((a, b) => b.totalCost - a.totalCost).slice(0, 6),
    [toolData]
  );

  const getMultiplier = (tool: string) => budgetMultipliers[tool] ?? 1.0;

  const totalOriginal = topTools.reduce((s, t) => s + t.totalCost, 0);
  const totalAdjusted = topTools.reduce(
    (s, t) => s + t.totalCost * getMultiplier(t.tool),
    0
  );
  const savings = totalOriginal - totalAdjusted;

  const handleSlider = (tool: string, value: number) => {
    setBudgetMultipliers((prev) => ({ ...prev, [tool]: value }));
  };

  const reset = () => setBudgetMultipliers({});

  if (loading) {
    return (
      <div className="glass-card p-5">
        <div className="shimmer h-4 w-48 mb-4 rounded" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="mb-4">
            <div className="shimmer h-3 w-32 mb-2 rounded" />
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
          <Sliders size={15} className="text-text-secondary" />
          <h3 className="font-semibold text-text-primary text-sm">What-If Budget Simulator</h3>
        </div>
        <button
          onClick={reset}
          className="text-xs text-text-muted hover:text-text-secondary transition-colors"
        >
          Reset
        </button>
      </div>
      <p className="text-xs text-text-muted mb-5">
        Adjust budget sliders to model projected savings
      </p>

      {/* Savings banner */}
      {Math.abs(savings) > 1 && (
        <div
          className={`flex items-center gap-2 p-3 rounded-lg mb-4 text-sm font-semibold ${
            savings > 0
              ? 'bg-green-500/10 text-neon-green-dim border border-green-500/20'
              : 'bg-red-500/10 text-alert-red border border-red-500/20'
          }`}
        >
          <TrendingDown size={15} />
          {savings > 0 ? 'Projected savings' : 'Projected increase'}:{' '}
          <span className="font-mono">
            {savings > 0 ? '-' : '+'}${Math.abs(savings).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
      )}

      {/* Sliders */}
      <div className="space-y-5">
        {topTools.map((tool) => {
          const mult = getMultiplier(tool.tool);
          const adjustedCost = tool.totalCost * mult;
          const delta = adjustedCost - tool.totalCost;

          return (
            <div key={tool.tool}>
              <div className="flex justify-between items-center mb-1.5">
                <div>
                  <span className="text-xs font-medium text-text-primary">{tool.tool}</span>
                  <span
                    className="ml-2 text-xs font-mono"
                    style={{
                      color:
                        tool.aai >= 60
                          ? '#39FF14'
                          : tool.aai >= 35
                          ? '#f59e0b'
                          : '#ef4444',
                    }}
                  >
                    AAI {tool.aai}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-text-primary">
                    ${Math.round(adjustedCost).toLocaleString()}
                  </span>
                  {delta !== 0 && (
                    <span
                      className={`text-xs font-mono ml-1 ${
                        delta < 0 ? 'text-neon-green-dim' : 'text-alert-red'
                      }`}
                    >
                      ({delta > 0 ? '+' : ''}
                      {Math.round(delta).toLocaleString()})
                    </span>
                  )}
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={mult}
                onChange={(e) => handleSlider(tool.tool, parseFloat(e.target.value))}
                className="w-full"
                style={{
                  background: `linear-gradient(to right, ${
                    mult <= 1 ? '#39FF14' : '#ef4444'
                  } ${(mult / 2) * 100}%, #1e1e30 ${(mult / 2) * 100}%)`,
                }}
              />
              <div className="flex justify-between text-xs text-text-muted mt-0.5 font-mono">
                <span>0%</span>
                <span className={mult === 1 ? 'text-text-secondary' : ''}>
                  {Math.round(mult * 100)}% budget
                </span>
                <span>200%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary row */}
      <div className="flex justify-between items-center mt-5 pt-4 border-t border-bg-border text-xs font-mono">
        <span className="text-text-muted">Total (top 6 tools)</span>
        <span>
          <span className="text-text-muted line-through mr-2">
            ${Math.round(totalOriginal).toLocaleString()}
          </span>
          <span className="text-text-primary font-semibold">
            ${Math.round(totalAdjusted).toLocaleString()}
          </span>
        </span>
      </div>
    </div>
  );
}
