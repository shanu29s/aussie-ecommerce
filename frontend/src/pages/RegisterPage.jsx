
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12" >
      <h1 className="text-3xl font-bold text-center">Create account</h1>
      <Alert message={error} onClose={() => setError('')} />
      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <input placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <input type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <input type="password" placeholder="Password (min 6)" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary-600 py-3 text-white font-medium disabled:opacity-50">{loading ? 'Creating...' : 'Sign Up'}</button>
      </form>
      <p className="mt-6 text-center text-sm">Have an account? <Link to="/login" className="text-primary-600">Sign in</Link></p>
    </div>
  );
}
