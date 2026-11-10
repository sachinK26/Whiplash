import React, { useState, useEffect } from 'react';
import { useSpotifySearch } from '../hooks/useMusic';

export default function SearchModal({ isOpen, onClose, onSelectAlbum }) {
  const [searchTerm, setSearchTerm] = useState('');
  const { data, isLoading } = useSpotifySearch(searchTerm);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '/' && !isOpen) {
        e.preventDefault();
        // Handled by parent if needed
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const albums = data?.results?.albums || data?.albums?.items || [];
  const tracks = data?.results?.tracks || data?.tracks?.items || [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      <div className="relative w-full max-w-xl card-quiet bg-[var(--color-plum-900)] border border-[var(--color-sand-800)] shadow-2xl rounded-2xl overflow-hidden z-10 flex flex-col max-h-[75vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-plum-950)]">
          <svg className="w-4 h-4 text-[var(--color-sand-400)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search any album, song, or artist..."
            className="w-full bg-transparent text-sm text-[var(--color-text-main)] placeholder-[var(--color-text-faint)] focus:outline-none"
          />
          {isLoading && (
            <span className="w-3.5 h-3.5 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin shrink-0" />
          )}
          <button
            onClick={onClose}
            className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text-main)] px-1.5 py-0.5 rounded"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto p-3 space-y-4">
          {searchTerm.trim().length <= 1 ? (
            <div className="py-12 text-center text-xs text-[var(--color-text-faint)]">
              Type at least 2 characters to search the Spotify catalog...
            </div>
          ) : albums.length === 0 && tracks.length === 0 && !isLoading ? (
            <div className="py-12 text-center text-xs text-[var(--color-text-faint)]">
              No results found for &ldquo;{searchTerm}&rdquo;
            </div>
          ) : (
            <>
              {/* Albums section */}
              {albums.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-sand-400)]">
                    Albums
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
                          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--color-plum-800)] text-left transition-colors group"
                        >
                          {album.coverImage ? (
                            <img
                              src={album.coverImage}
                              alt={album.albumName || album.title}
                              className="w-10 h-10 rounded object-cover shrink-0 bg-[var(--color-plum-950)]"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-[var(--color-plum-950)] flex items-center justify-center text-xs">
                              💿
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-[var(--color-text-main)] group-hover:text-[var(--color-accent)] truncate transition-colors">
                              {album.albumName || album.title}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] truncate">
                              {album.artistNames?.join(', ') || 'Album'}
                              {album.releaseYear && ` • ${album.releaseYear}`}
                            </p>
                          </div>
                          <span className="text-[10px] text-[var(--color-sand-500)] shrink-0 group-hover:text-[var(--color-text-main)]">
                            View details &rarr;
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tracks section */}
              {tracks.length > 0 && (
                <div>
                  <div className="px-2 pt-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-sand-400)]">
                    Tracks
                  </div>
                  <div className="space-y-1">
                    {tracks.map((track) => {
                      const trackId = track.id || track.spotifyId;
                      return (
                        <button
                          key={trackId}
                          onClick={() => {
                            // If track has an album or ID, open album/track
                            if (track.albumId) {
                              onSelectAlbum(track.albumId);
                            } else {
                              onSelectAlbum(trackId);
                            }
                            onClose();
                          }}
                          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--color-plum-800)] text-left transition-colors group"
                        >
                          {track.coverImage ? (
                            <img
                              src={track.coverImage}
                              alt={track.trackName || track.title}
                              className="w-10 h-10 rounded object-cover shrink-0 bg-[var(--color-plum-950)]"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-[var(--color-plum-950)] flex items-center justify-center text-xs">
                              🎵
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-[var(--color-text-main)] group-hover:text-[var(--color-accent)] truncate transition-colors">
                              {track.trackName || track.title}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] truncate">
                              {track.artistNames?.join(', ') || 'Track'}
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
