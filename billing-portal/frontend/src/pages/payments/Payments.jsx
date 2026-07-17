import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [pending, setPending] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/payments').then((res) => setPayments(res.data.data));
    if (user.role !== 'customer') {
      api.get('/payments/pending').then((res) => setPending(res.data.data));
    }
  }, [user.role]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payments</h1>

      {user.role !== 'customer' && (
        <div className="card">
          <h2 className="font-semibold mb-3">Pending Amounts by Customer</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2">Customer</th><th className="py-2">Invoices</th><th className="py-2 text-right">Pending</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 dark:border-gray-700">
                  <td className="py-2">{p.customerName}</td>
                  <td className="py-2">{p.invoiceCount}</td>
                  <td className="py-2 text-right">₹{p.totalPending.toFixed(2)}</td>
                </tr>
              ))}
              {pending.length === 0 && <tr><td colSpan="3" className="py-4 text-center text-gray-400">No pending payments</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold mb-3">Payment History</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
              <th className="py-2">Invoice</th><th className="py-2">Customer</th><th className="py-2">Amount</th><th className="py-2">Method</th><th className="py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id} className="border-b border-gray-50 dark:border-gray-700">
                <td className="py-2">{p.invoiceId?.invoiceNumber}</td>
                <td className="py-2">{p.customerId?.name}</td>
                <td className="py-2">₹{p.amount.toFixed(2)}</td>
                <td className="py-2 capitalize">{p.method}</td>
                <td className="py-2">{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {payments.length === 0 && <tr><td colSpan="5" className="py-4 text-center text-gray-400">No payments recorded</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payments;
