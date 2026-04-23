import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const emailTrim = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    // TODO: wire to auth provider forgot-password API.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSuccess(true);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <Link to="/login">← Back to Login</Link>
        <h1 className="auth-title">Reset Your Password</h1>
        <p style={{ color: 'var(--gray-600)', marginBottom: '1rem' }}>
          Enter your registered email address and we&apos;ll send you a reset link.
        </p>
        {success ? (
          <div style={{ color: '#20d9a0' }}>✅ Reset link sent! Check your inbox at {email}.</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Send Reset Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

