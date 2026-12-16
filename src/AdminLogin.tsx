
import { useState, type FormEvent } from 'react';
import { GraduationCap, LockKeyhole, LogIn } from 'lucide-react';
import './AdminLogin.css';

type Props = {
  onLogin: () => void;
};

export default function AdminLogin({ onLogin }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin-login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to log in.'
        );
      }

      setPassword('');
      onLogin();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-orb orb-one" />
      <div className="admin-login-orb orb-two" />

      <div className="admin-login-card">
        <div className="admin-login-logo">
          <GraduationCap size={32} />
        </div>

        <h1>Admin Portal</h1>

        <p className="admin-login-subtitle">
          Course Feedback Dashboard
        </p>

        <div className="admin-login-heading">
          <LockKeyhole size={18} />
          <span>Secure Administrator Login</span>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-username">
            Username
          </label>

          <input
            id="admin-username"
            type="text"
            autoComplete="username"
            placeholder="Enter admin username"
            value={username}
            onChange={event => setUsername(event.target.value)}
            required
          />

          <label htmlFor="admin-password">
            Password
          </label>

          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            <LogIn size={18} />
            {loading ? 'Verifying...' : 'Login to Dashboard'}
          </button>
        </form>

        <a href="/" className="admin-login-back">
          Back to Learner Portal
        </a>

        <div className="admin-login-footer">
          Authorized administrators only
        </div>
      </div>
    </div>
  );
}
