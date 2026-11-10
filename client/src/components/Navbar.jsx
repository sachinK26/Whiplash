import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';

export default function Navbar({ onOpenSearch }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border-subtle)] bg-[var(--color-plum-900)]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Left: Brand + Navigation links */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] group-hover:scale-125 transition-transform" />
            <span className="font-extrabold tracking-tight text-base text-[var(--color-text-main)]">
              WHIPLASH
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-4 text-xs font-semibold tracking-wider uppercase">
            <Link
              to="/"
              className={`transition-colors ${
                isActive('/') ? 'text-[var(--color-accent)]' : 'text-[var(--color-sand-300)] hover:text-[var(--color-text-main)]'
              }`}
            >
              Feed
            </Link>
            <Link
              to="/explore"
              className={`transition-colors ${
                isActive('/explore') ? 'text-[var(--color-accent)]' : 'text-[var(--color-sand-300)] hover:text-[var(--color-text-main)]'
              }`}
            >
              Explore
            </Link>
            {isAuthenticated && (
              <Link
                to={`/profile/${user?.username}`}
                className={`transition-colors ${
                  location.pathname.startsWith('/profile')
                    ? 'text-[var(--color-accent)]'
                    : 'text-[var(--color-sand-300)] hover:text-[var(--color-text-main)]'
                }`}
              >
                Diary &amp; Profile
              </Link>
            )}
          </nav>
        </div>

        {/* Global Search trigger bar */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-muted)] hover:border-[var(--color-sand-600)] hover:text-[var(--color-text-main)] transition-colors w-36 sm:w-60"
        >
          <svg className="w-3.5 h-3.5 text-[var(--color-sand-500)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="truncate">Search songs, albums...</span>
          <kbd className="hidden sm:inline-block ml-auto text-[10px] bg-[var(--color-plum-800)] px-1.5 py-0.5 rounded text-[var(--color-text-faint)]">
            /
          </kbd>
        </button>

        {/* Right Auth Navigation */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to={`/profile/${user?.username}`}
                className="flex items-center gap-2 text-xs text-[var(--color-sand-200)] hover:text-[var(--color-accent)] font-medium transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-[var(--color-plum-800)] border border-[var(--color-sand-800)] flex items-center justify-center text-[11px] font-bold">
                  {(user?.displayName || user?.username)[0].toUpperCase()}
                </div>
                <span className="hidden sm:inline">{user?.displayName || user?.username}</span>
              </Link>
              <button
                onClick={() => dispatch(logout())}
                className="btn-ghost-minimal text-xs"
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
        </div>
      </div>
    </header>
  );
}
