
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ProtectedRoute from '../components/ProtectedRoute';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);
const statusColor = { pending: 'bg-yellow-100 text-yellow-800', processing: 'bg-blue-100 text-blue-800', shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' };

function OrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my').then(({ data }) => {
      setOrders(data.orders);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">My Orders</h1>
      {!orders.length ? (
        <p className="mt-8 text-slate-500">No orders yet. <Link to="/shop" className="text-primary-600">Start shopping</Link></p>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((o) => (
            <Link key={o._id} to={`/orders/${o._id}`} className="block rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-primary-300">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm text-slate-500">#{o._id.slice(-8)}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor[o.status] || ''}`}>{o.status}</span>
              </div>
              <p className="mt-2 font-semibold">{formatAUD(o.totalPrice)} — {o.orderItems.length} item(s)</p>
              <p className="text-sm text-slate-500">{new Date(o.createdAt).toLocaleDateString('en-AU')}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return <ProtectedRoute><OrdersContent /></ProtectedRoute>;
}
