import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Settings = () => {
  const { user } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { register, handleSubmit, reset } = useForm();
  const [saving, setSaving] = useState(false);

  const changePassword = async (data) => {
    setSaving(true);
    try {
      await api.post('/auth/forgot-password', { email: user.email });
      toast.success('Password reset link sent to your email');
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="card">
        <h2 className="font-semibold mb-3">Profile</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">Name: {user.name}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">Email: {user.email}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">Role: {user.role.replace('_', ' ')}</p>
      </div>

      <div className="card flex justify-between items-center">
        <div>
          <h2 className="font-semibold">Dark Mode</h2>
          <p className="text-sm text-gray-500">Toggle light/dark theme</p>
        </div>
        <button onClick={toggleDarkMode} className="btn-secondary">{darkMode ? 'Switch to Light' : 'Switch to Dark'}</button>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-3">Change Password</h2>
        <form onSubmit={handleSubmit(changePassword)}>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Sending...' : 'Send Password Reset Email'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
