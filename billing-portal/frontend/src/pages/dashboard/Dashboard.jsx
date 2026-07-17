import { useAuth } from '../../context/AuthContext';
import SuperAdminDashboard from './SuperAdminDashboard';
import CompanyDashboard from './CompanyDashboard';
import CustomerDashboard from './CustomerDashboard';

const Dashboard = () => {
  const { user } = useAuth();
  if (user.role === 'super_admin') return <SuperAdminDashboard />;
  if (user.role === 'customer') return <CustomerDashboard />;
  return <CompanyDashboard />;
};

export default Dashboard;
