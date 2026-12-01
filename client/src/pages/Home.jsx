import React, { useState } from 'react';
import { useSpotifySearch, useReviews } from '../hooks/useMusic';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Disc, Music2, ArrowUpRight, Star, Sparkles } from 'lucide-react';

export default function Home({ onOpenSearch, onSelectItem, onOpenReviewModal }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('trending'); // 'trending' | 'recent'

  // Spotify classic releases
  const { data: featuredData, isLoading: isFeaturedLoading } = useSpotifySearch('Radiohead', 'album');
  // Latest community reviews
  const { data: recentReviewsData, isLoading: isReviewsLoading } = useReviews({ limit: 8 });

  const featuredAlbums = featuredData?.results?.albums || featuredData?.albums?.items || [];
  const recentReviews = recentReviewsData?.data || [];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
      {/* Portfolio Ambient Aura */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-[radial-gradient(ellipse_at_center,rgba(79,95,145,0.24)_0%,rgba(25,31,51,0)_70%)] pointer-events-none blur-3xl animate-glow" />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 sm:px-8 border-b border-[var(--border-subtle)] overflow-hidden">
        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          {/* Subtle status tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--color-plum-900)] text-[11px] font-medium text-[var(--text-muted)] animate-float">
            <Sparkles className="w-3 h-3 text-[var(--color-gold)]" />
            <span>Sound, cinema, &amp; cultural archiving</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[-0.04em] text-[var(--text-main)] leading-[1.08]">
            The quiet archive <br className="hidden sm:inline" />
            for records you live by.
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-subtle)] max-w-lg mx-auto font-normal leading-relaxed">
            Whiplash is a focused diary for albums and songs. Rate with precision, curate your top four, and cultivate a deliberate listening memory.
          </p>

          {/* CTAs */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenSearch}
              className="btn-sand group"
            >
              <span>Search &amp; Rate</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <Link to="/explore" className="btn-ghost-pill">
              Explore Vault
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl w-full mx-auto px-6 sm:px-8 py-12 flex-1 space-y-10">
        {/* Editorial Sub-nav */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('trending')}
              className={`text-xs uppercase font-semibold tracking-[0.14em] pb-4 -mb-4 border-b-2 transition-all ${
                activeTab === 'trending'
                  ? 'border-[var(--color-sand-100)] text-[var(--text-main)]'
                  : 'border-transparent text-[var(--text-faint)] hover:text-[var(--text-muted)]'
              }`}
            >
              Curated Releases
            </button>
            <button
              onClick={() => setActiveTab('recent')}
              className={`text-xs uppercase font-semibold tracking-[0.14em] pb-4 -mb-4 border-b-2 transition-all ${
                activeTab === 'recent'
                  ? 'border-[var(--color-sand-100)] text-[var(--text-main)]'
                  : 'border-transparent text-[var(--text-faint)] hover:text-[var(--text-muted)]'
              }`}
            >
              Community Activity
            </button>
          </div>

          <Link
            to="/explore"
            className="text-xs text-[var(--text-subtle)] hover:text-[var(--text-main)] flex items-center gap-1 font-medium transition-colors"
          >
            <span>Complete index</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tab 1: Curated Releases Grid */}
        {activeTab === 'trending' && (
          <div className="space-y-6">
            {isFeaturedLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="space-y-3 animate-pulse">
                    <div className="aspect-square bg-[var(--color-plum-850)] rounded-2xl" />
                    <div className="h-3 bg-[var(--color-plum-850)] rounded w-3/4" />
                    <div className="h-2 bg-[var(--color-plum-850)] rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {featuredAlbums.slice(0, 10).map((album) => {
                  const albumId = album.id || album.spotifyId;
                  return (
                    <div
                      key={albumId}
                      className="portfolio-card p-3 group cursor-pointer"
                      onClick={() => onSelectItem({ ...album, targetType: 'album' })}
                    >
                      {/* Artwork with floating shadow */}
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-[0_8px_20px_rgba(0,0,0,0.4)]">
                        {album.coverImage ? (
                          <img
                            src={album.coverImage}
                            alt={album.albumName || album.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl text-[var(--text-faint)]">
                            <Disc className="w-8 h-8 opacity-40" />
                          </div>
                        )}

                        {/* Hover Overlay Button */}
                        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenReviewModal({ ...album, targetType: 'album' });
                            }}
                            className="w-full py-2 text-[11px] font-semibold tracking-wider uppercase rounded-lg bg-[var(--color-sand-100)] text-[var(--color-plum-950)] hover:bg-white transition-colors"
                          >
                            Log Rating
                          </button>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="pt-3 space-y-0.5">
                        <h3 className="text-xs font-semibold text-[var(--text-main)] truncate group-hover:text-[var(--color-sand-50)] transition-colors">
                          {album.albumName || album.title}
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {album.artistNames?.join(', ') || 'Album'}
                        </p>
                        {album.releaseYear && (
                          <p className="text-[10px] font-mono text-[var(--text-faint)]">
                            {album.releaseYear}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Recent Reviews List */}
        {activeTab === 'recent' && (
          <div>
            {isReviewsLoading ? (
              <div className="py-16 text-center text-xs text-[var(--text-faint)]">
                Gathering recent entries...
              </div>
            ) : recentReviews.length === 0 ? (
              <div className="py-20 text-center glass-panel p-8 rounded-2xl max-w-md mx-auto space-y-3">
                <Disc className="w-8 h-8 text-[var(--text-faint)] mx-auto opacity-50" />
                <p className="text-sm text-[var(--text-main)] font-semibold">No entries in the log yet</p>
                <p className="text-xs text-[var(--text-subtle)]">
                  Log your first song or album to populate the diary stream.
                </p>
                <button onClick={onOpenSearch} className="btn-sand text-xs mt-3">
                  Log a Record
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentReviews.map((rev) => (
                  <div
                    key={rev._id}
                    onClick={() => onSelectItem(rev)}
                    className="portfolio-card p-4.5 cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div className="flex gap-4">
                      {rev.coverImage ? (
                        <img
                          src={rev.coverImage}
                          alt="Cover"
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[var(--color-plum-950)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--text-faint)]">
                          {rev.targetType === 'track' ? <Music2 className="w-6 h-6" /> : <Disc className="w-6 h-6" />}
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-[var(--text-main)] truncate">
                            {rev.targetType === 'track' ? rev.trackName : rev.albumName}
                          </h4>
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[var(--color-gold)] bg-[var(--color-plum-950)] px-2 py-0.5 rounded-full border border-[var(--border-subtle)] shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            {rev.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] truncate">
                          {rev.artistNames?.join(', ')}
                        </p>
                        <span className="inline-block text-[10px] uppercase font-mono tracking-wider text-[var(--text-faint)]">
                          {rev.targetType}
                        </span>
                      </div>
                    </div>

                    {rev.body && (
                      <p className="text-xs text-[var(--text-muted)] line-clamp-3 leading-relaxed font-light italic">
                        &ldquo;{rev.body}&rdquo;
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-faint)]">
                      <span>
                        By{' '}
                        <Link
                          to={`/profile/${rev.author?.username}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[var(--text-muted)] hover:text-[var(--text-main)] font-medium transition-colors"
                        >
                          {rev.author?.displayName || rev.author?.username}
                        </Link>
                      </span>
                      <span className="font-mono">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] pt-8 pb-4 text-center text-xs text-[var(--text-faint)]">
        <p className="tracking-wide">WHIPLASH &mdash; Sound Archive &amp; Listener Ledger</p>
      </footer>
    </div>
  );
}
