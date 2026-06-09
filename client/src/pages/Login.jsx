import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ClockIcon } from '../components/icons.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-full">
      {/* Left brand panel (dark) */}
      <div className="hidden flex-1 flex-col justify-between bg-sidebar p-12 text-cream lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold text-ink">
            <ClockIcon width={22} height={22} />
          </div>
          <span className="text-xl font-bold">ShiftTrack</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">
            Track every shift.
            <br />
            <span className="text-gold">Measure every dollar.</span>
          </h1>
          <p className="mt-4 max-w-md text-cream/60">
            Clock in, clock out, and log revenue with a clean, professional dashboard built
            for teams.
          </p>
        </div>
        <p className="text-xs uppercase tracking-wider text-cream/40">
          Employee Shift Tracking System
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center bg-cream p-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="label">Welcome back</div>
            <h2 className="mt-1 text-3xl font-bold text-ink">Sign in</h2>
            <p className="mt-2 text-sm text-muted">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input mt-2"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input mt-2"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            <button type="submit" disabled={submitting} className="btn-gold w-full">
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            Accounts are created by your administrator.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
