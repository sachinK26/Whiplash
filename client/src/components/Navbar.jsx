import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Search, Compass, User, LogOut, Disc3 } from 'lucide-react';

export default function Navbar({ onOpenSearch }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] glass-panel">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        {/* Brand with subtle animated indicator */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-sand-300)] opacity-40" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-sand-100)]" />
            </span>
            <span className="font-extrabold tracking-[-0.04em] text-sm uppercase text-[var(--text-main)] group-hover:text-[var(--color-sand-50)] transition-colors">
              WHIPLASH
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                isActive('/')
                  ? 'text-[var(--text-main)] bg-[var(--color-plum-800)]'
                  : 'text-[var(--text-subtle)] hover:text-[var(--text-main)] hover:bg-[var(--color-plum-850)]'
              }`}
            >
              Feed
            </Link>
            <Link
              to="/explore"
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all flex items-center gap-1.5 ${
                isActive('/explore')
                  ? 'text-[var(--text-main)] bg-[var(--color-plum-800)]'
                  : 'text-[var(--text-subtle)] hover:text-[var(--text-main)] hover:bg-[var(--color-plum-850)]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Explore</span>
            </Link>
            {isAuthenticated && (
              <Link
                to={`/profile/${user?.username}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all flex items-center gap-1.5 ${
                  location.pathname.startsWith('/profile')
                    ? 'text-[var(--text-main)] bg-[var(--color-plum-800)]'
                    : 'text-[var(--text-subtle)] hover:text-[var(--text-main)] hover:bg-[var(--color-plum-850)]'
                }`}
              >
                <Disc3 className="w-3.5 h-3.5" />
                <span>Diary</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Global Search Pill with Hover Motion */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--color-plum-950)]/70 text-xs text-[var(--text-subtle)] hover:border-[var(--border-medium)] hover:text-[var(--text-main)] hover:bg-[var(--color-plum-900)] transition-all duration-300 w-36 sm:w-56 group"
            title="Search catalog (Press /)"
          >
            <Search className="w-3.5 h-3.5 text-[var(--text-faint)] group-hover:text-[var(--text-main)] transition-colors" />
            <span className="truncate">Search music...</span>
            <kbd className="hidden sm:inline-block ml-auto text-[10px] font-mono bg-[var(--color-plum-850)] px-2 py-0.5 rounded-full border border-[var(--border-subtle)] text-[var(--text-faint)]">
              /
            </kbd>
          </button>

          {/* User profile / Auth buttons */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to={`/profile/${user?.username}`}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-[var(--color-plum-850)] border border-transparent hover:border-[var(--border-subtle)] transition-all"
                >
                  <div className="w-6 h-6 rounded-full bg-[var(--color-plum-800)] border border-[var(--border-subtle)] flex items-center justify-center text-[10px] font-bold text-[var(--text-main)]">
                    {(user?.displayName || user?.username)[0].toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-[var(--text-muted)] hidden sm:inline">
                    {user?.displayName || user?.username}
                  </span>
                </Link>
                <button
                  onClick={() => dispatch(logout())}
                  className="icon-button"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost-pill">
                  Sign in
                </Link>
                <Link to="/register" className="btn-sand">
                  Join
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
