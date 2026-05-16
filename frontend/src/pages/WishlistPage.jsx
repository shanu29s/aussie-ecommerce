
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Wishlist</h1>
      {!wishlist.length ? (
        <p className="mt-8 text-slate-500">Your wishlist is empty. <Link to="/shop" className="text-primary-600">Browse shop</Link></p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} onAddCart={addToCart} onToggleWishlist={toggle} inWishlist />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return <ProtectedRoute><WishlistContent /></ProtectedRoute>;
}
