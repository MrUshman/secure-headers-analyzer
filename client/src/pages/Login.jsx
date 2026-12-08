import { useState } from 'react';
import { useNavigate, Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthForm from '../components/AuthForm';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const initialEmail = location.state?.registeredEmail || '';
  const signupNotice = location.state?.signupSuccess
    ? 'Account created successfully. Please sign in with your credentials.'
    : '';

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (creds) => {
    setError('');
    setLoading(true);
    try {
      await login(creds);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-8 space-y-4">
      <AuthForm
        mode="login"
        onSubmit={handleSubmit}
        error={error}
        notice={signupNotice}
        initialEmail={initialEmail}
        loading={loading}
      />
      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        Need an account?{' '}
        <Link to="/register" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
