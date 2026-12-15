import { useState } from 'react';
import { HeadphonesIcon, ArrowLeftIcon } from './Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage({ onSuccess, onNavigateLogin, onBack }) {
  const { signup } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [providerNotice, setProviderNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setProviderNotice('');

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername) {
      setError('Please enter a username.');
      return;
    }
    if (trimmedUsername.length > 50) {
      setError('Username must be 50 characters or fewer.');
      return;
    }
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setError('Please enter a valid email address (e.g. name@domain.com).');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await signup({ username: trimmedUsername, email: trimmedEmail, password });
      onSuccess();
    } catch (err) {
      if (err?.errors?.length) {
        setError(err.errors.map(issue => issue.message).join(' '));
      } else {
        setError(err?.message || 'Unable to create account. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleProviderClick = (provider) => {
    setError('');
    setProviderNotice(`${provider} sign-up is not connected yet. Please sign up with your username, email, and password above.`);
  };

  return (
    <div className="auth-page">
      <button type="button" className="auth-back-btn" onClick={onBack}>
        <ArrowLeftIcon size={16} />
        Back to BeatBuddy
      </button>

      <div className="auth-card">
        {/* BeatBuddy Brand Mark */}
        <div className="auth-logo-wrap">
          <div className="auth-logo-circle">
            <HeadphonesIcon size={24} style={{ color: '#000', stroke: '#000', strokeWidth: 2.5 }} />
          </div>
        </div>

        <h1 className="auth-title">Sign up to<br />start listening</h1>

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className="auth-field">
            <label htmlFor="signup-username" className="auth-label">Username</label>
            <input
              id="signup-username"
              type="text"
              className="auth-input"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
              autoComplete="username"
              disabled={submitting}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email" className="auth-label">Email address</label>
            <input
              id="signup-email"
              type="email"
              className="auth-input"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              autoComplete="email"
              disabled={submitting}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="signup-password" className="auth-label">Password</label>
            <input
              id="signup-password"
              type="password"
              className="auth-input"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              autoComplete="new-password"
              disabled={submitting}
            />
          </div>

          {error && <p className="auth-error-text">{error}</p>}

          <button type="submit" className="auth-primary-btn" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Next'}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        {providerNotice && (
          <div className="auth-notice-box" role="status">
            {providerNotice}
          </div>
        )}

        <div className="auth-providers">
          <button
            type="button"
            className="auth-provider-btn"
            onClick={() => handleProviderClick('Phone number')}
          >
            <span className="auth-provider-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
            </span>
            <span>Sign up with phone number</span>
          </button>

          <button
            type="button"
            className="auth-provider-btn"
            onClick={() => handleProviderClick('Google')}
          >
            <span className="auth-provider-icon">
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
            </span>
            <span>Sign up with Google</span>
          </button>

          <button
            type="button"
            className="auth-provider-btn"
            onClick={() => handleProviderClick('Apple')}
          >
            <span className="auth-provider-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
                <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
              </svg>
            </span>
            <span>Sign up with Apple</span>
          </button>
        </div>

        <div className="auth-footer">
          <p className="auth-footer-muted">Already have an account?</p>
          <button type="button" className="auth-footer-link" onClick={onNavigateLogin}>
            Log in
          </button>
        </div>
      </div>
    </div>
  );
}
