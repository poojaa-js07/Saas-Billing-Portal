import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiEdit2, FiSearch } from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset } = useForm();
  const { user } = useAuth();

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/customers', { params: { search } });
    setCustomers(data.data);
    setLoading(false);
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onSubmit = async (form) => {
    try {
      if (editing) {
        await api.put(`/customers/${editing._id}`, form);
        toast.success('Customer updated');
      } else {
        await api.post('/customers', form);
        toast.success('Customer added');
      }
      reset();
      setShowForm(false);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleEdit = (c) => {
    setEditing(c);
    reset(c);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    try {
      await api.delete(`/customers/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Customers</h1>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={() => {
            setEditing(null);
            reset({});
            setShowForm(true);
          }}
        >
          <FiPlus /> Add Customer
        </button>
      </div>

      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3 top-3 text-gray-400" />
        <input
          className="input-field pl-9"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="card grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className="input-field" placeholder="Name" {...register('name', { required: true })} />
          <input className="input-field" placeholder="Email" {...register('email')} />
          <input className="input-field" placeholder="Phone" {...register('phone')} />
          <input className="input-field" placeholder="GST Number" {...register('gstNumber')} />
          <input className="input-field md:col-span-2" placeholder="Billing Address" {...register('billingAddress')} />
          <div className="flex gap-2 md:col-span-2">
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
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Phone</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id} className="border-b border-gray-50 dark:border-gray-700">
                  <td className="py-2">{c.name}</td>
                  <td className="py-2">{c.email}</td>
                  <td className="py-2">{c.phone}</td>
                  <td className="py-2 text-right space-x-2">
                    <button onClick={() => handleEdit(c)} className="text-primary-600 hover:underline inline-flex items-center gap-1"><FiEdit2 size={14} /></button>
                    {user.role === 'company_admin' && (
                      <button onClick={() => handleDelete(c._id)} className="text-red-500 hover:underline inline-flex items-center gap-1"><FiTrash2 size={14} /></button>
                    )}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan="4" className="py-6 text-center text-gray-400">No customers found</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Customers;
