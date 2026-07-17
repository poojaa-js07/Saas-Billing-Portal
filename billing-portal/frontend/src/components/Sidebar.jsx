import { NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiBox,
  FiFileText,
  FiDollarSign,
  FiSettings,
  FiBriefcase,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const linksByRole = {
  super_admin: [
    { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
    { to: '/companies', label: 'Companies', icon: FiBriefcase },
    { to: '/settings', label: 'Settings', icon: FiSettings },
  ],
  company_admin: [
    { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
    { to: '/customers', label: 'Customers', icon: FiUsers },
    { to: '/products', label: 'Products', icon: FiBox },
    { to: '/invoices', label: 'Invoices', icon: FiFileText },
    { to: '/payments', label: 'Payments', icon: FiDollarSign },
    { to: '/settings', label: 'Settings', icon: FiSettings },
  ],
  employee: [
    { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
    { to: '/customers', label: 'Customers', icon: FiUsers },
    { to: '/products', label: 'Products', icon: FiBox },
    { to: '/invoices', label: 'Invoices', icon: FiFileText },
  ],
  customer: [
    { to: '/dashboard', label: 'My Invoices', icon: FiFileText },
    { to: '/payments', label: 'Payment History', icon: FiDollarSign },
  ],
};

const Sidebar = () => {
  const { user } = useAuth();
  const links = linksByRole[user?.role] || [];

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 flex flex-col">
      <div className="h-16 flex items-center px-6 font-bold text-lg text-primary-600">
        Billing Portal
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-700/20 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
