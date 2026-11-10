import React, { useState } from 'react';
import { useSpotifySearch, useReviews } from '../hooks/useMusic';
import { useSelector } from 'react-redux';

export default function Home({ onOpenSearch, onSelectAlbum, onOpenReviewModal }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('trending'); // 'trending' | 'recent'

  // Fetch some popular classic & recent music searches
  const { data: featuredData, isLoading: isFeaturedLoading } = useSpotifySearch('Radiohead', 'album');
  const { data: recentReviewsData, isLoading: isReviewsLoading } = useReviews({ limit: 6 });

  const featuredAlbums = featuredData?.results?.albums || featuredData?.albums?.items || [];
  const recentReviews = recentReviewsData?.data || [];

  return (
    <div className="min-h-screen bg-[var(--color-bg-base)] flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--color-border-subtle)] bg-gradient-to-b from-[var(--color-plum-950)] to-[var(--color-bg-base)] py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium tracking-wide uppercase bg-[var(--color-plum-800)]/80 border border-[var(--color-sand-800)] text-[var(--color-sand-300)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
            Track, rate and log your music
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--color-text-main)]">
            Every record tells a story.
          </h1>

          <p className="text-sm sm:text-base text-[var(--color-text-muted)] max-w-xl mx-auto leading-relaxed">
            The social network for music lovers. Rate tracks, review albums, log your listening diary, and share your taste.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenSearch}
              className="btn-accent px-5 py-2.5 text-xs flex items-center gap-2 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search &amp; Log an Album
            </button>
            {!isAuthenticated && (
              <a href="/register" className="btn-subdued px-4 py-2.5">
                Join Whiplash
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl w-full mx-auto px-4 py-10 flex-1 space-y-10">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-3">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('trending')}
              className={`text-xs uppercase font-bold tracking-wider transition-colors pb-3 -mb-3 border-b-2 ${
                activeTab === 'trending'
                  ? 'border-[var(--color-accent)] text-[var(--color-text-main)]'
                  : 'border-transparent text-[var(--color-sand-400)] hover:text-[var(--color-text-muted)]'
              }`}
            >
              Popular Releases
            </button>
            <button
              onClick={() => setActiveTab('recent')}
              className={`text-xs uppercase font-bold tracking-wider transition-colors pb-3 -mb-3 border-b-2 ${
                activeTab === 'recent'
                  ? 'border-[var(--color-accent)] text-[var(--color-text-main)]'
                  : 'border-transparent text-[var(--color-sand-400)] hover:text-[var(--color-text-muted)]'
              }`}
            >
              Community Feed
            </button>
          </div>

          <button
            onClick={onOpenSearch}
            className="text-xs text-[var(--color-accent)] hover:underline flex items-center gap-1 font-medium"
          >
            Explore all music &rarr;
          </button>
        </div>

        {/* Tab 1: Popular Releases Grid */}
        {activeTab === 'trending' && (
          <div className="space-y-4">
            {isFeaturedLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="space-y-2 animate-pulse">
                    <div className="aspect-square bg-[var(--color-plum-800)] rounded-xl" />
                    <div className="h-3 bg-[var(--color-plum-800)] rounded w-3/4" />
                    <div className="h-2 bg-[var(--color-plum-800)] rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {featuredAlbums.slice(0, 10).map((album) => {
                  const albumId = album.id || album.spotifyId;
                  return (
                    <div
                      key={albumId}
                      className="group cursor-pointer space-y-2.5 p-2 rounded-xl hover:bg-[var(--color-plum-850)] transition-all duration-200 border border-transparent hover:border-[var(--color-border-subtle)]"
                      onClick={() => onSelectAlbum(albumId)}
                    >
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-[var(--color-plum-950)] shadow-md">
                        {album.coverImage ? (
                          <img
                            src={album.coverImage}
                            alt={album.albumName || album.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl">
                            💿
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenReviewModal(album);
                            }}
                            className="w-full py-1 text-[11px] font-semibold uppercase tracking-wider rounded bg-[var(--color-accent)] text-[var(--color-plum-950)]"
                          >
                            Review
                          </button>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <h3 className="text-xs font-semibold text-[var(--color-text-main)] truncate group-hover:text-[var(--color-accent)] transition-colors">
                          {album.albumName || album.title}
                        </h3>
                        <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                          {album.artistNames?.join(', ') || 'Album'}
                        </p>
                        {album.releaseYear && (
                          <p className="text-[10px] text-[var(--color-sand-500)]">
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
          <div className="space-y-4">
            {isReviewsLoading ? (
              <div className="py-12 text-center text-xs text-[var(--color-text-faint)]">
                Loading community reviews...
              </div>
            ) : recentReviews.length === 0 ? (
              <div className="py-16 text-center card-quiet bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] p-8 rounded-2xl space-y-3">
                <p className="text-sm text-[var(--color-text-main)] font-medium">No reviews published yet</p>
                <p className="text-xs text-[var(--color-text-muted)] max-w-sm mx-auto">
                  Click on any album or use the search bar to write the very first review!
                </p>
                <button onClick={onOpenSearch} className="btn-accent text-xs mt-2">
                  Find Music to Review
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentReviews.map((rev) => (
                  <div
                    key={rev._id}
                    onClick={() => onSelectAlbum(rev.spotifyId)}
                    className="p-4 rounded-xl bg-[var(--color-plum-850)] border border-[var(--color-sand-800)] hover:border-[var(--color-sand-600)] transition-all cursor-pointer space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex gap-3.5">
                      {rev.coverImage ? (
                        <img
                          src={rev.coverImage}
                          alt="Album"
                          className="w-14 h-14 rounded-lg object-cover shrink-0 bg-[var(--color-plum-950)]"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-[var(--color-plum-950)] flex items-center justify-center text-lg shrink-0">
                          💿
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-[var(--color-text-main)] truncate">
                            {rev.albumName || rev.trackName || 'Record'}
                          </h4>
                          <span className="text-xs font-mono font-bold text-[var(--color-accent)] bg-[var(--color-plum-950)] px-2 py-0.5 rounded border border-[var(--color-sand-800)] shrink-0">
                            ★ {rev.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--color-text-muted)] truncate">
                          {rev.artistNames?.join(', ')}
                        </p>
                      </div>
                    </div>

                    {rev.body && (
                      <p className="text-xs text-[var(--color-text-muted)] line-clamp-3 leading-relaxed">
                        &ldquo;{rev.body}&rdquo;
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border-subtle)] text-[11px] text-[var(--color-sand-400)]">
                      <span>Review by <strong className="text-[var(--color-sand-200)]">{rev.author?.displayName || rev.author?.username}</strong></span>
                      <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border-subtle)] py-6 text-center text-xs text-[var(--color-text-faint)]">
        <p>Whiplash &bull; Minimalist music discovery and journaling</p>
      </footer>
    </div>
  );
}

