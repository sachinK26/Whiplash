import React, { useState, useEffect, useRef } from 'react';
import { useSpotifySearch } from '../hooks/useMusic';
import { Search, X, Disc, Music2, ArrowUpRight } from 'lucide-react';

export default function SearchModal({ isOpen, onClose, onSelectAlbum }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, isFetching } = useSpotifySearch(debouncedTerm);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const albums = data?.results?.albums || data?.albums?.items || [];
  const tracks = data?.results?.tracks || data?.tracks?.items || [];
  const isSearching = isLoading || isFetching;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-xl glass-panel-elevated shadow-[0_24px_64px_rgba(0,0,0,0.85)] rounded-2xl overflow-hidden z-10 flex flex-col max-h-[78vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3.5 px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--color-plum-950)]/90">
          <Search className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search albums, artists, or songs..."
            className="w-full bg-transparent text-sm text-[var(--text-main)] placeholder-[var(--text-faint)] focus:outline-none"
          />
          {isSearching && (
            <span className="w-4 h-4 border-2 border-[var(--color-sand-200)] border-t-transparent rounded-full animate-spin shrink-0" />
          )}
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="p-1 rounded-full text-[var(--text-faint)] hover:text-[var(--text-main)] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-faint)] hover:text-[var(--text-main)] px-2 py-0.5 rounded-full border border-[var(--border-subtle)]"
          >
            esc
          </button>
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto p-4 space-y-5">
          {debouncedTerm.length <= 1 ? (
            <div className="py-16 text-center space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Spotify Discography Index
              </p>
              <p className="text-[11px] text-[var(--text-faint)]">
                Type an artist, song title, or album to search.
              </p>
            </div>
          ) : albums.length === 0 && tracks.length === 0 && !isSearching ? (
            <div className="py-16 text-center space-y-1">
              <p className="text-xs text-[var(--text-muted)]">
                No matching music found for &ldquo;{debouncedTerm}&rdquo;.
              </p>
            </div>
          ) : (
            <>
              {/* Albums */}
              {albums.length > 0 && (
                <div className="space-y-1.5">
                  <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--text-faint)]">
                    Albums
                  </div>
                  <div className="space-y-1">
                    {albums.map((album) => {
                      const albumId = album.id || album.spotifyId;
                      return (
                        <button
                          key={albumId}
                          onClick={() => {
                            onSelectAlbum({ ...album, targetType: 'album' });
                            onClose();
                          }}
                          className="w-full flex items-center gap-3.5 p-2 rounded-xl hover:bg-[var(--color-plum-800)]/70 text-left transition-all duration-200 group"
                        >
                          {album.coverImage ? (
                            <img
                              src={album.coverImage}
                              alt={album.albumName || album.title}
                              className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-sm"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-[var(--color-plum-950)] border border-[var(--border-subtle)] flex items-center justify-center text-xs shrink-0 text-[var(--text-faint)]">
                              <Disc className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--color-sand-50)] truncate transition-colors">
                              {album.albumName || album.title}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {album.artistNames?.join(', ') || 'Album'}
                              {album.releaseYear && ` • ${album.releaseYear}`}
                            </p>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-faint)] opacity-0 group-hover:opacity-100 transition-all shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tracks */}
              {tracks.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--text-faint)]">
                    Songs
                  </div>
                  <div className="space-y-1">
                    {tracks.map((track) => {
                      const trackId = track.id || track.spotifyId;
                      return (
                        <button
                          key={trackId}
                          onClick={() => {
                            onSelectAlbum({ ...track, targetType: 'track' });
                            onClose();
                          }}
                          className="w-full flex items-center gap-3.5 p-2 rounded-xl hover:bg-[var(--color-plum-800)]/70 text-left transition-all duration-200 group"
                        >
                          {track.coverImage ? (
                            <img
                              src={track.coverImage}
                              alt={track.trackName}
                              className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-sm"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-[var(--color-plum-950)] border border-[var(--border-subtle)] flex items-center justify-center text-xs shrink-0 text-[var(--text-faint)]">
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
                          </div>
                          <span className="text-[10px] font-mono text-[var(--text-faint)] shrink-0">
                            Song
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
