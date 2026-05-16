import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => {
      setProduct(data.product);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleAddCart = async () => {
    if (!user) return navigate('/login');
    await addToCart(product._id, qty);
    setSuccess('Added to cart');
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await api.post(`/products/${id}/reviews`, review);
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setReview({ rating: 5, comment: '' });
      setSuccess('Review submitted');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!product) return <p className="py-20 text-center">Product not found</p>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <div className="grid gap-8 lg:grid-cols-2">
        <img src={product.images?.[0]} alt={product.name} className="rounded-xl object-cover w-full aspect-square bg-slate-100" />
        <div>
          <p className="text-sm text-primary-600 font-medium">{product.category}</p>
          <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
          <p className="mt-2 text-2xl font-bold">{formatAUD(product.price)}</p>
          <p className="mt-4 text-slate-600">{product.description}</p>
          <p className="mt-2 text-sm text-slate-500">Stock: {product.stock} | GST included</p>
          <div className="mt-6 flex items-center gap-4">
            <input type="number" min="1" max={product.stock} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-20 rounded border px-3 py-2" />
            <button type="button" onClick={handleAddCart} className="rounded-lg bg-primary-600 px-6 py-3 text-white font-medium hover:bg-primary-700">Add to Cart</button>
          </div>
        </div>
      </div>
      <section className="mt-12">
        <h2 className="text-xl font-bold">Reviews ({product.numReviews})</h2>
        {user && (
          <form onSubmit={handleReview} className="mt-4 max-w-lg space-y-3 rounded-lg border p-4">
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })} className="rounded border px-3 py-2">
              {[5,4,3,2,1].map((r) => <option key={r} value={r}>{r} stars</option>)}
            </select>
            <textarea required value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} placeholder="Your review" className="w-full rounded border px-3 py-2" rows={3} />
            <button type="submit" className="rounded-lg bg-primary-600 px-4 py-2 text-white">Submit Review</button>
          </form>
        )}
        <div className="mt-6 space-y-4">
          {product.reviews?.map((r) => (
            <div key={r._id} className="rounded-lg border p-4">
              <p className="font-medium">{r.name} — {'★'.repeat(r.rating)}</p>
              <p className="mt-1 text-slate-600">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
