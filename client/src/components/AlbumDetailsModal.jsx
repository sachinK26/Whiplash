import React from 'react';
import { useAlbum, useReviewStats, useReviews, useToggleLikeReview } from '../hooks/useMusic';
import { useSelector } from 'react-redux';

export default function AlbumDetailsModal({ isOpen, onClose, spotifyId, onOpenReviewModal }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { data: album, isLoading: isAlbumLoading } = useAlbum(spotifyId);
  const { data: stats } = useReviewStats(spotifyId);
  const { data: reviewsData, isLoading: isReviewsLoading } = useReviews({ spotifyId });
  const toggleLikeMutation = useToggleLikeReview();

  if (!isOpen || !spotifyId) return null;

  const reviews = reviewsData?.data || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-3xl card-quiet bg-[var(--color-plum-900)] border border-[var(--color-sand-800)] shadow-2xl rounded-2xl z-10 flex flex-col max-h-[88vh] overflow-hidden">
        {/* Top bar with close */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[var(--color-border-subtle)] bg-[var(--color-plum-950)]/70">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
            <span className="text-xs uppercase tracking-wider text-[var(--color-sand-400)] font-semibold">
              Album Release Details
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--color-text-faint)] hover:text-[var(--color-text-main)] text-sm px-2 py-0.5 rounded transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content body */}
        <div className="overflow-y-auto p-6 space-y-6">
          {isAlbumLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <span className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-[var(--color-text-faint)]">Fetching album metadata from Spotify...</p>
            </div>
          ) : !album ? (
            <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
              Album details could not be found.
            </div>
          ) : (
            <>
              {/* Album Hero Info */}
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <img
                  src={album.coverImage || album.coverImages?.[0]?.url}
                  alt={album.albumName || album.name}
                  className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl object-cover shadow-lg border border-[var(--color-sand-800)] bg-[var(--color-plum-950)] shrink-0"
                />

                <div className="flex-1 space-y-2.5">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)]">
                      {album.albumName || album.name}
                    </h2>
                    <p className="text-sm font-medium text-[var(--color-text-muted)]">
                      {album.artistNames?.join(', ') || album.artists?.map(a => a.name).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-sand-400)] pt-1">
                    {album.releaseYear && <span>{album.releaseYear}</span>}
                    {album.totalTracks && <span>• {album.totalTracks} tracks</span>}
                    {album.label && <span>• {album.label}</span>}
                  </div>

                  {/* Rating overview */}
                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold text-[var(--color-accent)]">
                        {stats?.averageRating ? stats.averageRating.toFixed(1) : '—'}
                      </span>
                      <span className="text-xs text-[var(--color-sand-500)]">/ 5.0</span>
                    </div>
                    <div className="text-xs text-[var(--color-text-faint)]">
                      {stats?.totalReviews || 0} community {stats?.totalReviews === 1 ? 'rating' : 'ratings'}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2.5 pt-3">
                    <button
                      onClick={() => onOpenReviewModal(album)}
                      className="btn-accent"
                    >
                      ★ Log or Review
                    </button>
                    {album.spotifyUrl && (
                      <a
                        href={album.spotifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-subdued inline-flex items-center gap-1.5"
                      >
                        Listen on Spotify ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Tracklist Preview */}
              {album.tracks && album.tracks.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--color-border-subtle)]">
                  <h4 className="text-xs uppercase font-semibold tracking-wider text-[var(--color-sand-400)]">
                    Tracklist
                  </h4>
                  <div className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-plum-950)]/50 rounded-xl border border-[var(--color-sand-800)] max-h-48 overflow-y-auto">
                    {album.tracks.map((track, idx) => (
                      <div
                        key={track.id || track.spotifyId || idx}
                        className="flex items-center justify-between px-3.5 py-2 text-xs hover:bg-[var(--color-plum-800)]/60 transition-colors"
                      >
                        <div className="flex items-center gap-3 truncate">
                          <span className="font-mono text-[10px] text-[var(--color-sand-500)] w-4 text-right">
                            {track.trackNumber || idx + 1}
                          </span>
                          <span className="text-[var(--color-text-main)] truncate font-medium">
                            {track.name || track.trackName}
                          </span>
                        </div>
                        {track.durationMs && (
                          <span className="font-mono text-[10px] text-[var(--color-sand-500)] pl-2">
                            {Math.floor(track.durationMs / 60000)}:
                            {String(Math.floor((track.durationMs % 60000) / 1000)).padStart(2, '0')}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Community Reviews Section */}
              <div className="space-y-3 pt-2 border-t border-[var(--color-border-subtle)]">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs uppercase font-semibold tracking-wider text-[var(--color-sand-400)]">
                    Community Reviews ({reviews.length})
                  </h4>
                  <button
                    onClick={() => onOpenReviewModal(album)}
                    className="text-xs text-[var(--color-accent)] hover:underline"
                  >
                    + Write yours
                  </button>
                </div>

                {isReviewsLoading ? (
                  <div className="py-6 text-center text-xs text-[var(--color-text-faint)]">
                    Loading community reviews...
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="py-8 text-center bg-[var(--color-plum-950)]/40 rounded-xl border border-[var(--color-sand-800)] space-y-1">
                    <p className="text-xs text-[var(--color-text-muted)]">No reviews logged yet for this album.</p>
                    <p className="text-[11px] text-[var(--color-text-faint)]">Be the first to share your thoughts!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="p-3.5 rounded-xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[var(--color-text-main)]">
                              {rev.author?.displayName || rev.author?.username || 'Listener'}
                            </span>
                            <span className="text-[10px] text-[var(--color-sand-500)]">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-bold text-[var(--color-accent)] bg-[var(--color-plum-900)] px-2 py-0.5 rounded border border-[var(--color-sand-800)]">
                            ★ {rev.rating.toFixed(1)}
                          </span>
                        </div>

                        {rev.body && (
                          <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                            {rev.body}
                          </p>
                        )}

                        <div className="flex items-center gap-2 pt-1 text-[11px] text-[var(--color-sand-500)]">
                          <button
                            onClick={() => isAuthenticated && toggleLikeMutation.mutate(rev._id)}
                            className={`flex items-center gap-1 hover:text-[var(--color-text-main)] transition-colors ${
                              rev.isLiked ? 'text-[var(--color-accent)] font-semibold' : ''
                            }`}
                          >
                            <span>♥</span>
                            <span>{rev.likeCount || 0}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

