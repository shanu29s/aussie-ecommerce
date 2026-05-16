import { useEffect, useState } from 'react';
import api from '../services/api';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);
const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);

  const load = () => api.get('/orders').then(({ data }) => setOrders(data.orders));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status, trackingNumber) => {
    await api.put(`/orders/${id}`, { status, trackingNumber });
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Orders</h1>
      <div className="mt-6 space-y-4">
        {orders.map((o) => (
          <div key={o._id} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-mono text-sm text-slate-500">#{o._id.slice(-8)}</p>
                <p className="font-medium">{o.user?.name} — {o.user?.email}</p>
                <p className="text-sm">{formatAUD(o.totalPrice)} · {o.orderItems.length} items</p>
              </div>
              <select
                value={o.status}
                onChange={(e) => updateStatus(o._id, e.target.value, o.trackingNumber)}
                className="rounded border px-3 py-1 text-sm"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <input
              placeholder="Tracking number"
              defaultValue={o.trackingNumber || ''}
              onBlur={(e) => updateStatus(o._id, o.status, e.target.value)}
              className="mt-3 w-full max-w-xs rounded border px-3 py-1 text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
