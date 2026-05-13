'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { DollarSign, Clock, TrendingUp, Zap, Activity } from 'lucide-react';

import KpiCard from '@/components/KpiCard';
import ScatterMatrix from '@/components/ScatterMatrix';
import SpendBreakdown from '@/components/SpendBreakdown';
import InsightFeed from '@/components/InsightFeed';
import NLQueryBar from '@/components/NLQueryBar';
import WhatIfSimulator from '@/components/WhatIfSimulator';
import SeatUtilizationPanel from '@/components/SeatUtilization';
import DataFreshnessBar from '@/components/DataFreshnessBar';
import FilterBar from '@/components/FilterBar';
import UserAnomalyChart from '@/components/UserAnomalyChart';

import { parseCSV, applyFilters, getFilterOptions, DashboardFilters } from '@/lib/parseCSV';
import {
  UsageRow,
  computeKPIs,
  computeToolAAI,
  computeScatterData,
  computeMonthlySpend,
  computeSeatUtilization,
  computeDataSummary,
  computeUserMetrics,
  DataSummary,
  KPIs,
  ScatterPoint,
  MonthlySpend,
  ToolAAI,
  SeatUtilization,
  UserMetrics,
} from '@/lib/metrics';

const DEFAULT_FILTERS: DashboardFilters = {
  dateFrom: '',
  dateTo: '',
  departments: [],
  tools: [],
  employees: [],
  complexities: [],
};

