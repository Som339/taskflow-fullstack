import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { register: signup } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    try {
      await signup({ name: values.name, email: values.email, password: values.password });
      toast.success('Account created');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const input = 'mt-1 w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <AuthShell
      title="Create your TaskFlow account"
      subtitle="Set up your workspace and start managing projects."
      footer={<span>Already have an account? <Link className="text-blue-600" to="/login">Sign in</Link></span>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-zinc-300">Full name</label>
          <input className={input} {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Minimum 2 characters' } })} />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>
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
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-zinc-300">Confirm password</label>
          <input type="password" className={input} {...register('confirmPassword', { validate: (value) => value === watch('password') || 'Passwords do not match' })} />
          {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>}
        </div>
        <button disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 text-white py-2.5 text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
