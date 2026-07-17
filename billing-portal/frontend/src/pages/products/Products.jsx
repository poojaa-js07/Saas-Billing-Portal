import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiEdit2 } from 'react-icons/fi';
import api from '../../services/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/products');
    setProducts(data.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (form) => {
    const payload = { ...form, price: Number(form.price), gstPercent: Number(form.gstPercent || 0), stock: Number(form.stock || 0) };
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product added');
      }
      reset(); setShowForm(false); setEditing(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Deleted');
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Products</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => { setEditing(null); reset({}); setShowForm(true); }}>
          <FiPlus /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="card grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className="input-field" placeholder="Name" {...register('name', { required: true })} />
          <input className="input-field" placeholder="Category" {...register('category')} />
          <input className="input-field" placeholder="Barcode" {...register('barcode')} />
          <input className="input-field" type="number" step="0.01" placeholder="Price" {...register('price', { required: true })} />
          <input className="input-field" type="number" step="0.01" placeholder="GST %" {...register('gstPercent')} />
          <input className="input-field" type="number" placeholder="Stock" {...register('stock')} />
          <div className="flex gap-2 md:col-span-3">
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Save'}</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-8" />)}</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2">Name</th><th className="py-2">Category</th><th className="py-2">Price</th><th className="py-2">GST%</th><th className="py-2">Stock</th><th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 dark:border-gray-700">
                  <td className="py-2">{p.name}</td>
                  <td className="py-2">{p.category}</td>
                  <td className="py-2">₹{p.price}</td>
                  <td className="py-2">{p.gstPercent}%</td>
                  <td className="py-2">{p.stock}</td>
                  <td className="py-2 text-right space-x-2">
                    <button onClick={() => { setEditing(p); reset(p); setShowForm(true); }} className="text-primary-600"><FiEdit2 size={14} /></button>
                    <button onClick={() => handleDelete(p._id)} className="text-red-500"><FiTrash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="6" className="py-6 text-center text-gray-400">No products yet</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Products;
