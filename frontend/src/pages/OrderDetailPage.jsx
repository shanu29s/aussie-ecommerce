
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ProtectedRoute from '../components/ProtectedRoute';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

function OrderDetailContent() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/orders/${id}`),
      api.get(`/orders/track/${id}`),
    ]).then(([orderRes]) => {
      setOrder(orderRes.data.order);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!order) return <p className="py-20 text-center">Order not found</p>;

  const steps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = steps.indexOf(order.status);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/orders" className="text-sm text-primary-600 hover:underline">← Back to orders</Link>
      <h1 className="mt-4 text-3xl font-bold">Order #{order._id.slice(-8)}</h1>
      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold">Tracking</h2>
        <div className="mt-4 flex justify-between">
          {steps.map((s, i) => (
            <div key={s} className={`text-center text-xs ${i <= currentStep ? 'text-primary-600 font-semibold' : 'text-slate-400'}`}>
              <div className={`mx-auto h-3 w-3 rounded-full ${i <= currentStep ? 'bg-primary-600' : 'bg-slate-200'}`} />
              <p className="mt-1 capitalize">{s}</p>
            </div>
          ))}
        </div>
        {order.trackingNumber && <p className="mt-4 text-sm">Tracking: <strong>{order.trackingNumber}</strong></p>}
      </div>
      <div className="mt-6 space-y-3">
        {order.orderItems.map((item, i) => (
          <div key={i} className="flex justify-between rounded-lg border p-3">
            <span>{item.name} x{item.qty}</span>
            <span>{formatAUD(item.price * item.qty)}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-right text-xl font-bold">Total: {formatAUD(order.totalPrice)}</p>
    </div>
  );
}

export default function OrderDetailPage() {
  return <ProtectedRoute><OrderDetailContent /></ProtectedRoute>;
}
