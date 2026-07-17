import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { register: registerCompany } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      await registerCompany(formData);
      toast.success('Account created! Check your email to verify.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="card w-full max-w-sm">
        <h1 className="text-2xl font-bold text-primary-700 mb-1">Create your company</h1>
        <p className="text-sm text-gray-500 mb-6">Start your free plan</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <input placeholder="Company name" className="input-field" {...register('companyName', { required: true })} />
          <input placeholder="Your name" className="input-field" {...register('name', { required: true })} />
          <input type="email" placeholder="Email" className="input-field" {...register('email', { required: true })} />
          <input placeholder="Phone" className="input-field" {...register('phone')} />
          <input type="password" placeholder="Password" className="input-field" {...register('password', { required: true, minLength: 6 })} />
          {errors.password && <p className="text-red-500 text-xs">Password must be at least 6 characters</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="mt-4 text-sm text-center">
          Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
