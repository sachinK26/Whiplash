import React from 'react';
import { useAlbum, useTrack, useReviewStats, useReviews, useToggleLikeReview, useToggleHearlist, useToggleFavourite } from '../hooks/useMusic';
import { useSelector } from 'react-redux';
import { X, Star, Bookmark, Heart, ExternalLink, Disc, Music2, HeartHandshake } from 'lucide-react';

export default function ItemDetailsModal({ isOpen, onClose, selectedItem, onOpenReviewModal }) {
  const { isAuthenticated } = useSelector((state) => state.auth);

  const spotifyId = typeof selectedItem === 'string' ? selectedItem : (selectedItem?.id || selectedItem?.spotifyId);
  const targetType = selectedItem?.targetType || 'album';
  const isTrack = targetType === 'track';

  const { data: albumData, isLoading: isAlbumLoading } = useAlbum(!isTrack ? spotifyId : null);
  const { data: trackData, isLoading: isTrackLoading } = useTrack(isTrack ? spotifyId : null);
  const { data: stats } = useReviewStats(spotifyId);
  const { data: reviewsData, isLoading: isReviewsLoading } = useReviews({ spotifyId });

  const toggleLikeMutation = useToggleLikeReview();
  const toggleHearlistMutation = useToggleHearlist();
  const toggleFavouriteMutation = useToggleFavourite();

  if (!isOpen || !spotifyId) return null;

  const item = isTrack ? trackData : albumData;
  const isLoading = isTrack ? isTrackLoading : isAlbumLoading;
  const reviews = reviewsData?.data || [];

  const title = isTrack
    ? (item?.name || item?.trackName || selectedItem?.name || selectedItem?.title)
    : (item?.albumName || item?.name || selectedItem?.albumName || selectedItem?.title);

  const artistNames = item?.artistNames || (item?.artists ? item.artists.map(a => a.name) : (selectedItem?.artistNames || []));
  const coverImage = item?.coverImage || item?.coverImages?.[0]?.url || selectedItem?.coverImage || '';
  const releaseYear = item?.releaseYear || (item?.releaseDate ? parseInt(item.releaseDate.slice(0, 4)) : selectedItem?.releaseYear);
  const spotifyUrl = item?.spotifyUrl || selectedItem?.spotifyUrl;

  const payloadForActions = {
    spotifyId,
    targetType,
    title,
    artistNames,
    coverImage,
    releaseYear,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-3xl glass-panel-elevated shadow-[0_24px_64px_rgba(0,0,0,0.85)] rounded-2xl z-10 flex flex-col max-h-[88vh] overflow-hidden">
        {/* Minimalist Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--color-plum-950)]/70">
          <span className="text-[10px] uppercase font-mono tracking-[0.16em] text-[var(--text-faint)]">
            {isTrack ? 'Song Entry' : 'Album Entry'}
          </span>
          <button
            onClick={onClose}
            className="icon-button p-1.5"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <span className="w-5 h-5 border-2 border-[var(--color-sand-200)] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-[var(--text-faint)]">Syncing Spotify entry...</p>
            </div>
          ) : !item && !selectedItem ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)]">
              Entry could not be retrieved.
            </div>
          ) : (
            <>
              {/* Hero Info */}
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
                <div className="relative shrink-0 mx-auto sm:mx-0">
                  <img
                    src={coverImage}
                    alt={title}
                    className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl object-cover shadow-[0_12px_28px_rgba(0,0,0,0.65)] border border-[var(--border-subtle)] bg-[var(--color-plum-950)]"
                  />
                </div>

                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-main)] leading-snug">
                      {title}
                    </h2>
                    <p className="text-sm font-medium text-[var(--text-muted)]">
                      {artistNames.join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs text-[var(--text-faint)] font-mono">
                    {releaseYear && <span>{releaseYear}</span>}
                    {!isTrack && item?.totalTracks && <span>&bull; {item.totalTracks} tracks</span>}
                    {isTrack && item?.durationMs && (
                      <span>
                        &bull; {Math.floor(item.durationMs / 60000)}:
                        {String(Math.floor((item.durationMs % 60000) / 1000)).padStart(2, '0')}
                      </span>
                    )}
                    {item?.albumName && isTrack && <span>&bull; {item.albumName}</span>}
                  </div>

                  {/* Rating overview */}
                  <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border border-[var(--border-subtle)] text-[var(--color-gold)] font-mono text-sm font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{stats?.averageRating ? stats.averageRating.toFixed(1) : '—'}</span>
                    </div>
                    <span className="text-xs text-[var(--text-faint)]">
                      {stats?.totalReviews || 0} {stats?.totalReviews === 1 ? 'rating' : 'ratings'}
                    </span>
                  </div>

                  {/* Floating Action Controls */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-3">
                    <button
                      onClick={() => onOpenReviewModal(payloadForActions)}
                      className="btn-sand"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>Rate &amp; Log</span>
                    </button>

                    {isAuthenticated && (
                      <>
                        <button
                          onClick={() => toggleHearlistMutation.mutate(payloadForActions)}
                          className="icon-button"
                          title="Add to Hearlist"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleFavouriteMutation.mutate(payloadForActions)}
                          className="icon-button hover:text-[var(--color-gold)]"
                          title="Top 4 Favourite"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {spotifyUrl && (
                      <a
                        href={spotifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-button"
                        title="Open on Spotify"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Album Tracklist Preview (if viewing an album) */}
              {!isTrack && item?.tracks && item.tracks.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
                  <h4 className="text-[10px] uppercase font-semibold tracking-[0.16em] text-[var(--text-faint)]">
                    Track Index
                  </h4>
                  <div className="divide-y divide-[var(--border-subtle)] glass-panel rounded-2xl overflow-hidden max-h-56 overflow-y-auto">
                    {item.tracks.map((track, idx) => (
                      <div
                        key={track.id || track.spotifyId || idx}
                        className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-[var(--color-plum-800)]/60 transition-colors group"
                      >
                        <div className="flex items-center gap-3.5 truncate">
                          <span className="font-mono text-[10px] text-[var(--text-faint)] w-4 text-right">
                            {track.trackNumber || idx + 1}
                          </span>
                          <span className="text-[var(--text-main)] truncate font-medium">
                            {track.name || track.trackName}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {track.durationMs && (
                            <span className="font-mono text-[10px] text-[var(--text-faint)]">
                              {Math.floor(track.durationMs / 60000)}:
                              {String(Math.floor((track.durationMs % 60000) / 1000)).padStart(2, '0')}
                            </span>
                          )}
                          <button
                            onClick={() =>
                              onOpenReviewModal({
                                spotifyId: track.id || track.spotifyId,
                                targetType: 'track',
                                title: track.name || track.trackName,
                                albumName: title,
                                artistNames,
                                coverImage,
                                releaseYear,
                              })
                            }
                            className="opacity-0 group-hover:opacity-100 text-[10px] uppercase font-semibold text-[var(--color-sand-100)] hover:text-white transition-opacity"
                          >
                            Rate
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Community Reviews Section */}
              <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] uppercase font-semibold tracking-[0.16em] text-[var(--text-faint)]">
                    Community Impressions ({reviews.length})
                  </h4>
                  <button
                    onClick={() => onOpenReviewModal(payloadForActions)}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] underline transition-colors"
                  >
                    Add note
                  </button>
                </div>

                {isReviewsLoading ? (
                  <div className="py-6 text-center text-xs text-[var(--text-faint)]">
                    Loading entries...
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="py-10 text-center glass-panel rounded-2xl space-y-1">
                    <p className="text-xs text-[var(--text-muted)]">No reviews logged yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="p-4 rounded-xl glass-panel space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[var(--text-main)]">
                              {rev.author?.displayName || rev.author?.username || 'Listener'}
                            </span>
                            <span className="text-[10px] font-mono text-[var(--text-faint)]">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[var(--color-gold)]">
                            <Star className="w-3 h-3 fill-current" />
                            {rev.rating.toFixed(1)}
                          </span>
                        </div>

                        {rev.body && (
                          <p className="text-xs text-[var(--text-muted)] leading-relaxed font-light italic">
                            &ldquo;{rev.body}&rdquo;
                          </p>
                        )}

                        <div className="flex items-center gap-2 pt-1 text-[11px] text-[var(--text-faint)]">
                          <button
                            onClick={() => isAuthenticated && toggleLikeMutation.mutate(rev._id)}
                            className={`flex items-center gap-1 hover:text-[var(--text-main)] transition-colors ${
                              rev.isLiked ? 'text-[var(--color-sand-100)] font-semibold' : ''
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${rev.isLiked ? 'fill-current' : ''}`} />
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
