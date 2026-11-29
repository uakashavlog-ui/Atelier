import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchDashboardAnalyticsAdmin } from '../../services/storeBackend';
import { ALL_ORDER_STATUSES, ORDER_STATUS_META } from '../../lib/constants';
import { formatPKR, formatShortDate } from '../../lib/format';
import { Order, OrderStatus, Product } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AiInsightsPanel } from '../../components/admin/AiInsightsPanel';
import { StatusPill } from '../../components/common/StatusPill';

interface DashboardData {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockCount: number;
  lowStockProducts: Product[];
  recentOrders: Order[];
  revenueSeries: Array<{ day: string; revenue: number }>;
  statusCounts: Record<OrderStatus, number>;
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardAnalyticsAdmin()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Live Cash on Delivery revenue, order velocity, and inventory health"
      actions={
        <Link
          to="/admin/products/new"
          className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>New Product</span>
        </Link>
      }
    >
      {loading || !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-border-subtle p-4 sm:p-5">
              <p className="text-xs font-semibold text-muted-text uppercase tracking-wider">
                Total Revenue
              </p>
              <p className="font-headline-lg text-2xl font-bold text-primary-container mt-1 tabular-nums">
                {formatPKR(data.totalRevenue)}
              </p>
              <p className="text-[11px] text-status-success font-medium mt-1">
                Active COD orders
              </p>
            </div>

            <div className="bg-white rounded-xl border border-border-subtle p-4 sm:p-5">
              <p className="text-xs font-semibold text-muted-text uppercase tracking-wider">
                Total Orders
              </p>
              <p className="font-headline-lg text-2xl font-bold text-on-surface mt-1 tabular-nums">
                {data.totalOrders}
              </p>
              <p className="text-[11px] text-muted-text mt-1">
                {data.statusCounts.pending} awaiting confirmation
              </p>
            </div>

            <div className="bg-white rounded-xl border border-border-subtle p-4 sm:p-5">
              <p className="text-xs font-semibold text-muted-text uppercase tracking-wider">
                Catalog & Customers
              </p>
              <p className="font-headline-lg text-2xl font-bold text-on-surface mt-1 tabular-nums">
                {data.totalProducts} / {data.totalCustomers}
              </p>
              <p className="text-[11px] text-muted-text mt-1">Products / Active buyers</p>
            </div>

            <div className="bg-white rounded-xl border border-border-subtle p-4 sm:p-5">
              <p className="text-xs font-semibold text-muted-text uppercase tracking-wider">
                Low Stock Alerts
              </p>
              <p
                className={`font-headline-lg text-2xl font-bold mt-1 tabular-nums ${
                  data.lowStockCount > 0 ? 'text-status-warning' : 'text-status-success'
                }`}
              >
                {data.lowStockCount}
              </p>
              <p className="text-[11px] text-muted-text mt-1">Items with ≤ 5 units left</p>
            </div>
          </div>

          {/* Revenue Chart + Status Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6">
            <div className="bg-white rounded-xl border border-border-subtle p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-headline-md font-bold text-base text-on-surface">
                    Revenue Trend (PKR)
                  </h2>
                  <p className="text-xs text-muted-text">Recent storefront COD performance</p>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.revenueSeries}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                    />
                    <Tooltip
                      formatter={(val) => [formatPKR(Number(val ?? 0)), 'Revenue']}
                      contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#revGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
              <h2 className="font-headline-md font-bold text-base text-on-surface">
                Orders by Status
              </h2>
              <div className="space-y-3">
                {ALL_ORDER_STATUSES.map((st) => {
                  const count = data.statusCounts[st] || 0;
                  const pct =
                    data.totalOrders > 0 ? Math.round((count / data.totalOrders) * 100) : 0;
                  const meta = ORDER_STATUS_META[st];
                  return (
                    <div key={st} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-on-surface">{meta.label}</span>
                        <span className="text-muted-text tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-container-low overflow-hidden">
                        <div
                          className={`h-full rounded-full ${meta.dotClass}`}
                          style={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* AI Operations Insights */}
          <AiInsightsPanel
            snapshot={{
              totalRevenuePKR: data.totalRevenue,
              totalOrders: data.totalOrders,
              statusCounts: data.statusCounts,
              lowStockProducts: data.lowStockProducts.map((p) => ({
                name: p.name,
                sku: p.sku,
                stock: p.stock_quantity,
              })),
              recentOrders: data.recentOrders.map((o) => ({
                orderNumber: o.order_number,
                city: o.city,
                totalPKR: o.total,
                status: o.status,
              })),
            }}
          />

          {/* Recent Orders & Low Stock */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-6">
            <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
              <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="font-headline-md font-bold text-base text-on-surface">
                  Recent COD Orders
                </h2>
                <Link
                  to="/admin/orders"
                  className="text-xs font-semibold text-primary-container hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-secondary text-[11px] uppercase text-muted-text border-b border-border-subtle">
                    <tr>
                      <th className="px-4 py-2.5">Order #</th>
                      <th className="px-4 py-2.5">Customer</th>
                      <th className="px-4 py-2.5">Total</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {data.recentOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-surface-secondary/50">
                        <td className="px-4 py-3 font-semibold">
                          <Link
                            to={`/admin/orders/${o.id}`}
                            className="text-primary-container hover:underline"
                          >
                            {o.order_number}
                          </Link>
                          <p className="text-[11px] text-muted-text font-normal">
                            {formatShortDate(o.created_at)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-on-surface">{o.customer_name}</p>
                          <p className="text-xs text-muted-text">{o.city}</p>
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums">{formatPKR(o.total)}</td>
                        <td className="px-4 py-3">
                          <StatusPill status={o.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
              <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="font-headline-md font-bold text-base text-on-surface">
                  Low Stock Alerts
                </h2>
                <Link
                  to="/admin/products"
                  className="text-xs font-semibold text-primary-container hover:underline"
                >
                  Manage Stock
                </Link>
              </div>
              <div className="divide-y divide-border-subtle">
                {data.lowStockProducts.length === 0 ? (
                  <p className="p-5 text-sm text-muted-text">All products are well stocked.</p>
                ) : (
                  data.lowStockProducts.map((p) => (
                    <Link
                      key={p.id}
                      to={`/admin/products/${p.id}/edit`}
                      className="p-4 flex items-center justify-between gap-3 hover:bg-surface-secondary/50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-on-surface truncate">{p.name}</p>
                        <p className="text-xs text-muted-text">{p.sku}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 tabular-nums ${
                          p.stock_quantity === 0
                            ? 'bg-status-sale/15 text-status-sale'
                            : 'bg-status-warning/15 text-status-warning'
                        }`}
                      >
                        {p.stock_quantity} left
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
