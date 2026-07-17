import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';

const emptyItem = { name: '', quantity: 1, price: 0, gstPercent: 0, discount: 0 };

const InvoiceForm = ({ onClose, onCreated }) => {
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/customers', { params: { limit: 100 } }).then((res) => setCustomers(res.data.data));
  }, []);

  const updateItem = (i, field, value) => {
    const next = [...items];
    next[i][field] = field === 'name' ? value : Number(value);
    setItems(next);
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const calcLine = (item) => {
    const base = item.price * item.quantity - item.discount;
    return base + (base * item.gstPercent) / 100;
  };
  const grandTotal = items.reduce((sum, i) => sum + calcLine(i), 0);

  const submit = async () => {
    if (!customerId) return toast.error('Select a customer');
    setSaving(true);
    try {
      await api.post('/invoices', { customerId, items, dueDate: dueDate || undefined });
      toast.success('Invoice created');
      onCreated();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invoice');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <select className="input-field" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Select customer</option>
          {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input type="date" className="input-field" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>

      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input className="input-field col-span-4" placeholder="Item name" value={item.name} onChange={(e) => updateItem(i, 'name', e.target.value)} />
            <input className="input-field col-span-1" type="number" placeholder="Qty" value={item.quantity} onChange={(e) => updateItem(i, 'quantity', e.target.value)} />
            <input className="input-field col-span-2" type="number" placeholder="Price" value={item.price} onChange={(e) => updateItem(i, 'price', e.target.value)} />
            <input className="input-field col-span-2" type="number" placeholder="GST %" value={item.gstPercent} onChange={(e) => updateItem(i, 'gstPercent', e.target.value)} />
            <input className="input-field col-span-2" type="number" placeholder="Discount" value={item.discount} onChange={(e) => updateItem(i, 'discount', e.target.value)} />
            <button onClick={() => removeItem(i)} className="col-span-1 text-red-500"><FiTrash2 /></button>
          </div>
        ))}
      </div>

      <button onClick={addItem} className="btn-secondary flex items-center gap-2 text-sm"><FiPlus /> Add Item</button>

      <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700">
        <p className="font-bold">Grand Total: ₹{grandTotal.toFixed(2)}</p>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={submit} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Create Invoice'}</button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm;
