import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/ui/Bits';
import Logo from '../components/brand/Logo';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setNotice('');
    if (form.password.length < 8) return setError('Please choose a password of at least 8 characters.');
    setBusy(true);
    try {
      const { needsConfirmation } = await register(form);
      if (needsConfirmation) {
        setNotice('Almost there — check your inbox and confirm your email address, then sign in.');
      } else {
        navigate('/account', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'We could not create your account.');
    } finally { setBusy(false); }
  };

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <Logo variant="stacked" markHeight={56} showTagline={false} className="mb-10" />
        <h1 className="display text-center text-3xl text-maroon">Create your account</h1>
        <p className="mt-2 text-center text-sm text-charcoal/55">
          Faster checkout, order tracking and a wishlist that follows you.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="full_name">Full name</label>
            <input id="full_name" required className="field" autoComplete="name"
                   value={form.full_name} onChange={set('full_name')} />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone number</label>
            <input id="phone" type="tel" required className="field" autoComplete="tel"
                   placeholder="03XX XXXXXXX" value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label className="label" htmlFor="reg-email">Email</label>
            <input id="reg-email" type="email" required className="field" autoComplete="email"
                   value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="label" htmlFor="reg-password">Password</label>
            <input id="reg-password" type="password" required minLength={8} className="field"
                   autoComplete="new-password" value={form.password} onChange={set('password')} />
            <p className="mt-1.5 text-[11px] text-charcoal/45">At least 8 characters.</p>
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Creating your account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-charcoal/55">
          Already registered? <Link to="/login" className="text-maroon underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
