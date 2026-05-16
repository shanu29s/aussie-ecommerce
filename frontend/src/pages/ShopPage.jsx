import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pages, setPages] = useState(1);
  const [wishlistIds, setWishlistIds] = useState([]);
  const { user } = useAuth();
  const { addToCart } = useCart();

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const featured = searchParams.get('featured') || '';
  const page = searchParams.get('page') || '1';

  useEffect(() => {
    api.get('/products/categories/list').then(({ data }) => setCategories(data.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: '12' });
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    if (featured) params.set('featured', featured);

    api
      .get(`/products?${params}`)
      .then(({ data }) => {
        setProducts(data.products);
        setPages(data.pages);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load products');
        setLoading(false);
      });
  }, [category, search, featured, page]);

  useEffect(() => {
    if (user) {
      api.get('/wishlist').then(({ data }) => setWishlistIds(data.wishlist.map((p) => p._id)));
    }
  }, [user]);

  const toggleWishlist = async (productId) => {
    if (!user) return;
    const { data } = await api.post(`/wishlist/${productId}`);
    setWishlistIds(data.wishlist.map((p) => p._id));
  };

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Shop</h1>
      <Alert message={error} onClose={() => setError('')} />

      <div className="mt-6 flex flex-col gap-8 lg:flex-row">
        <aside className="lg:w-56 shrink-0">
          <h2 className="font-semibold text-slate-900">Categories</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <button
                type="button"
                onClick={() => updateFilter('category', '')}
                className={`w-full rounded px-3 py-2 text-left text-sm ${!category ? 'bg-primary-100 text-primary-700' : 'hover:bg-slate-100'}`}
              >
                All
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => updateFilter('category', cat)}
                  className={`w-full rounded px-3 py-2 text-left text-sm ${category === cat ? 'bg-primary-100 text-primary-700' : 'hover:bg-slate-100'}`}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="flex-1">
          <form
            className="mb-6"
            onSubmit={(e) => {
              e.preventDefault();
              updateFilter('search', e.target.q.value.trim());
            }}
          >
            <input
              name="q"
              defaultValue={search}
              placeholder="Search products..."
              className="w-full rounded-lg border border-slate-300 px-4 py-2 md:hidden"
            />
          </form>

          {loading ? (
            <LoadingSpinner />
          ) : products.length === 0 ? (
            <p className="py-12 text-center text-slate-500">No products found.</p>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onAddCart={user ? addToCart : undefined}
                    onToggleWishlist={user ? toggleWishlist : undefined}
                    inWishlist={wishlistIds.includes(product._id)}
                  />
                ))}
              </div>
              {pages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateFilter('page', String(p))}
                      className={`rounded px-4 py-2 text-sm ${Number(page) === p ? 'bg-primary-600 text-white' : 'bg-slate-100'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
