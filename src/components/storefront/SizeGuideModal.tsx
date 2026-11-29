import { useState } from 'react';
import { DEFAULT_SIZE_GUIDE } from '../../lib/constants';
import { useStore } from '../../store/StoreContext';
import { Modal } from '../common/Modal';

export function SizeGuideModal() {
  const { sizeGuideOpen, setSizeGuideOpen } = useStore();
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  const toCm = (inchesStr: string) => {
    const val = parseFloat(inchesStr.replace('"', ''));
    return Number.isNaN(val) ? inchesStr : `${Math.round(val * 2.54)} cm`;
  };

  return (
    <Modal
      open={sizeGuideOpen}
      onClose={() => setSizeGuideOpen(false)}
      title="Size Assurance Guide"
      subtitle="Relaxed contemporary Pakistani streetwear measurements"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-text">
            Measured flat across garment. True to size for relaxed drape.
          </p>
          <div className="inline-flex rounded-lg border border-border-subtle p-0.5 bg-surface-secondary">
            <button
              type="button"
              onClick={() => setUnit('in')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                unit === 'in' ? 'bg-primary-container text-white' : 'text-muted-text'
              }`}
            >
              Inches
            </button>
            <button
              type="button"
              onClick={() => setUnit('cm')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                unit === 'cm' ? 'bg-primary-container text-white' : 'text-muted-text'
              }`}
            >
              CM
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-border-subtle rounded-lg">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="bg-surface-secondary text-xs uppercase text-muted-text border-b border-border-subtle">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Size</th>
                <th className="px-4 py-2.5 font-semibold">Chest</th>
                <th className="px-4 py-2.5 font-semibold">Length</th>
                <th className="px-4 py-2.5 font-semibold">Shoulder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {DEFAULT_SIZE_GUIDE.map((row) => (
                <tr key={row.size} className="hover:bg-surface-secondary/50">
                  <td className="px-4 py-2.5 font-bold text-on-surface">{row.size}</td>
                  <td className="px-4 py-2.5 text-body-text">
                    {unit === 'in' ? row.chest : toCm(row.chest)}
                  </td>
                  <td className="px-4 py-2.5 text-body-text">
                    {unit === 'in' ? row.length : toCm(row.length)}
                  </td>
                  <td className="px-4 py-2.5 text-body-text">
                    {unit === 'in' ? row.shoulder : toCm(row.shoulder)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg bg-primary-fixed/40 p-3.5 text-xs text-on-surface space-y-1">
          <p className="font-semibold">7-Day Size Exchange Across Pakistan</p>
          <p className="text-body-text">
            If your fit feels snug or oversized, message us on WhatsApp within 7 days of Cash on Delivery pickup for an easy doorstep size swap.
          </p>
        </div>
      </div>
    </Modal>
  );
}