export default function DashboardPage() {
  // ── Raw data ──────────────────────────────────────────────────────────────
  const [allRows, setAllRows] = useState<UsageRow[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Filters ───────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);

  // ── Filter options (derived from full dataset, never filtered) ────────────
  const filterOptions = useMemo(() => getFilterOptions(allRows), [allRows]);

  // ── Filtered rows (drive all charts and KPIs) ────────────────────────────
  const rows = useMemo(() => applyFilters(allRows, filters), [allRows, filters]);

  // ── Derived metrics (all recomputed from filtered rows) ───────────────────
  const kpis = useMemo<KPIs | null>(() => rows.length ? computeKPIs(rows) : null, [rows]);
  const scatterData = useMemo<ScatterPoint[]>(() => computeScatterData(rows), [rows]);
  const monthlySpend = useMemo<MonthlySpend[]>(() => computeMonthlySpend(rows), [rows]);
  const toolAAI = useMemo<ToolAAI[]>(() => computeToolAAI(rows), [rows]);
  const seatUtil = useMemo<SeatUtilization[]>(() => computeSeatUtilization(rows), [rows]);
  const userMetrics = useMemo<UserMetrics[]>(() => computeUserMetrics(rows), [rows]);
  const dataSummary = useMemo<DataSummary | null>(() => rows.length ? computeDataSummary(rows) : null, [rows]);

  // ── Load CSV ──────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const data = await parseCSV('/MockData.csv');
        setAllRows(data);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleFilterChange = useCallback((f: DashboardFilters) => setFilters(f), []);

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* ── Top Nav ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-bg-border bg-bg-primary/90 backdrop-blur-sm">
        <div className="max-w-screen-2xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded bg-neon-green/10 flex items-center justify-center">
                <Activity size={14} className="text-neon-green" />
              </div>
              <span className="font-bold text-text-primary text-sm tracking-tight">
                Opti<span className="neon-text">Toro</span>
              </span>
            </div>
            <span className="text-text-muted text-xs font-mono border border-bg-border px-2 py-0.5 rounded">
              AI Intelligence
            </span>
          </div>
          <div className="flex items-center gap-4">
            <DataFreshnessBar />
            <div className="flex items-center gap-1.5 text-xs text-text-muted font-mono">
              <span className="status-dot live" />
              <span className="text-neon-green-dim">LIVE</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <main className="max-w-screen-2xl mx-auto px-6 py-6 space-y-5">

        {/* Title + NL Query */}
        <div className="space-y-3">
          <div>
            <h1 className="text-xl font-bold text-text-primary">
              AI Cost & Usage{' '}
              <span className="neon-text">Intelligence Dashboard</span>
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              R&amp;D Operations · 4 departments · 23 employees · 14 tools · {loading ? '…' : `${allRows.length.toLocaleString()} records`}
            </p>
          </div>
          <NLQueryBar dataSummary={dataSummary} />
        </div>

        {/* ── Filter Bar ───────────────────────────────────────────────────── */}
        {!loading && (
          <FilterBar
            options={filterOptions}
            filters={filters}
            onChange={handleFilterChange}
            rowCount={rows.length}
            totalRows={allRows.length}
          />
        )}

        {/* ── KPI Cards ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total AI Spend"
            value={kpis ? `$${kpis.totalSpend.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : '—'}
            icon={DollarSign}
            subtitle={`${rows.length.toLocaleString()} records`}
            loading={loading}
          />
          <KpiCard
            title="Hours Saved"
            value={kpis ? `${kpis.totalHoursSaved.toLocaleString(undefined, { maximumFractionDigits: 0 })} hrs` : '—'}
            icon={Clock}
            subtitle="Across all tools"
            loading={loading}
          />
          <KpiCard
            title="Cost Per Hour Saved"
            value={kpis ? `$${kpis.costPerHourSaved.toFixed(2)}` : '—'}
            icon={TrendingUp}
            subtitle="Lower is better"
            loading={loading}
          />
          <KpiCard
            title="AI Arbitrage Index"
            value={kpis ? `${kpis.avgAAI.toFixed(0)}/100` : '—'}
            icon={Zap}
            subtitle="Portfolio efficiency"
            highlight
            loading={loading}
          />
        </div>

        {/* ── Charts + Insight Feed ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
          <div className="xl:col-span-3 space-y-5">
            <ScatterMatrix data={scatterData} loading={loading} />
            <SpendBreakdown data={monthlySpend} loading={loading} />
          </div>
          <div className="xl:col-span-2">
            <InsightFeed dataSummary={dataSummary} />
          </div>
        </div>

        {/* ── User Anomaly Chart (full width) ──────────────────────────────── */}
        <UserAnomalyChart data={userMetrics} loading={loading} />

        {/* ── Seat Util + What-If ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SeatUtilizationPanel data={seatUtil} loading={loading} />
          <WhatIfSimulator toolData={toolAAI} loading={loading} />
        </div>

        {/* ── AAI Leaderboard ──────────────────────────────────────────────── */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={15} className="text-neon-green" />
            <h3 className="font-semibold text-text-primary text-sm">
              AI Arbitrage Index — Tool Leaderboard
            </h3>
            <span className="text-xs text-text-muted ml-auto font-mono">
              Higher = More efficient spend
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="shimmer h-8 w-full rounded" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {toolAAI.map((tool, i) => {
                const barColor = tool.aai >= 60 ? '#39FF14' : tool.aai >= 35 ? '#f59e0b' : '#ef4444';
                return (
                  <div key={tool.tool} className="flex items-center gap-3 group">
                    <span className="text-xs text-text-muted font-mono w-5 text-right shrink-0">{i + 1}</span>
                    <div className="w-36 shrink-0">
                      <div className="text-xs font-medium text-text-primary truncate">{tool.tool}</div>
                      <div className="text-xs text-text-muted truncate">{tool.department}</div>
                    </div>
                    <div className="flex-1 h-2 bg-bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${tool.aai}%`, backgroundColor: barColor }}
                      />
                    </div>
                    <span
                      className="text-xs font-bold font-mono w-12 text-right shrink-0"
                      style={{ color: barColor }}
                    >
                      {tool.aai}/100
                    </span>
                    <span className="text-xs text-text-muted font-mono w-28 text-right shrink-0 hidden lg:block">
                      ${tool.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })} · {Math.round(tool.totalHours)}h
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <footer className="border-t border-bg-border pt-4 pb-6 flex items-center justify-between text-xs text-text-muted font-mono">
          <span>OptiToro AI Intelligence · Built for fintech R&amp;D Ops</span>
          <span>AAI formula: (hours_saved × complexity_mult) / cost_usd · normalized 0–100</span>
        </footer>
      </main>
    </div>
  );
}
