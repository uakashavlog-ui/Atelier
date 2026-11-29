import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllOrdersAdmin } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { ALL_ORDER_STATUSES, PAKISTAN_CITIES } from '../../lib/constants';
import { escapeCsvCell, formatPKR, formatShortDate } from '../../lib/format';
import { uploadTextFileToDrive } from '../../lib/googleAuth';
import { Order, OrderStatus } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { StatusPill } from '../../components/common/StatusPill';

export function OrdersListPage() {
  const { showToast, brandDisplayName } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('all');

  const [driveExportOpen, setDriveExportOpen] = useState(false);
  const [exportingDrive, setExportingDrive] = useState(false);

  useEffect(() => {
    fetchAllOrdersAdmin()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusTab !== 'all' && o.status !== statusTab) return false;
      if (cityFilter !== 'all' && o.city !== cityFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          o.order_number.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.customer_phone.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [orders, statusTab, cityFilter, search]);

  const buildCsvString = () => {
    const header = [
      'Order Number',
      'Date',
      'Customer',
      'Phone',
      'City',
      'Address',
      'Items Count',
      'Subtotal PKR',
      'Discount PKR',
      'Shipping PKR',
      'Total PKR',
      'Status',
    ];
    const rows = filtered.map((o) => [
      o.order_number,
      formatShortDate(o.created_at),
      o.customer_name,
      o.customer_phone,
      o.city,
      o.address_line,
      (o.items || []).reduce((s, i) => s + i.quantity, 0),
      o.subtotal,
      o.discount_amount,
      o.shipping_fee,
      o.total,
      o.status,
    ]);
    return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvString();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} order(s) to CSV.`, 'success');
  };

  const handleExportToDrive = async () => {
    setExportingDrive(true);
    try {
      const csv = buildCsvString();
      const uploaded = await uploadTextFileToDrive({
        filename: `${brandDisplayName.replace(/\s+/g, '_')}_Orders_${new Date().toISOString().slice(0, 10)}.csv`,
        mimeType: 'text/csv',
        content: csv,
      });
      setDriveExportOpen(false);
      showToast(`Saved "${uploaded.name}" to your Google Drive!`, 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Google Drive export failed.', 'error');
    } finally {
      setExportingDrive(false);
    }
  };

  return (
    <AdminLayout
      title="Orders Management"
      subtitle={`${filtered.length} matching Cash on Delivery order(s)`}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-3.5 py-2 rounded-lg border border-border-subtle bg-white text-xs font-semibold text-on-surface hover:bg-surface-secondary inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span className="hidden sm:inline">CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setDriveExportOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
            <span>Export to Drive</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['all', ...ALL_ORDER_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusTab(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap border transition-colors ${
                statusTab === st
                  ? 'bg-primary-container text-white border-primary-container'
                  : 'bg-white text-body-text border-border-subtle hover:border-primary-container'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order #, Customer name, or Phone..."
            className="px-4 py-2.5 rounded-lg border border-border-subtle bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
          <select
            aria-label="Filter by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg border border-border-subtle bg-white text-sm"
          >
            <option value="all">All Pakistan Cities</option>
            {PAKISTAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-text">Loading orders...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-text">
              No orders match your current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-secondary text-[11px] uppercase text-muted-text border-b border-border-subtle">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Total (PKR)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filtered.map((o) => (
                    <tr key={o.id} className="hover:bg-surface-secondary/50">
                      <td className="px-4 py-3 font-bold text-primary-container">
                        <Link to={`/admin/orders/${o.id}`} className="hover:underline">
                          {o.order_number}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-text">
                        {formatShortDate(o.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-on-surface">{o.customer_name}</p>
                        <p className="text-xs text-muted-text">{o.customer_phone}</p>
                      </td>
                      <td className="px-4 py-3 text-body-text">{o.city}</td>
                      <td className="px-4 py-3 font-bold tabular-nums">{formatPKR(o.total)}</td>
                      <td className="px-4 py-3">
                        <StatusPill status={o.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:border-primary-container"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={driveExportOpen}
        onClose={() => setDriveExportOpen(false)}
        onConfirm={handleExportToDrive}
        loading={exportingDrive}
        title="Export Orders CSV to Google Drive"
        description={`Upload a CSV report containing ${filtered.length} Cash on Delivery order(s) to your connected Google Drive account?`}
        confirmLabel="Upload to Google Drive"
      />
    </AdminLayout>
  );
}
