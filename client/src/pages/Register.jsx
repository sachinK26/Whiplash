import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';
import api from '../services/api';
import { ArrowUpRight } from 'lucide-react';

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
        dispatch(
          setCredentials({
            user: response.data.user,
            token: response.data.token,
          })
        );
        navigate('/');
      } else {
        setErrorMessage(response.data?.message || 'Registration failed');
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        'Server unreachable.';
      setErrorMessage(errorMsg);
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
            Create Profile
          </h2>
        </div>

        {errorMessage && (
          <div className="p-3 text-xs rounded-xl bg-red-950/60 border border-red-900/60 text-red-200">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="input-editorial"
              minLength={3}
              maxLength={30}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              Display Name (Optional)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Name or Alias"
              className="input-editorial"
              maxLength={50}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="input-editorial"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              Password (min 8)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-editorial"
              minLength={8}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-sand w-full mt-2"
          >
            <span>{isLoading ? 'Creating account...' : 'Create Account'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <p className="text-xs text-center text-[var(--text-faint)]">
          Already a member?{' '}
          <Link to="/login" className="text-[var(--text-muted)] hover:text-[var(--text-main)] underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
