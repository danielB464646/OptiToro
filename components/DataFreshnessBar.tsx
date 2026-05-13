'use client';

import { Database, ChevronRight } from 'lucide-react';

export default function DataFreshnessBar() {
  const lastDate = '2026-05-10';

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg border border-bg-border bg-white/2 text-xs">
      <div className="flex items-center gap-1.5 text-text-muted">
        <Database size={11} />
        <span className="font-mono">Data as of {lastDate}</span>
      </div>
      <span className="text-bg-border">|</span>
      <div className="group relative">
        <button className="text-text-muted hover:text-text-secondary transition-colors flex items-center gap-1">
          Production architecture
          <ChevronRight size={11} />
        </button>
        {/* Tooltip */}
        <div className="absolute right-0 top-6 w-72 glass-card p-3 text-xs text-text-secondary
          invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200
          z-50 leading-relaxed border border-bg-border shadow-card">
          <div className="font-semibold text-text-primary mb-1">In Production, this would:</div>
          <ul className="space-y-1 text-text-muted">
            <li className="flex gap-1.5"><ChevronRight size={10} className="mt-0.5 shrink-0" />Ingest via billing API webhooks (OpenAI, Anthropic, Google Cloud)</li>
            <li className="flex gap-1.5"><ChevronRight size={10} className="mt-0.5 shrink-0" />Pull seat data from vendor APIs (GitHub, Notion, Atlassian)</li>
            <li className="flex gap-1.5"><ChevronRight size={10} className="mt-0.5 shrink-0" />Store to BigQuery with dbt transforms, updated hourly</li>
            <li className="flex gap-1.5"><ChevronRight size={10} className="mt-0.5 shrink-0" />Add per-team RBAC so team leads see only their department</li>
            <li className="flex gap-1.5"><ChevronRight size={10} className="mt-0.5 shrink-0" />Weekly Gemini digest delivered via Slack or email</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
