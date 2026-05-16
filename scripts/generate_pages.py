#!/usr/bin/env python3
"""Generate remaining frontend pages with correct JSX tags."""
from pathlib import Path

P = Path(__file__).resolve().parents[1] / 'frontend' / 'src' / 'pages'
P.mkdir(parents=True, exist_ok=True)

def fix(s):
    return s.replace('__D__', 'div')

files = {
'WishlistPage.jsx': fix('''
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ProtectedRoute from '../components/ProtectedRoute';
import { useCart } from '../context/CartContext';

function WishlistContent() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get('/wishlist').then(({ data }) => {
      setWishlist(data.wishlist);
      setLoading(false);
    });
  }, []);

  const toggle = async (id) => {
    const { data } = await api.post(`/wishlist/${id}`);
    setWishlist(data.wishlist);
  };

  if (loading) return <LoadingSpinner />;
  return (
    <__D__ className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Wishlist</h1>
      {!wishlist.length ? (
        <p className="mt-8 text-slate-500">Your wishlist is empty. <Link to="/shop" className="text-primary-600">Browse shop</Link></p>
      ) : (
        <__D__ className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} onAddCart={addToCart} onToggleWishlist={toggle} inWishlist />
          ))}
        </__D__>
      )}
    </__D__>
  );
}

export default function WishlistPage() {
  return <ProtectedRoute><WishlistContent /></ProtectedRoute>;
}
'''),

'CheckoutPage.jsx': fix('''
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import ProtectedRoute from '../components/ProtectedRoute';

const AU_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];

function CheckoutContent() {
  const { cart, loading: cartLoading } = useCart();
  const [address, setAddress] = useState({ street: '', suburb: '', state: 'NSW', postcode: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data: orderData } = await api.post('/orders', { shippingAddress: address });
      const { data: payData } = await api.post('/payments/create-checkout-session', {
        orderId: orderData.order._id,
      });
      window.location.href = payData.url;
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
      setSubmitting(false);
    }
  };

  if (cartLoading) return <LoadingSpinner />;
  const items = cart?.items || [];
  if (!items.length) return <p className="py-20 text-center">Cart is empty</p>;

  return (
    <__D__ className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <Alert message={error} onClose={() => setError('')} />
      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold">Shipping Address (Australia)</h2>
        <input required placeholder="Street address" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <input required placeholder="Suburb" value={address.suburb} onChange={(e) => setAddress({ ...address, suburb: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <select value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} className="w-full rounded-lg border px-4 py-2">
          {AU_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input required placeholder="Postcode" pattern="[0-9]{4}" value={address.postcode} onChange={(e) => setAddress({ ...address, postcode: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <p className="text-sm text-slate-500">Payment via Stripe (AUD). GST included in product prices.</p>
        <button type="submit" disabled={submitting} className="w-full rounded-lg bg-primary-600 py-3 font-medium text-white hover:bg-primary-700 disabled:opacity-50">
          {submitting ? 'Redirecting to Stripe...' : 'Pay with Stripe'}
        </button>
      </form>
    </__D__>
  );
}

export default function CheckoutPage() {
  return <ProtectedRoute><CheckoutContent /></ProtectedRoute>;
}
'''),

'ProfilePage.jsx': fix('''
import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import ProtectedRoute from '../components/ProtectedRoute';

function ProfileContent() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', form);
      setUser(data.user);
      setMessage('Profile updated');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <__D__ className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">My Profile</h1>
      <Alert type="success" message={message} onClose={() => setMessage('')} />
      <Alert message={error} onClose={() => setError('')} />
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="w-full rounded-lg border px-4 py-2" />
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full rounded-lg border px-4 py-2" />
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="w-full rounded-lg border px-4 py-2" />
        <button type="submit" className="rounded-lg bg-primary-600 px-6 py-2 text-white">Save Changes</button>
      </form>
    </__D__>
  );
}

export default function ProfilePage() {
  return <ProtectedRoute><ProfileContent /></ProtectedRoute>;
}
'''),

'OrdersPage.jsx': fix('''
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
    <__D__ className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">My Orders</h1>
      {!orders.length ? (
        <p className="mt-8 text-slate-500">No orders yet. <Link to="/shop" className="text-primary-600">Start shopping</Link></p>
      ) : (
        <__D__ className="mt-8 space-y-4">
          {orders.map((o) => (
            <Link key={o._id} to={`/orders/${o._id}`} className="block rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-primary-300">
              <__D__ className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm text-slate-500">#{o._id.slice(-8)}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor[o.status] || ''}`}>{o.status}</span>
              </__D__>
              <p className="mt-2 font-semibold">{formatAUD(o.totalPrice)} — {o.orderItems.length} item(s)</p>
              <p className="text-sm text-slate-500">{new Date(o.createdAt).toLocaleDateString('en-AU')}</p>
            </Link>
          ))}
        </__D__>
      )}
    </__D__>
  );
}

export default function OrdersPage() {
  return <ProtectedRoute><OrdersContent /></ProtectedRoute>;
}
'''),

'OrderDetailPage.jsx': fix('''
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
    <__D__ className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/orders" className="text-sm text-primary-600 hover:underline">← Back to orders</Link>
      <h1 className="mt-4 text-3xl font-bold">Order #{order._id.slice(-8)}</h1>
      <__D__ className="mt-6 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold">Tracking</h2>
        <__D__ className="mt-4 flex justify-between">
          {steps.map((s, i) => (
            <__D__ key={s} className={`text-center text-xs ${i <= currentStep ? 'text-primary-600 font-semibold' : 'text-slate-400'}`}>
              <__D__ className={`mx-auto h-3 w-3 rounded-full ${i <= currentStep ? 'bg-primary-600' : 'bg-slate-200'}`} />
              <p className="mt-1 capitalize">{s}</p>
            </__D__>
          ))}
        </__D__>
        {order.trackingNumber && <p className="mt-4 text-sm">Tracking: <strong>{order.trackingNumber}</strong></p>}
      </__D__>
      <__D__ className="mt-6 space-y-3">
        {order.orderItems.map((item, i) => (
          <__D__ key={i} className="flex justify-between rounded-lg border p-3">
            <span>{item.name} x{item.qty}</span>
            <span>{formatAUD(item.price * item.qty)}</span>
          </__D__>
        ))}
      </__D__>
      <p className="mt-4 text-right text-xl font-bold">Total: {formatAUD(order.totalPrice)}</p>
    </__D__>
  );
}

export default function OrderDetailPage() {
  return <ProtectedRoute><OrderDetailContent /></ProtectedRoute>;
}
'''),
}

for name, content in files.items():
    text = content.replace('<__D__', '<div').replace('</__D__>', '</div>')
    (P / name).write_text(text)
    print('wrote', name)

print('done')
