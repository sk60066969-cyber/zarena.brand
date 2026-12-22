import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/ui/Bits';
import Logo from '../components/brand/Logo';
import { IS_LIVE } from '../lib/config';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await login(form);
      navigate(state?.from ?? '/account', { replace: true });
    } catch (err) {
      setError(err.message || 'We could not sign you in.');
    } finally { setBusy(false); }
  };

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <Logo variant="stacked" markHeight={56} showTagline={false} className="mb-10" />
        <h1 className="display text-center text-3xl text-maroon">Welcome back</h1>
        <p className="mt-2 text-center text-sm text-charcoal/55">Sign in to see your orders and wishlist.</p>

        {!IS_LIVE && (
          <div className="mt-6">
            <Alert>
              Demo mode: any password works and the account lives only in this browser.
              Register once, then sign in with the same email.
            </Alert>
          </div>
        )}

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="field" autoComplete="email"
                   value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required className="field" autoComplete="current-password"
                   value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error && <Alert tone="error">{error}</Alert>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-charcoal/55">
          No account yet? <Link to="/register" className="text-maroon underline">Register</Link>
        </p>
      </div>
    </div>
  );
}
