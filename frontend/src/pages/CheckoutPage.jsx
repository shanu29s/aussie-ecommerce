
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
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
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
    </div>
  );
}

export default function CheckoutPage() {
  return <ProtectedRoute><CheckoutContent /></ProtectedRoute>;
}
