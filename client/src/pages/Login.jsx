import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';
import api from '../services/api';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', {
        identifier: identifier.trim(),
        password,
      });

      if (response.data?.success) {
        dispatch(
          setCredentials({
            user: response.data.user,
            token: response.data.token,
          })
        );
        navigate('/');
      } else {
        setErrorMessage(response.data?.message || 'Login failed');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Invalid username/email or password.'
      );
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
            Sign in to your account
          </h2>
        </div>

        {errorMessage && (
          <div className="p-3 text-xs rounded-lg bg-red-950/60 border border-red-900 text-red-200">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-400)] mb-1">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username or email"
              className="input-minimal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-400)] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-minimal"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-accent w-full justify-center mt-2"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-xs text-center text-[var(--color-text-faint)]">
          Don&apos;t have an account yet?{' '}
          <Link to="/register" className="text-[var(--color-accent)] hover:underline font-medium">
            Join now
          </Link>
        </p>
      </div>
    </main>
  );
}

