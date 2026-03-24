import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: 'somsundar77@gmail.com', password: 'password123' },
  });
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (values) => {
    try {
      await login(values);
      toast.success('Welcome back');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const input = 'mt-1 w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <AuthShell
      title="Sign in to TaskFlow"
      subtitle="Use the seeded demo account or create your own."
      footer={<span>New here? <Link className="text-blue-600" to="/register">Create an account</Link></span>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-zinc-300">Email</label>
          <input className={input} {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-zinc-300">Password</label>
          <input type="password" className={input} {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })} />
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
        </div>
        <button disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 text-white py-2.5 text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="text-xs text-slate-500 dark:text-zinc-400">Demo login: somsundar77@gmail.com / password123</p>
      </form>
    </AuthShell>
  );
}
