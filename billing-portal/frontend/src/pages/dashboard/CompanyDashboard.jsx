import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { FiDollarSign, FiUsers, FiFileText, FiBox } from 'react-icons/fi';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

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

const CompanyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/company')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
    );
  }

  const chartData = {
    labels: data.monthlyRevenue.map((m) => `${m._id.month}/${m._id.year}`),
    datasets: [
      {
        label: 'Revenue',
        data: data.monthlyRevenue.map((m) => m.revenue),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79,70,229,0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={FiDollarSign} label="Revenue" value={data.cards.revenue.toFixed(2)} prefix="₹" />
        <StatCard icon={FiUsers} label="Customers" value={data.cards.customers} />
        <StatCard icon={FiFileText} label="Invoices" value={data.cards.invoices} />
        <StatCard icon={FiBox} label="Products" value={data.cards.products} />
        <StatCard icon={FiUsers} label="Employees" value={data.cards.employees} />
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Monthly Revenue</h2>
        {data.monthlyRevenue.length > 0 ? (
          <Line data={chartData} />
        ) : (
          <p className="text-sm text-gray-500">No revenue data yet.</p>
        )}
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Recent Activity</h2>
        <ul className="space-y-2">
          {data.recentActivities.length === 0 && <p className="text-sm text-gray-500">No recent activity.</p>}
          {data.recentActivities.map((a) => (
            <li key={a._id} className="text-sm text-gray-600 dark:text-gray-300 flex justify-between border-b border-gray-100 dark:border-gray-700 pb-2">
              <span>{a.description}</span>
              <span className="text-gray-400">{new Date(a.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CompanyDashboard;
