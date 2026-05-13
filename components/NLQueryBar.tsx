'use client';

import { useState, useRef } from 'react';
import { Search, Send, Loader2, Sparkles } from 'lucide-react';
import { DataSummary } from '@/lib/metrics';

const EXAMPLE_QUESTIONS = [
  'Which team had the worst CPHS?',
  'What\'s our most cost-efficient tool?',
  'Where is budget being wasted?',
  'Which department drives most value?',
];

interface NLQueryBarProps {
  dataSummary: DataSummary | null;
}

export default function NLQueryBar({ dataSummary }: NLQueryBarProps) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const submitQuery = async (q: string) => {
    if (!q.trim() || !dataSummary || loading) return;
    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q.trim(), summary: dataSummary }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { answer: ans } = await res.json();
      setAnswer(ans);
    } catch (err) {
      setError('Could not process query. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitQuery(question);
  };

  const handleChip = (q: string) => {
    setQuestion(q);
    submitQuery(q);
    inputRef.current?.focus();
  };

  return (
    <div className="glass-card p-5">
      {/* Input row */}
      <div className="relative flex items-center gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            ref={inputRef}
            id="nl-query-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your AI spend... e.g. 'Which team overspent this month?'"
            className="query-input"
            disabled={!dataSummary}
          />
        </div>
        <button
          id="nl-query-submit"
          onClick={() => submitQuery(question)}
          disabled={!question.trim() || loading || !dataSummary}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold
            bg-neon-green/10 text-neon-green border border-neon-green/20
            hover:bg-neon-green/20 disabled:opacity-40 disabled:cursor-not-allowed
            transition-all duration-200"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          Ask
        </button>
      </div>

      {/* Example chips */}
      <div className="flex flex-wrap gap-2 mt-3">
        <Sparkles size={12} className="text-text-muted mt-0.5 shrink-0" />
        {EXAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => handleChip(q)}
            className="text-xs text-text-muted hover:text-text-secondary border border-bg-border
              hover:border-neon-green/20 rounded-full px-3 py-1 transition-all duration-200
              hover:bg-white/5"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Answer display */}
      {(answer || error) && (
        <div className="mt-4 p-3 rounded-lg bg-white/3 border border-bg-border">
          {answer && (
            <div className="flex gap-2">
              <Sparkles size={14} className="text-neon-green shrink-0 mt-0.5" />
              <p className="text-sm text-text-primary leading-relaxed">{answer}</p>
            </div>
          )}
          {error && (
            <p className="text-sm text-alert-red">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
