import { useEffect, useState } from 'react';
import api from '../../services/api';

const CustomerDashboard = () => {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    api.get('/invoices').then((res) => setInvoices(res.data.data));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Invoices</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
              <th className="py-2">Invoice #</th>
              <th className="py-2">Amount</th>
              <th className="py-2">Status</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv._id} className="border-b border-gray-50 dark:border-gray-700">
                <td className="py-2">{inv.invoiceNumber}</td>
                <td className="py-2">₹{inv.grandTotal.toFixed(2)}</td>
                <td className="py-2">{inv.status}</td>
                <td className="py-2">
                  <a href={`${import.meta.env.VITE_API_URL}/invoices/${inv._id}/pdf`} className="text-primary-600 hover:underline">
                    Download PDF
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerDashboard;
