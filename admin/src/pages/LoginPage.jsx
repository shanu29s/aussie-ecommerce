import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@aussie.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-bold">Admin Login</h1>
        <p className="mt-1 text-sm text-slate-500">AussieMart Administration</p>
        {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-6 w-full rounded-lg border px-4 py-2" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-3 w-full rounded-lg border px-4 py-2" />
        <button type="submit" className="mt-6 w-full rounded-lg bg-primary-600 py-3 font-medium text-white hover:bg-primary-700">
          Sign In
        </button>
        <p className="mt-4 text-xs text-slate-400 text-center">Default: admin@aussie.com / admin123</p>
      </form>
    </div>
  );
}
