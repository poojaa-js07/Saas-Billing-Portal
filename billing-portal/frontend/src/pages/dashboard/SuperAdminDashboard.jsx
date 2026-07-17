import { useEffect, useState } from 'react';
import { FiBriefcase, FiUsers, FiDollarSign, FiCheckCircle } from 'react-icons/fi';
import api from '../../services/api';

const StatCard = ({ icon: Icon, label, value, prefix = '' }) => (
  <div className="card flex items-center gap-4">
    <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-700/20 text-primary-600">
      <Icon size={22} />
    </div>
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-bold">{prefix}{value}</p>
    </div>
  </div>
);

const SuperAdminDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard/super-admin').then((res) => setData(res.data.data));
  }, []);

  if (!data) return <div className="skeleton h-40" />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Platform Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiBriefcase} label="Total Companies" value={data.cards.totalCompanies} />
        <StatCard icon={FiCheckCircle} label="Active Companies" value={data.cards.activeCompanies} />
        <StatCard icon={FiUsers} label="Total Users" value={data.cards.totalUsers} />
        <StatCard icon={FiDollarSign} label="Total Revenue" value={data.cards.totalRevenue.toFixed(2)} prefix="₹" />
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Top Companies by Revenue</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
              <th className="py-2">Company</th>
              <th className="py-2 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.revenueByCompany.map((c) => (
              <tr key={c._id} className="border-b border-gray-50 dark:border-gray-700">
                <td className="py-2">{c.companyName}</td>
                <td className="py-2 text-right">₹{c.revenue.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
