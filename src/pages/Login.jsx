import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Droplet, ShieldCheck, Waves } from 'lucide-react';
import Logo from '../components/Logo';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (localStorage.getItem('paani.demo.auth') === '1') {
    return <Navigate to={location.state?.from || '/app'} replace />;
  }

  function submit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    // Frontend-only demo sign-in. Replace with API authentication when the backend is ready.
    window.setTimeout(() => {
      localStorage.setItem('paani.demo.auth', '1');
      localStorage.setItem('paani.demo.user', email.trim());
      navigate(location.state?.from || '/app', { replace: true });
    }, 350);
  }

  return (
    <main className="login-page">
      <div className="login-top wrap">
        <Link to="/" aria-label="Back to Paani Alert home"><Logo /></Link>
        <Link to="/" className="login-back"><ArrowLeft size={15}/> Back to website</Link>
      </div>
      <div className="login-layout">
        <section className="login-story">
          <div className="login-story-inner">
            <span className="login-kicker"><span/> KARACHI WATER INTELLIGENCE</span>
            <h1>Make every drop <em>count.</em></h1>
            <p>Sign in to follow local water issues, share what you see, and help your neighborhood build a clearer picture.</p>
            <div className="login-story-points">
              <div><span><Waves size={18}/></span><div><b>See your neighborhood</b><small>Local reports and water conditions in one view.</small></div></div>
              <div><span><ShieldCheck size={18}/></span><div><b>Keep reports transparent</b><small>Follow updates from report to resolution.</small></div></div>
              <div><span><Droplet size={18}/></span><div><b>Help your community</b><small>Confirm issues and add useful local context.</small></div></div>
            </div>
          </div>
          <div className="login-decoration"><span/><span/><span/><div><Droplet size={54}/></div></div>
          <small className="login-footnote">COMMUNITY-POWERED WATER INTELLIGENCE · KARACHI</small>
        </section>
        <section className="login-form-side">
          <div className="login-card">
            <div className="login-mobile-brand"><Logo/></div>
            <span className="eyebrow">WELCOME BACK</span>
            <h2>Sign in to Paani Alert</h2>
            <p className="login-subtitle">Access your water intelligence dashboard.</p>
            <form onSubmit={submit}>
              <label htmlFor="login-email">Email address</label>
              <div className="login-input"><Mail size={17}/><input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required/></div>
              <label htmlFor="login-password">Password</label>
              <div className="login-input"><LockKeyhole size={17}/><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6}/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
              {error && <p className="login-error" role="alert">{error}</p>}
              <button className="button button-primary login-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17}/></button>
            </form>
            <div className="login-demo-note"><ShieldCheck size={16}/><span><b>Frontend demo mode</b><small>Any valid email and a password of 6+ characters will sign in. Backend authentication will be connected later.</small></span></div>
            <div className="login-bottom">New to Paani Alert? <Link to="/">Explore the platform</Link></div>
          </div>
        </section>
      </div>
    </main>
  );
}
