import { useEffect, useState } from 'react';
import api from '../services/api';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => {
      setStats(data.stats);
      setRecentOrders(data.recentOrders);
    });
  }, []);

  if (!stats) return <p>Loading dashboard...</p>;

  const cards = [
    { label: 'Products', value: stats.totalProducts },
    { label: 'Orders', value: stats.totalOrders },
    { label: 'Customers', value: stats.totalUsers },
    { label: 'Revenue', value: formatAUD(stats.totalRevenue) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-10 text-lg font-semibold">Recent Orders</h2>
      <div className="mt-4 overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((o) => (
              <tr key={o._id} className="border-b">
                <td className="px-4 py-3 font-mono">#{o._id.slice(-8)}</td>
                <td className="px-4 py-3">{o.user?.name}</td>
                <td className="px-4 py-3">{formatAUD(o.totalPrice)}</td>
                <td className="px-4 py-3 capitalize">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
