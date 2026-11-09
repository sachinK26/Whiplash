import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useSpotifySearch } from './hooks/useMusic';

/* ─── Live Music Search Demo using TanStack Query ───────────────────────── */
const LiveMusicSearch = () => {
  const [searchTerm, setSearchTerm] = useState('Radiohead');
  const { data, isLoading, isError, error } = useSpotifySearch(searchTerm);

  const albums = data?.results?.albums || data?.albums?.items || [];
  const tracks = data?.results?.tracks || data?.tracks?.items || [];

  return (
    <section className="card w-full max-w-2xl p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <div>
          <h3 className="text-lg font-bold text-[var(--color-text)]">
            Live Music Browser
          </h3>
          <p className="text-xs text-[var(--color-text-muted)]">
            Powered by TanStack Query &amp; Spotify API proxy
          </p>
        </div>
        <span className="badge-accent">TanStack Query v5</span>
      </div>

      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search artists, tracks, or albums..."
          className="input pr-10"
        />
        {isLoading && (
          <span className="absolute right-3 top-2.5 text-xs text-[var(--color-accent)] animate-pulse">
            Fetching...
          </span>
        )}
      </div>

      {isError && (
        <div className="p-3 rounded-md bg-red-950/50 border border-red-800 text-red-200 text-xs">
          Error loading music data: {error?.message || 'Failed to fetch'}
        </div>
      )}

      {/* Results grid */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-semibold tracking-wider text-[var(--color-text-faint)]">
            Albums &amp; Tracks ({albums.length + tracks.length})
          </span>
          <span className="badge-muted">Cached in TanStack Query</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
          {albums.slice(0, 4).map((album) => (
            <div
              key={album.id || album.spotifyId}
              className="flex items-center gap-3 p-2 rounded-lg bg-[var(--color-plum-700)] border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-colors"
            >
              {album.coverImage ? (
                <img
                  src={album.coverImage}
                  alt={album.albumName || album.title}
                  className="w-12 h-12 rounded object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded bg-[var(--color-plum-800)] flex items-center justify-center text-xs text-[var(--color-text-faint)]">
                  🎵
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate text-[var(--color-text)]">
                  {album.albumName || album.title}
                </p>
                <p className="text-xs truncate text-[var(--color-text-muted)]">
                  {album.artistNames?.join(', ') || 'Album'}
                </p>
                <span className="text-[10px] text-[var(--color-accent)] font-medium">
                  {album.releaseYear || 'Album'}
                </span>
              </div>
            </div>
          ))}

          {tracks.slice(0, 4).map((track) => (
            <div
              key={track.id || track.spotifyId}
              className="flex items-center gap-3 p-2 rounded-lg bg-[var(--color-plum-700)] border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-colors"
            >
              {track.coverImage ? (
                <img
                  src={track.coverImage}
                  alt={track.trackName || track.title}
                  className="w-12 h-12 rounded object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded bg-[var(--color-plum-800)] flex items-center justify-center text-xs text-[var(--color-text-faint)]">
                  🎧
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate text-[var(--color-text)]">
                  {track.trackName || track.title}
                </p>
                <p className="text-xs truncate text-[var(--color-text-muted)]">
                  {track.artistNames?.join(', ') || 'Track'}
                </p>
                <span className="text-[10px] text-[var(--color-text-faint)]">
                  Track
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ─── Pages ──────────────────────────────────────────────────────────────── */
const Home = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
    {/* Logo / wordmark */}
    <div className="text-center">
      <div className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-[var(--color-plum-700)] text-[var(--color-accent)] border border-[var(--color-border)]">
        Letterboxd for Music
      </div>
      <h1 className="text-6xl font-extrabold tracking-tighter text-[var(--color-text)]">
        Whip<span className="text-[var(--color-accent)]">lash</span>
      </h1>
      <p className="mt-3 text-[var(--color-text-muted)] text-lg max-w-md mx-auto">
        Track, rate, and review your favourite songs and albums in one place.
      </p>
    </div>

    {/* Palette preview badge bar */}
    <div className="flex flex-wrap items-center justify-center gap-2 max-w-lg">
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#1a0a1e] border border-[#5a2470] text-[#fdf8f0]">
        Dark Plum (#1a0a1e)
      </span>
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#2d1136] border border-[#5a2470] text-[#e8d8b8]">
        Plum Surface (#2d1136)
      </span>
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#f5edd8] text-[#0d0010]">
        Warm Sand (#f5edd8)
      </span>
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#c8f535] text-[#0d0010]">
        Acid Lime (#c8f535)
      </span>
    </div>

    {/* Live music search powered by TanStack Query */}
    <LiveMusicSearch />

    {/* CTA buttons */}
    <div className="flex gap-4">
      <Link to="/register" className="btn-primary">
        Get Started
      </Link>
      <Link to="/login" className="btn-ghost">
        Sign In
      </Link>
    </div>
  </main>
);

const Login = () => (
  <main className="flex min-h-screen items-center justify-center px-4">
    <div className="card w-full max-w-sm p-8 space-y-5">
      <div className="text-center">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          Whip<span className="text-[var(--color-accent)]">lash</span>
        </Link>
        <h2 className="text-xl font-bold mt-2">Sign In</h2>
      </div>
      <input className="input" type="email" placeholder="Email or username" />
      <input className="input" type="password" placeholder="Password" />
      <button className="btn-primary w-full justify-center">Sign In</button>
      <p className="text-sm text-center text-[var(--color-text-muted)]">
        No account?{' '}
        <Link to="/register" className="text-[var(--color-accent)] hover:underline">
          Register
        </Link>
      </p>
    </div>
  </main>
);

const Register = () => (
  <main className="flex min-h-screen items-center justify-center px-4">
    <div className="card w-full max-w-sm p-8 space-y-5">
      <div className="text-center">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          Whip<span className="text-[var(--color-accent)]">lash</span>
        </Link>
        <h2 className="text-xl font-bold mt-2">Create Account</h2>
      </div>
      <input className="input" type="text" placeholder="Username" />
      <input className="input" type="email" placeholder="Email" />
      <input className="input" type="password" placeholder="Password" />
      <button className="btn-primary w-full justify-center">Register</button>
      <p className="text-sm text-center text-[var(--color-text-muted)]">
        Already have an account?{' '}
        <Link to="/login" className="text-[var(--color-accent)] hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  </main>
);

/* ─── Root app ───────────────────────────────────────────────────────────── */
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;
