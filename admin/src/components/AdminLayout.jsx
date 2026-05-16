import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-slate-900 text-white shrink-0">
        <div className="border-b border-slate-700 p-6">
          <h1 className="text-xl font-bold">AussieMart Admin</h1>
          <p className="text-sm text-slate-400">{user?.email}</p>
        </div>
        <nav className="p-4 space-y-1">
          <Link to="/" className="block rounded-lg px-4 py-2 hover:bg-slate-800">Dashboard</Link>
          <Link to="/products" className="block rounded-lg px-4 py-2 hover:bg-slate-800">Products</Link>
          <Link to="/orders" className="block rounded-lg px-4 py-2 hover:bg-slate-800">Orders</Link>
        </nav>
        <button type="button" onClick={handleLogout} className="m-4 w-[calc(100%-2rem)] rounded-lg bg-slate-800 py-2 text-sm hover:bg-slate-700">
          Logout
        </button>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
