import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';
import api from '../services/api';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/register', {
        username: username.trim(),
        email: email.trim(),
        password,
        displayName: displayName.trim() || undefined,
      });

      if (response.data?.success) {
        // Dispatch credentials to Redux store + localStorage
        dispatch(
          setCredentials({
            user: response.data.user,
            token: response.data.token,
          })
        );
        // Redirect to homepage
        navigate('/');
      } else {
        setErrorMessage(response.data?.message || 'Registration failed');
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        'Server unreachable. Please ensure the backend is running.';
      setErrorMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-bg-base)]">
      <div className="w-full max-w-sm card-quiet bg-[var(--color-plum-900)] border border-[var(--color-sand-800)] p-8 shadow-2xl rounded-2xl space-y-6">
        <div className="text-center space-y-1">
          <Link to="/" className="inline-block text-xl font-bold tracking-tight text-[var(--color-text-main)]">
            WHIPLASH
          </Link>
          <h2 className="text-sm font-semibold text-[var(--color-sand-300)] uppercase tracking-wider">
            Create your account
          </h2>
        </div>

        {errorMessage && (
          <div className="p-3 text-xs rounded-lg bg-red-950/60 border border-red-900 text-red-200">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-400)] mb-1">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. musiclover"
              className="input-minimal"
              minLength={3}
              maxLength={30}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-400)] mb-1">
              Display Name (Optional)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Alex"
              className="input-minimal"
              maxLength={50}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-400)] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="input-minimal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-400)] mb-1">
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-minimal"
              minLength={8}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-accent w-full justify-center mt-2"
          >
            {isLoading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-xs text-center text-[var(--color-text-faint)]">
          Already have an account?{' '}
          <Link to="/login" className="text-[var(--color-accent)] hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

