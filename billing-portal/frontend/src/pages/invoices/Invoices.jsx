import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiDownload, FiMail } from 'react-icons/fi';
import api from '../../services/api';
import InvoiceForm from './InvoiceForm';

const statusColors = {
  Paid: 'bg-green-100 text-green-700',
  Pending: 'bg-yellow-100 text-yellow-700',
  Cancelled: 'bg-red-100 text-red-700',
};

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/invoices');
    setInvoices(data.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const downloadPdf = async (id, num) => {
    const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url; a.download = `${num}.pdf`; a.click();
  };

  const emailInvoice = async (id) => {
    try {
      await api.post(`/invoices/${id}/email`);
      toast.success('Invoice emailed to customer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send email');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Invoices</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(true)}>
          <FiPlus /> New Invoice
        </button>
      </div>

      {showForm && (
        <InvoiceForm
          onClose={() => setShowForm(false)}
          onCreated={() => { setShowForm(false); load(); }}
        />
      )}

      <div className="card overflow-x-auto">
        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-8" />)}</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2">Invoice #</th><th className="py-2">Customer</th><th className="py-2">Total</th><th className="py-2">Status</th><th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id} className="border-b border-gray-50 dark:border-gray-700">
                  <td className="py-2">{inv.invoiceNumber}</td>
                  <td className="py-2">{inv.customerId?.name}</td>
                  <td className="py-2">₹{inv.grandTotal.toFixed(2)}</td>
                  <td className="py-2"><span className={`px-2 py-1 rounded-full text-xs ${statusColors[inv.status]}`}>{inv.status}</span></td>
                  <td className="py-2 text-right space-x-2">
                    <button onClick={() => downloadPdf(inv._id, inv.invoiceNumber)} className="text-primary-600" title="Download PDF"><FiDownload size={14} /></button>
                    <button onClick={() => emailInvoice(inv._id)} className="text-primary-600" title="Email invoice"><FiMail size={14} /></button>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && <tr><td colSpan="5" className="py-6 text-center text-gray-400">No invoices yet</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Invoices;
