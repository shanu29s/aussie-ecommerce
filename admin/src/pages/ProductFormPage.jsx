import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const CATEGORIES = ['Fashion', 'Home & Living', 'Outdoor', 'Health & Beauty', 'Sports', 'Electronics'];

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', description: '', brand: '', category: 'Fashion', price: '', stock: '', images: [''],
    featured: false, compareAtPrice: '',
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/products/${id}`).then(({ data }) => {
        const p = data.product;
        setForm({
          name: p.name,
          description: p.description,
          brand: p.brand || '',
          category: p.category,
          price: p.price,
          stock: p.stock,
          images: p.images?.length ? p.images : [''],
          featured: p.featured,
          compareAtPrice: p.compareAtPrice || '',
        });
      });
    }
  }, [id, isEdit]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, images: [data.url, ...f.images.filter(Boolean).slice(1)] }));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      images: form.images.filter(Boolean),
    };
    if (isEdit) await api.put(`/products/${id}`, payload);
    else await api.post('/products', payload);
    navigate('/products');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">{isEdit ? 'Edit' : 'Add'} Product</h1>
      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border px-4 py-2" />
        <textarea required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border px-4 py-2" rows={4} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border px-4 py-2">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-4">
          <input required type="number" step="0.01" placeholder="Price (AUD)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-lg border px-4 py-2" />
          <input type="number" placeholder="Compare at price" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} className="rounded-lg border px-4 py-2" />
          <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-lg border px-4 py-2" />
          <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="rounded-lg border px-4 py-2" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          Featured product
        </label>
        <div>
          <label className="block text-sm font-medium mb-2">Upload image (Cloudinary)</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
          {form.images[0] && <img src={form.images[0]} alt="" className="mt-2 h-24 rounded object-cover" />}
        </div>
        <input placeholder="Image URL (optional)" value={form.images[0] || ''} onChange={(e) => setForm({ ...form, images: [e.target.value] })} className="w-full rounded-lg border px-4 py-2" />
        <button type="submit" className="rounded-lg bg-primary-600 px-6 py-2 text-white hover:bg-primary-700">
          {isEdit ? 'Update' : 'Create'} Product
        </button>
      </form>
    </div>
  );
}
