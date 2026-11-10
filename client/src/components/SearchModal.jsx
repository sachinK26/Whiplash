import React, { useState, useEffect, useRef } from 'react';
import { useSpotifySearch } from '../hooks/useMusic';

export default function SearchModal({ isOpen, onClose, onSelectAlbum }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const inputRef = useRef(null);

  // Debounce user input by 300ms so we don't spam Spotify API on each keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, isFetching, isError, error } = useSpotifySearch(debouncedTerm);

  // Close on Escape & focus input when modal opens
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const albums = data?.results?.albums || data?.albums?.items || [];
  const tracks = data?.results?.tracks || data?.tracks?.items || [];
  const hasResults = albums.length > 0 || tracks.length > 0;
  const isSearching = isLoading || isFetching;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-3 sm:px-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-xl card-quiet bg-[var(--color-plum-900)] border border-[var(--color-sand-800)] shadow-2xl rounded-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--color-border-subtle)] bg-[var(--color-plum-950)]">
          <svg className="w-4 h-4 text-[var(--color-sand-400)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Spotify by artist, album, or song title..."
            className="w-full bg-transparent text-sm text-[var(--color-text-main)] placeholder-[var(--color-text-faint)] focus:outline-none"
          />
          {isSearching && (
            <span className="w-4 h-4 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin shrink-0" />
          )}
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text-main)] px-1"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="text-[11px] font-mono text-[var(--color-text-faint)] hover:text-[var(--color-text-main)] bg-[var(--color-plum-850)] px-2 py-0.5 rounded border border-[var(--color-sand-800)]"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto p-3.5 space-y-4">
          {isError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-900 text-red-200 text-xs">
              Spotify Search Error: {error?.response?.data?.message || error?.message || 'Failed to search Spotify'}
            </div>
          )}

          {debouncedTerm.length <= 1 ? (
            <div className="py-14 text-center space-y-1.5">
              <p className="text-xs font-medium text-[var(--color-sand-300)]">
                Search the Spotify Music Catalog
              </p>
              <p className="text-[11px] text-[var(--color-text-faint)]">
                Try searching for artists or genres like &ldquo;retro&rdquo;, &ldquo;Radiohead&rdquo;, &ldquo;Kendrick&rdquo;, or &ldquo;Daft Punk&rdquo;.
              </p>
            </div>
          ) : !hasResults && !isSearching ? (
            <div className="py-14 text-center space-y-1">
              <p className="text-sm font-semibold text-[var(--color-text-main)]">
                No results found
              </p>
              <p className="text-xs text-[var(--color-text-faint)]">
                We couldn&apos;t find any Spotify releases matching &ldquo;{debouncedTerm}&rdquo;.
              </p>
            </div>
          ) : (
            <>
              {/* Albums section */}
              {albums.length > 0 && (
                <div>
                  <div className="px-2 pb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--color-sand-400)]">
                    <span>Albums ({albums.length})</span>
                    <span className="text-[10px] text-[var(--color-accent)] font-mono">Spotify Verified</span>
                  </div>
                  <div className="space-y-1">
                    {albums.map((album) => {
                      const albumId = album.id || album.spotifyId;
                      return (
                        <button
                          key={albumId}
                          onClick={() => {
                            onSelectAlbum(albumId);
                            onClose();
                          }}
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--color-plum-800)] text-left transition-colors group border border-transparent hover:border-[var(--color-sand-800)]"
                        >
                          {album.coverImage ? (
                            <img
                              src={album.coverImage}
                              alt={album.albumName || album.title}
                              className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[var(--color-plum-950)] border border-[var(--color-sand-850)]"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-[var(--color-plum-950)] flex items-center justify-center text-sm border border-[var(--color-sand-850)]">
                              💿
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[var(--color-text-main)] group-hover:text-[var(--color-accent)] truncate transition-colors">
                              {album.albumName || album.title}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] truncate">
                              {album.artistNames?.join(', ') || 'Album'}
                              {album.releaseYear && ` • ${album.releaseYear}`}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            View &rarr;
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tracks section */}
              {tracks.length > 0 && (
                <div className="pt-2">
                  <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-sand-400)]">
                    Songs &amp; Singles ({tracks.length})
                  </div>
                  <div className="space-y-1">
                    {tracks.map((track) => {
                      const trackId = track.id || track.spotifyId;
                      const targetAlbumId = track.albumId || trackId;
                      return (
                        <button
                          key={trackId}
                          onClick={() => {
                            onSelectAlbum(targetAlbumId);
                            onClose();
                          }}
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--color-plum-800)] text-left transition-colors group border border-transparent hover:border-[var(--color-sand-800)]"
                        >
                          {track.coverImage ? (
                            <img
                              src={track.coverImage}
                              alt={track.trackName || track.title}
                              className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[var(--color-plum-950)] border border-[var(--color-sand-850)]"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-[var(--color-plum-950)] flex items-center justify-center text-sm border border-[var(--color-sand-850)]">
                              🎵
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[var(--color-text-main)] group-hover:text-[var(--color-accent)] truncate transition-colors">
                              {track.trackName || track.title}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] truncate">
                              {track.artistNames?.join(', ') || 'Track'}
                              {track.albumName && ` • ${track.albumName}`}
                            </p>
                          </div>
                          <span className="text-[10px] text-[var(--color-sand-500)] shrink-0">
                            Track
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
