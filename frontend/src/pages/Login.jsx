import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/Common.jsx';
import { errorText } from '../api/client';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { const u = await login(email, password); nav(loc.state?.from || (u.role === 'admin' ? '/admin/bookings' : '/'), { replace: true }); }
    catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  };
  const fill = (e, p) => { setEmail(e); setPassword(p); };

  return (
    <form className="card auth-card" onSubmit={submit}>
      <h2>Welcome back</h2>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      <Alert>{error}</Alert>
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <p className="muted center">New here? <Link to="/register">Create an account</Link></p>
      <div className="demo-box">
        <span>Demo logins</span>
        <button type="button" className="btn btn-ghost" onClick={() => fill('user@example.com', 'User@12345')}>User</button>
        <button type="button" className="btn btn-ghost" onClick={() => fill('admin@vehiclebook.com', 'Admin@12345')}>Admin</button>
      </div>
    </form>
  );
}
