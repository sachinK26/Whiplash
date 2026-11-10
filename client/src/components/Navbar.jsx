import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';

export default function Navbar({ onOpenSearch }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border-subtle)] bg-[var(--color-plum-900)]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 group">
          <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] group-hover:scale-125 transition-transform" />
          <span className="font-bold tracking-tight text-base text-[var(--color-text-main)]">
            WHIPLASH
          </span>
        </Link>

        {/* Global Search trigger bar */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-muted)] hover:border-[var(--color-sand-600)] hover:text-[var(--color-text-main)] transition-colors w-44 sm:w-64"
        >
          <svg className="w-3.5 h-3.5 text-[var(--color-sand-500)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="truncate">Search music or albums...</span>
          <kbd className="hidden sm:inline-block ml-auto text-[10px] bg-[var(--color-plum-800)] px-1.5 py-0.5 rounded text-[var(--color-text-faint)]">
            /
          </kbd>
        </button>

        {/* Auth Actions */}
        <nav className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--color-text-muted)] hidden sm:inline">
                {user?.displayName || user?.username}
              </span>
              <button
                onClick={() => dispatch(logout())}
                className="btn-ghost-minimal"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost-minimal">
                Sign in
              </Link>
              <Link to="/register" className="btn-accent py-1.5 px-3">
                Join
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

