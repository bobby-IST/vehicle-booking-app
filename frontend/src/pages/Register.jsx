import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/Common.jsx';
import { errorText } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { await register({ ...form, phone: form.phone || undefined }); nav('/', { replace: true }); }
    catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  };

  return (
    <form className="card auth-card" onSubmit={submit}>
      <h2>Create your account</h2>
      <label>Full name<input value={form.name} onChange={on('name')} required minLength="2" /></label>
      <label>Email<input type="email" value={form.email} onChange={on('email')} required /></label>
      <label>Phone (optional)<input value={form.phone} onChange={on('phone')} placeholder="+919876543210" /></label>
      <label>Password<input type="password" value={form.password} onChange={on('password')} required minLength="8" /><small className="muted">8+ characters, with a letter and a number</small></label>
      <Alert>{error}</Alert>
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      <p className="muted center">Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
