import React, { useState } from 'react';
import { useStore } from '../../store/StoreContext';

interface AiInsightsPanelProps {
  snapshot: unknown;
}

export function AiInsightsPanel({ snapshot }: AiInsightsPanelProps) {
  const { adminToken } = useStore();
  const [prompt, setPrompt] = useState(
    'Summarize COD revenue health, restock priorities, and top city opportunities.',
  );
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/admin-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ prompt, snapshot }),
      });
      const data = (await res.json()) as { analysis?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate store insights.');
      }
      setAnalysis(data.analysis || 'No insights returned.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Insight request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-container">
            <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            <span>Operations Intelligence</span>
          </div>
          <h3 className="font-headline-md font-bold text-base text-on-surface mt-0.5">
            AI Store & Inventory Analyst
          </h3>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="flex-1 px-3.5 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
          placeholder="Ask about stockouts, top categories, or COD trends..."
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
        >
          {loading ? 'Analyzing...' : 'Run Analysis'}
        </button>
      </form>

      {error && (
        <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs">
          {error}
        </div>
      )}

      {analysis && (
        <div className="p-4 rounded-xl bg-surface-secondary border border-primary-fixed text-sm text-body-text whitespace-pre-line leading-relaxed">
          {analysis}
        </div>
      )}
    </div>
  );
}
