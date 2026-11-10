import React, { useState } from 'react';
import { useSpotifySearch } from '../hooks/useMusic';
import { Search, Disc, Music2, ArrowUpRight } from 'lucide-react';

export default function Explore({ onSelectItem, onOpenReviewModal }) {
  const [searchTerm, setSearchTerm] = useState('Radiohead');
  const [filterType, setFilterType] = useState('album,track');
  const { data, isLoading } = useSpotifySearch(searchTerm, filterType);

  const albums = data?.results?.albums || data?.albums?.items || [];
  const tracks = data?.results?.tracks || data?.tracks?.items || [];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-12 space-y-10">
        {/* Header & Minimalist Search Bar */}
        <div className="space-y-6 max-w-2xl">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
              Catalog Vault
            </h1>
            <p className="text-xs text-[var(--text-subtle)]">
              Direct index into the global Spotify discography.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-faint)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search albums, artists, tracks..."
              className="input-editorial pl-11"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-faint)] hover:text-[var(--text-main)] transition-colors px-1"
              >
                Clear
              </button>
            )}
          </div>

          {/* Minimalist Pill Filter */}
          <div className="flex items-center gap-2">
            {[
              { id: 'album,track', label: 'All Releases' },
              { id: 'album', label: 'Albums Only' },
              { id: 'track', label: 'Songs Only' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                  filterType === f.id
                    ? 'bg-[var(--color-sand-100)] text-[var(--color-plum-950)] font-semibold shadow-sm'
                    : 'glass-panel text-[var(--text-subtle)] hover:text-[var(--text-main)] hover:border-[var(--border-medium)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results grid */}
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <span className="w-5 h-5 border-2 border-[var(--color-sand-200)] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-[var(--text-faint)]">Querying discography...</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Albums */}
            {(filterType === 'album,track' || filterType === 'album') && albums.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
                    Albums ({albums.length})
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
                  {albums.map((album) => {
                    const albumId = album.id || album.spotifyId;
                    return (
                      <div
                        key={albumId}
                        onClick={() => onSelectItem({ ...album, targetType: 'album' })}
                        className="portfolio-card p-3 group cursor-pointer"
                      >
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
                          {album.coverImage ? (
                            <img
                              src={album.coverImage}
                              alt={album.albumName || album.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl text-[var(--text-faint)]">
                              <Disc className="w-8 h-8 opacity-40" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenReviewModal({ ...album, targetType: 'album' });
                              }}
                              className="w-full py-1.5 text-[11px] font-semibold rounded-lg bg-[var(--color-sand-100)] text-[var(--color-plum-950)] hover:bg-white transition-colors"
                            >
                              Log Album
                            </button>
                          </div>
                        </div>

                        <div className="pt-2.5 space-y-0.5">
                          <h4 className="text-xs font-semibold text-[var(--text-main)] truncate group-hover:text-[var(--color-sand-50)] transition-colors">
                            {album.albumName || album.title}
                          </h4>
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
              </div>
            )}

            {/* Tracks */}
            {(filterType === 'album,track' || filterType === 'track') && tracks.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
                    Tracks ({tracks.length})
                  </h3>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] glass-panel rounded-2xl overflow-hidden">
                  {tracks.map((track) => {
                    const trackId = track.id || track.spotifyId;
                    return (
                      <div
                        key={trackId}
                        onClick={() => onSelectItem({ ...track, targetType: 'track' })}
                        className="flex items-center justify-between p-4 hover:bg-[var(--color-plum-800)]/60 transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-4 truncate">
                          {track.coverImage ? (
                            <img
                              src={track.coverImage}
                              alt={track.trackName}
                              className="w-11 h-11 rounded-lg object-cover bg-[var(--color-plum-950)] shrink-0 border border-[var(--border-subtle)]"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-[var(--color-plum-950)] flex items-center justify-center text-xs shrink-0 border border-[var(--border-subtle)] text-[var(--text-faint)]">
                              <Music2 className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--color-sand-50)] truncate transition-colors">
                              {track.trackName || track.title}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {track.artistNames?.join(', ')}
                            </p>
                            {track.albumName && (
                              <p className="text-[10px] text-[var(--text-faint)] truncate">
                                from {track.albumName}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          {track.durationMs && (
                            <span className="font-mono text-[10px] text-[var(--text-faint)]">
                              {Math.floor(track.durationMs / 60000)}:
                              {String(Math.floor((track.durationMs % 60000) / 1000)).padStart(2, '0')}
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenReviewModal({ ...track, targetType: 'track' });
                            }}
                            className="btn-ghost-pill py-1 px-3 text-[11px]"
                          >
                            Log Track
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
