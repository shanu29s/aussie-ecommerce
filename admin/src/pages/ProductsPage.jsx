import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const formatAUD = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n);

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  const load = () => {
    api.get('/products?limit=100').then(({ data }) => setProducts(data.products));
  };

  useEffect(() => load(), []);

  const handleDelete = async (id) => {
    if (!confirm('Remove this product?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link to="/products/new" className="rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700">
          Add Product
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Stock</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="px-4 py-3">{formatAUD(p.price)}</td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3 space-x-2">
                  <Link to={`/products/${p._id}/edit`} className="text-primary-600 hover:underline">Edit</Link>
                  <button type="button" onClick={() => handleDelete(p._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
