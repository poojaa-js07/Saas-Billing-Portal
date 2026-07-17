import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/companies');
    setCompanies(data.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (c) => {
    const action = c.status === 'active' ? 'suspend' : 'activate';
    try {
      await api.put(`/companies/${c._id}/${action}`);
      toast.success(`Company ${action}d`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Companies</h1>
      <div className="card overflow-x-auto">
        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-8" />)}</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2">Name</th><th className="py-2">Plan</th><th className="py-2">Status</th><th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c._id} className="border-b border-gray-50 dark:border-gray-700">
                  <td className="py-2">{c.name}</td>
                  <td className="py-2">{c.subscriptionPlan}</td>
                  <td className="py-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-2 text-right">
                    <button onClick={() => toggleStatus(c)} className="text-primary-600 hover:underline">
                      {c.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {companies.length === 0 && <tr><td colSpan="4" className="py-6 text-center text-gray-400">No companies yet</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Companies;
