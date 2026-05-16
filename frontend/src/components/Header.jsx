import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🇦🇺</span>
          <span className="text-xl font-bold text-primary-700">AussieMart</span>
        </Link>

        <form
          className="hidden flex-1 max-w-md md:block"
          onSubmit={(e) => {
            e.preventDefault();
            const q = e.target.search.value.trim();
            if (q) navigate(`/shop?search=${encodeURIComponent(q)}`);
          }}
        >
          <input
            name="search"
            type="search"
            placeholder="Search products..."
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </form>

        <nav className="flex items-center gap-3 sm:gap-5">
          <Link to="/shop" className="text-sm font-medium text-slate-600 hover:text-primary-600">
            Shop
          </Link>
          {user ? (
            <>
              <Link to="/wishlist" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                Wishlist
              </Link>
              <Link to="/cart" className="relative text-sm font-medium text-slate-600 hover:text-primary-600">
                Cart
                {cartCount > 0 && (
                  <span className="absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-xs text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                {user.name?.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium hover:bg-slate-200"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-primary-600">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
