import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProtectedRoute from '../components/ProtectedRoute';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

function CartContent() {
  const { cart, loading, updateQty, removeItem } = useCart();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner />;

  const items = cart?.items || [];
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);

  if (!items.length) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="text-slate-500">Your cart is empty.</p>
        <Link to="/shop" className="mt-4 inline-block text-primary-600 hover:underline">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Shopping Cart</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product._id} className="flex gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <img src={item.product.images?.[0]} alt="" className="h-24 w-24 rounded-lg object-cover" />
              <div className="flex-1">
                <h3 className="font-semibold">{item.product.name}</h3>
                <p className="text-primary-600 font-medium">{formatAUD(item.product.price)}</p>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    value={item.qty}
                    onChange={(e) => updateQty(item.product._id, Number(e.target.value))}
                    className="w-16 rounded border px-2 py-1"
                  />
                  <button type="button" onClick={() => removeItem(item.product._id)} className="text-sm text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 h-fit">
          <h2 className="font-bold text-lg">Order Summary</h2>
          <p className="mt-4 flex justify-between"><span>Subtotal</span><span>{formatAUD(subtotal)}</span></p>
          <p className="text-sm text-slate-500 mt-1">Free shipping on orders over $150</p>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="mt-6 w-full rounded-lg bg-primary-600 py-3 font-medium text-white hover:bg-primary-700"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <ProtectedRoute>
      <CartContent />
    </ProtectedRoute>
  );
}
