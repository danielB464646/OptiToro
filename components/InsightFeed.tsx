'use client';

import { useEffect, useState, useRef } from 'react';
import { AlertTriangle, TrendingDown, TrendingUp, Zap, RefreshCw } from 'lucide-react';
import { DataSummary } from '@/lib/metrics';

interface Insight {
  id: string;
  type: 'anomaly' | 'optimization' | 'alert' | 'positive';
  title: string;
  body: string;
  severity: 'high' | 'medium' | 'low';
  metric?: string;
}

const TYPE_CONFIG = {
  anomaly: { icon: AlertTriangle, label: 'Anomaly', color: '#ef4444', bg: 'bg-red-500/10' },
  alert:   { icon: Zap,          label: 'Alert',   color: '#f59e0b', bg: 'bg-amber-500/10' },
  optimization: { icon: TrendingDown, label: 'Optimize', color: '#39FF14', bg: 'bg-green-500/10' },
  positive: { icon: TrendingUp, label: 'Signal', color: '#60a5fa', bg: 'bg-blue-500/10' },
};

interface InsightFeedProps {
  dataSummary: DataSummary | null;
}

// Build a lean payload — only send what the prompt actually needs
function buildLeanPayload(summary: DataSummary) {
  return {
    totalSpend: summary.totalSpend,
    totalHoursSaved: summary.totalHoursSaved,
    cphs: summary.cphs,
    avgAAI: summary.avgAAI,
    topTools: summary.topTools.slice(0, 4),
    bottomTools: summary.bottomTools.slice(0, 4),
    departmentSpend: summary.departmentSpend,
    // Limit months to just start/end
    months: [summary.months[0], summary.months[summary.months.length - 1]],
    // Max 3 flagged users
    flaggedUsers: summary.flaggedUsers.slice(0, 3),
  };
}

export default function InsightFeed({ dataSummary }: InsightFeedProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  // Only auto-fetch once when summary first becomes available
  // (not on every filter change, to avoid hammering the API)
  const hasFetchedRef = useRef(false);

  const fetchInsights = async (summary: DataSummary) => {
    setLoading(true);
    setError(null);

    try {
      const payload = buildLeanPayload(summary);
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.error ?? `HTTP ${res.status}`);
      }

      const { insights: newInsights, generatedAt: genAt } = json;
      setInsights(newInsights);
      setGeneratedAt(genAt);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      console.error('InsightFeed error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch once when data first loads
  useEffect(() => {
    if (dataSummary && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchInsights(dataSummary);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataSummary]);

  const handleRefresh = () => {
    if (dataSummary) fetchInsights(dataSummary);
  };

  return (
    <div className="glass-card p-5 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="status-dot live" />
          <h3 className="font-semibold text-text-primary text-sm">Smart Arbitrage Feed</h3>
        </div>
        <div className="flex items-center gap-2">
          {generatedAt && (
            <span className="text-xs text-text-muted font-mono">
              {new Date(generatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            onClick={handleRefresh}
            disabled={loading || !dataSummary}
            className="p-1.5 rounded-lg hover:bg-white/5 transition-colors text-text-muted hover:text-text-secondary disabled:opacity-40"
            title="Regenerate insights"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="text-xs text-text-muted mb-4 font-mono">
        Powered by Gemini 2.5 Flash · Live analysis
      </div>

      {/* Feed */}
      <div className="flex flex-col gap-3 flex-1 overflow-auto">
        {loading && (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="insight-card optimization" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="shimmer h-3 w-24 mb-2 rounded" />
                <div className="shimmer h-4 w-40 mb-2 rounded" />
                <div className="shimmer h-3 w-full rounded" />
                <div className="shimmer h-3 w-3/4 mt-1 rounded" />
              </div>
            ))}
          </>
        )}

        {error && !loading && (
          <div className="insight-card alert p-3">
            <div className="text-alert-amber text-xs font-mono mb-1 font-semibold">⚠ Feed Error</div>
            <div className="text-xs text-text-secondary">{error}</div>
            <button
              onClick={handleRefresh}
              className="mt-2 text-xs text-neon-green-dim hover:text-neon-green underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error &&
          insights.map((insight, i) => {
            const config = TYPE_CONFIG[insight.type] ?? TYPE_CONFIG.alert;
            const IconComp = config.icon;
            return (
              <div
                key={insight.id}
                className={`insight-card ${insight.type}`}
                style={{ animationDelay: `${i * 0.12}s` }}
              >
                {/* Badge row */}
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-semibold ${config.bg}`}
                    style={{ color: config.color }}
                  >
                    <IconComp size={10} />
                    {config.label}
                  </span>
                  {insight.metric && (
                    <span className="text-xs font-mono text-text-muted">{insight.metric}</span>
                  )}
                </div>

                {/* Title */}
                <div className="text-sm font-semibold text-text-primary mb-1">
                  {insight.title}
                </div>

                {/* Body */}
                <div className="text-xs text-text-secondary leading-relaxed">
                  {insight.body}
                </div>
              </div>
            );
          })}

        {!loading && !error && insights.length === 0 && dataSummary && (
          <div className="text-xs text-text-muted text-center py-8">
            No insights yet.{' '}
            <button onClick={handleRefresh} className="text-neon-green-dim underline">
              Generate
            </button>
          </div>
        )}

        {!dataSummary && !loading && (
          <div className="text-xs text-text-muted text-center py-8">
            Loading data…
          </div>
        )}
      </div>
    </div>
  );
}
