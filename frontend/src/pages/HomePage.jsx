import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    api.get('/products?featured=true&limit=4').then(({ data }) => {
      setFeatured(data.products);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/wishlist').then(({ data }) => {
        setWishlistIds(data.wishlist.map((p) => p._id));
      });
    }
  }, [user]);

  const toggleWishlist = async (productId) => {
    if (!user) return;
    const { data } = await api.post(`/wishlist/${productId}`);
    setWishlistIds(data.wishlist.map((p) => p._id));
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Shop Australian.<br />Shipped Nationwide.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-primary-100">
            Discover quality products from local brands. Free shipping on orders over $150 AUD.
          </p>
          <Link
            to="/shop"
            className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-primary-700 shadow-lg transition hover:bg-primary-50"
          >
            Shop Now
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddCart={user ? addToCart : undefined}
                onToggleWishlist={user ? toggleWishlist : undefined}
                inWishlist={wishlistIds.includes(product._id)}
              />
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Link to="/shop" className="text-primary-600 font-medium hover:underline">
            View all products →
          </Link>
        </div>
      </section>
    </div>
  );
}
