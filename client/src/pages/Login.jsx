import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';
import api from '../services/api';
import { ArrowUpRight } from 'lucide-react';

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
    <main className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)]">
      <div className="w-full max-w-sm glass-panel-elevated p-8 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.8)] rounded-2xl space-y-6">
        <div className="space-y-1.5 text-center">
          <Link to="/" className="inline-block text-xs font-mono font-bold tracking-[0.2em] uppercase text-[var(--text-faint)] hover:text-[var(--text-main)] transition-colors">
            WHIPLASH
          </Link>
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-main)]">
            Sign In
          </h2>
        </div>

        {errorMessage && (
          <div className="p-3 text-xs rounded-xl bg-red-950/60 border border-red-900/60 text-red-200">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username"
              className="input-editorial"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-editorial"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-sand w-full mt-2"
          >
            <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="text-xs text-center text-[var(--text-faint)]">
          No account yet?{' '}
          <Link to="/register" className="text-[var(--text-muted)] hover:text-[var(--text-main)] underline font-medium">
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}
