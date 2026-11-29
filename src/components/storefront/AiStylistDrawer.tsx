import React, { useState } from 'react';
import { fetchProducts } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { getEffectiveUnitPrice } from '../../lib/cartMath';
import { Modal } from '../common/Modal';

export function AiStylistDrawer() {
  const { aiStylistOpen, aiStylistContextProduct, closeAiStylist } = useStore();

  const [question, setQuestion] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [fitPreference, setFitPreference] = useState('Relaxed');
  const [occasion, setOccasion] = useState('Lahore / Islamabad winter evening');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setAdvice(null);
    try {
      const products = await fetchProducts();
      const catalog = products.slice(0, 12).map((p) => ({
        name: p.name,
        slug: p.slug,
        price_pkr: getEffectiveUnitPrice(p.price, p.sale_price, p.is_on_sale),
        sizes: p.sizes,
        category: p.category?.name,
      }));

      const composedQuestion = aiStylistContextProduct
        ? `Regarding "${aiStylistContextProduct}": ${question || 'What size should I pick and what pairs well with it?'}`
        : question;

      const res = await fetch('/api/ai/style-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: composedQuestion,
          heightCm,
          weightKg,
          fitPreference,
          occasion,
          catalog,
        }),
      });
      const data = (await res.json()) as { advice?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not retrieve styling advice.');
      }
      setAdvice(data.advice || 'No recommendation returned.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach Fit Advisor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={aiStylistOpen}
      onClose={closeAiStylist}
      title="AI Fit & Styling Advisor"
      subtitle={
        aiStylistContextProduct
          ? `Tailored advice for ${aiStylistContextProduct}`
          : 'Get exact size picks & outfit pairings from our live catalog'
      }
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Height (cm)
            </label>
            <input
              type="number"
              min={120}
              max={220}
              placeholder="e.g. 176"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              min={35}
              max={160}
              placeholder="e.g. 72"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Fit Preference
            </label>
            <select
              value={fitPreference}
              onChange={(e) => setFitPreference(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            >
              <option value="Tailored / Slim">Tailored / Slim</option>
              <option value="Relaxed">Relaxed</option>
              <option value="Oversized Streetwear">Oversized</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-on-surface mb-1">
            City / Occasion
          </label>
          <input
            type="text"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="e.g. University casual in Karachi, or evening dinner in Islamabad"
            className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-on-surface mb-1">
            Styling or Sizing Question
          </label>
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about hoodie layering, shoe pairing, or which size fits best..."
            className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">
            {loading ? 'hourglass_top' : 'auto_awesome'}
          </span>
          <span>{loading ? 'Thinking through your fit...' : 'Get Styling & Size Advice'}</span>
        </button>

        {error && (
          <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-xs leading-relaxed">
            {error}
          </div>
        )}

        {advice && (
          <div className="p-4 rounded-xl bg-surface-secondary border border-primary-fixed text-sm text-body-text whitespace-pre-line leading-relaxed">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-container mb-2">
              Stylist Recommendation
            </p>
            {advice}
          </div>
        )}
      </form>
    </Modal>
  );
}
