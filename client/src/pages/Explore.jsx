import React, { useState } from 'react';
import { useSpotifySearch } from '../hooks/useMusic';

export default function Explore({ onSelectItem, onOpenReviewModal }) {
  const [searchTerm, setSearchTerm] = useState('Radiohead');
  const [filterType, setFilterType] = useState('album,track'); // 'album,track' | 'album' | 'track'
  const { data, isLoading } = useSpotifySearch(searchTerm, filterType);

  const albums = data?.results?.albums || data?.albums?.items || [];
  const tracks = data?.results?.tracks || data?.tracks?.items || [];

  return (
    <div className="min-h-screen bg-[var(--color-bg-base)] pb-20">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Header and Search */}
        <div className="space-y-4 max-w-2xl">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-main)] tracking-tight">
              Explore &amp; Discover Music
            </h1>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Search millions of albums and tracks directly through Spotify Web API.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search artists, songs, albums (e.g. Pink Floyd, Daft Punk, Nirvana)..."
              className="input-minimal flex-1"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="btn-subdued text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Type Filters */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--color-sand-500)] font-medium">Show:</span>
            {[
              { id: 'album,track', label: 'All Releases' },
              { id: 'album', label: 'Albums Only' },
              { id: 'track', label: 'Songs Only' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  filterType === f.id
                    ? 'bg-[var(--color-accent)] text-[var(--color-plum-950)]'
                    : 'bg-[var(--color-plum-850)] text-[var(--color-sand-300)] hover:text-[var(--color-text-main)] border border-[var(--color-sand-800)]'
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
            <span className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-[var(--color-text-faint)]">Searching Spotify catalog...</p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Albums */}
            {(filterType === 'album,track' || filterType === 'album') && albums.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-2">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                    Albums ({albums.length})
                  </h3>
                  <span className="text-[11px] text-[var(--color-accent)] font-mono">Spotify Verified</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {albums.map((album) => {
                    const albumId = album.id || album.spotifyId;
                    return (
                      <div
                        key={albumId}
                        onClick={() => onSelectItem({ ...album, targetType: 'album' })}
                        className="group cursor-pointer space-y-2 p-2 rounded-xl hover:bg-[var(--color-plum-850)] border border-transparent hover:border-[var(--color-sand-800)] transition-all"
                      >
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] shadow-md">
                          {album.coverImage ? (
                            <img
                              src={album.coverImage}
                              alt={album.albumName || album.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-3xl">
                              💿
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenReviewModal({ ...album, targetType: 'album' });
                              }}
                              className="w-full py-1 text-[11px] font-bold rounded bg-[var(--color-accent)] text-[var(--color-plum-950)]"
                            >
                              ★ Rate Album
                            </button>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-xs font-semibold text-[var(--color-text-main)] truncate group-hover:text-[var(--color-accent)]">
                            {album.albumName || album.title}
                          </h4>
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
              </div>
            )}

            {/* Tracks */}
            {(filterType === 'album,track' || filterType === 'track') && tracks.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-2">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                    Songs &amp; Singles ({tracks.length})
                  </h3>
                  <span className="text-[11px] text-[var(--color-sand-500)]">Click to view or rate</span>
                </div>

                <div className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-plum-950)] rounded-xl border border-[var(--color-sand-800)] overflow-hidden">
                  {tracks.map((track) => {
                    const trackId = track.id || track.spotifyId;
                    return (
                      <div
                        key={trackId}
                        onClick={() => onSelectItem({ ...track, targetType: 'track' })}
                        className="flex items-center justify-between p-3.5 hover:bg-[var(--color-plum-850)] transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-3.5 truncate">
                          {track.coverImage ? (
                            <img
                              src={track.coverImage}
                              alt={track.trackName}
                              className="w-11 h-11 rounded-lg object-cover bg-[var(--color-plum-900)] shrink-0 border border-[var(--color-sand-800)]"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-[var(--color-plum-900)] flex items-center justify-center text-xs shrink-0 border border-[var(--color-sand-800)]">
                              🎵
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[var(--color-text-main)] group-hover:text-[var(--color-accent)] truncate">
                              {track.trackName || track.title}
                            </p>
                            <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                              {track.artistNames?.join(', ')}
                            </p>
                            {track.albumName && (
                              <p className="text-[10px] text-[var(--color-sand-500)] truncate">
                                Album: {track.albumName}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {track.durationMs && (
                            <span className="font-mono text-[10px] text-[var(--color-sand-500)]">
                              {Math.floor(track.durationMs / 60000)}:
                              {String(Math.floor((track.durationMs % 60000) / 1000)).padStart(2, '0')}
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenReviewModal({ ...track, targetType: 'track' });
                            }}
                            className="btn-accent py-1 px-2.5 text-[10px]"
                          >
                            ★ Rate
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

