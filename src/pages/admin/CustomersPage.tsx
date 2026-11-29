import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchAllOrdersAdmin,
  fetchCustomersAdmin,
} from '../../services/storeBackend';
import { formatPKR, formatShortDate } from '../../lib/format';
import { AdminCustomerSummary, Order } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { Modal } from '../../components/common/Modal';
import { StatusPill } from '../../components/common/StatusPill';

export function CustomersPage() {
  const { showToast } = useStore();
  const [customers, setCustomers] = useState<AdminCustomerSummary[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminCustomerSummary | null>(null);

  useEffect(() => {
    Promise.all([fetchCustomersAdmin(), fetchAllOrdersAdmin()])
      .then(([c, o]) => {
        setCustomers(c);
        setOrders(o);
      })
      .catch(() => showToast('Customer data could not be loaded. Refresh and try again.', 'error'));
  }, [showToast]);

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        (c.full_name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q),
    );
  }, [customers, search]);

  const selectedOrders = useMemo(() => {
    if (!selected) return [];
    return orders.filter(
      (o) =>
        (o.user_id && o.user_id === selected.id) ||
        (selected.phone && o.customer_phone === selected.phone),
    );
  }, [orders, selected]);

  return (
    <AdminLayout
      title="Customers"
      subtitle={`${customers.length} registered & COD guest buyers`}
    >
      <div className="space-y-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, email, or phone..."
          className="w-full px-4 py-2.5 rounded-lg border border-border-subtle bg-white text-sm"
        />

        <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-secondary text-[11px] uppercase text-muted-text border-b border-border-subtle">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-secondary/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-on-surface">{c.full_name || 'Guest'}</p>
                      <p className="text-xs text-muted-text">{c.email || 'COD Guest'}</p>
                    </td>
                    <td className="px-4 py-3 text-body-text">{c.phone || '—'}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{c.orders_count}</td>
                    <td className="px-4 py-3 font-bold text-primary-container tabular-nums">
                      {formatPKR(c.total_spent)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-text">
                      {formatShortDate(c.joined_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(c)}
                        className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-primary-container hover:border-primary-container"
                      >
                        View Orders
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.full_name || 'Customer Orders'}
        subtitle={selected?.phone || selected?.email || ''}
      >
        {selectedOrders.length === 0 ? (
          <p className="text-sm text-muted-text">No orders placed yet.</p>
        ) : (
          <div className="space-y-3">
            {selectedOrders.map((o) => (
              <Link
                key={o.id}
                to={`/admin/orders/${o.id}`}
                onClick={() => setSelected(null)}
                className="flex items-center justify-between p-3.5 rounded-xl border border-border-subtle hover:border-primary-container"
              >
                <div>
                  <p className="font-bold text-sm text-primary-container">{o.order_number}</p>
                  <p className="text-xs text-muted-text">
                    {formatShortDate(o.created_at)} • {o.city}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <p className="font-bold text-sm tabular-nums">{formatPKR(o.total)}</p>
                  <StatusPill status={o.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
