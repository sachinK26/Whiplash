import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  useAlbum,
  useTrack,
  useReviewStats,
  useReviews,
  useToggleLikeReview,
  useToggleHearlist,
  useToggleFavourite,
} from '../hooks/useMusic';
import {
  ArrowLeft,
  Star,
  Bookmark,
  Heart,
  ExternalLink,
  Disc,
  Music2,
} from 'lucide-react';

export default function MusicDetails({ targetType = 'album', onOpenReviewModal }) {
  const { id: spotifyId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const isTrack = targetType === 'track';

  const { data: albumData, isLoading: isAlbumLoading } = useAlbum(!isTrack ? spotifyId : null);
  const { data: trackData, isLoading: isTrackLoading } = useTrack(isTrack ? spotifyId : null);
  const { data: stats } = useReviewStats(spotifyId);
  const { data: reviewsData, isLoading: isReviewsLoading } = useReviews({ spotifyId });

  const toggleLikeMutation = useToggleLikeReview();
  const toggleHearlistMutation = useToggleHearlist();
  const toggleFavouriteMutation = useToggleFavourite();

  const item = isTrack ? trackData : albumData;
  const isLoading = isTrack ? isTrackLoading : isAlbumLoading;
  const reviews = reviewsData?.data || [];

  if (isLoading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)]">
        <span className="w-6 h-6 border-2 border-[var(--color-beige-200)] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[var(--text-faint)]">Loading {isTrack ? 'song' : 'album'}...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 px-6 text-center bg-[var(--bg-canvas)]">
        <Disc className="w-10 h-10 text-[var(--text-faint)] opacity-50" />
        <h2 className="text-xl font-bold text-[var(--text-main)]">Entry Not Found</h2>
        <p className="text-xs text-[var(--text-subtle)]">
          We couldn&apos;t load this {isTrack ? 'track' : 'album'} from Spotify.
        </p>
        <button onClick={() => navigate(-1)} className="btn-sand text-xs">
          Go Back
        </button>
      </div>
    );
  }

  const title = isTrack
    ? (item.name || item.trackName || item.title)
    : (item.albumName || item.name || item.title);
  const artistNames = item.artistNames || (item.artists ? item.artists.map((a) => a.name) : []);
  const coverImage = item.coverImage || item.coverImages?.[0]?.url || '';
  const releaseYear = item.releaseYear || (item.releaseDate ? parseInt(item.releaseDate.slice(0, 4), 10) : null);
  const spotifyUrl = item.spotifyUrl;

  const payloadForActions = {
    spotifyId,
    targetType,
    title,
    artistNames,
    coverImage,
    releaseYear,
    albumName: item.albumName,
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
      {/* Letterboxd-style Full-Width Atmospheric Backdrop */}
      <div className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        {coverImage && (
          <div
            className="absolute inset-0 bg-cover bg-center scale-110 blur-3xl opacity-25 pointer-events-none"
            style={{ backgroundImage: `url(${coverImage})` }}
          />
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(25, 31, 51, 0.55) 0%, rgba(25, 31, 51, 0.92) 70%, var(--bg-canvas) 100%)',
          }}
        />

        <div className="relative max-w-5xl mx-auto px-6 sm:px-8 pt-8 pb-14 space-y-8 z-10">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-subtle)] hover:text-[var(--text-main)] transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>

          {/* Hero Layout */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-10 items-center md:items-end">
            {/* Artwork */}
            <div className="shrink-0">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt={title}
                  className="w-52 h-52 sm:w-64 sm:h-64 rounded-2xl object-cover shadow-[0_24px_60px_rgba(0,0,0,0.65)] border border-[var(--border-medium)] bg-[var(--color-midnight-950)]"
                />
              ) : (
                <div className="w-52 h-52 sm:w-64 sm:h-64 rounded-2xl bg-[var(--color-midnight-950)] border border-[var(--border-medium)] flex items-center justify-center text-[var(--text-faint)]">
                  {isTrack ? <Music2 className="w-12 h-12" /> : <Disc className="w-12 h-12" />}
                </div>
              )}
            </div>

            {/* Metadata & Actions */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div className="space-y-1.5">
                <span className="inline-block text-[10px] uppercase font-mono tracking-[0.18em] text-[var(--text-faint)]">
                  {isTrack ? 'Song / Track' : 'Album'}
                </span>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-main)] leading-tight">
                  {title}
                </h1>
                <p className="text-base sm:text-lg font-medium text-[var(--text-muted)]">
                  {artistNames.join(', ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs text-[var(--text-subtle)] font-mono">
                {releaseYear && <span>{releaseYear}</span>}
                {!isTrack && item.totalTracks && <span>&bull; {item.totalTracks} tracks</span>}
                {isTrack && item.durationMs && (
                  <span>
                    &bull; {Math.floor(item.durationMs / 60000)}:
                    {String(Math.floor((item.durationMs % 60000) / 1000)).padStart(2, '0')}
                  </span>
                )}
                {isTrack && item.albumName && (
                  <span>
                    &bull;{' '}
                    {item.albumId ? (
                      <Link
                        to={`/album/${item.albumId}`}
                        className="hover:text-[var(--text-main)] underline"
                      >
                        {item.albumName}
                      </Link>
                    ) : (
                      item.albumName
                    )}
                  </span>
                )}
                {item.label && <span>&bull; {item.label}</span>}
              </div>

              {/* Rating Overview */}
              <div className="flex items-center justify-center md:justify-start gap-4 pt-1">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-[var(--border-medium)] text-[var(--color-gold)] font-mono text-base font-bold">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{stats?.averageRating ? stats.averageRating.toFixed(1) : '—'}</span>
                </div>
                <span className="text-xs text-[var(--text-subtle)]">
                  {stats?.totalReviews || 0} community {stats?.totalReviews === 1 ? 'rating' : 'ratings'}
                </span>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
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
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 py-12 space-y-12">
        {/* Tracklist (for albums) */}
        {!isTrack && item.tracks && item.tracks.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xs uppercase font-semibold tracking-[0.16em] text-[var(--text-faint)]">
              Tracklist
            </h2>
            <div className="divide-y divide-[var(--border-subtle)] glass-panel rounded-2xl overflow-hidden">
              {item.tracks.map((track, idx) => {
                const trackId = track.id || track.spotifyId;
                return (
                  <div
                    key={trackId || idx}
                    onClick={() => trackId && navigate(`/track/${trackId}`)}
                    className="flex items-center justify-between px-5 py-3 text-xs hover:bg-[var(--color-midnight-800)]/70 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-4 truncate">
                      <span className="font-mono text-[11px] text-[var(--text-faint)] w-5 text-right">
                        {track.trackNumber || idx + 1}
                      </span>
                      <span className="text-[var(--text-main)] group-hover:text-[var(--color-beige-50)] truncate font-medium transition-colors">
                        {track.name || track.trackName}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      {track.durationMs && (
                        <span className="font-mono text-[11px] text-[var(--text-faint)]">
                          {Math.floor(track.durationMs / 60000)}:
                          {String(Math.floor((track.durationMs % 60000) / 1000)).padStart(2, '0')}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenReviewModal({
                            spotifyId: trackId,
                            targetType: 'track',
                            title: track.name || track.trackName,
                            albumName: title,
                            artistNames,
                            coverImage,
                            releaseYear,
                          });
                        }}
                        className="opacity-0 group-hover:opacity-100 px-2.5 py-1 rounded-full bg-[var(--color-midnight-750)] text-[10px] uppercase font-semibold text-[var(--color-beige-100)] hover:bg-[var(--color-beige-100)] hover:text-[var(--color-midnight-950)] transition-all"
                      >
                        Rate
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Community Reviews Section */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-xs uppercase font-semibold tracking-[0.16em] text-[var(--text-faint)]">
              Reviews ({reviews.length})
            </h2>
            <button
              onClick={() => onOpenReviewModal(payloadForActions)}
              className="btn-ghost-pill py-1.5 px-3.5 text-xs"
            >
              Leave review
            </button>
          </div>

          {isReviewsLoading ? (
            <div className="py-12 text-center text-xs text-[var(--text-faint)]">
              Loading reviews...
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-14 text-center glass-panel rounded-2xl space-y-3">
              <p className="text-xs text-[var(--text-muted)]">No reviews logged yet.</p>
              <button
                onClick={() => onOpenReviewModal(payloadForActions)}
                className="btn-sand text-xs"
              >
                Leave review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-5 rounded-2xl glass-panel space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/profile/${rev.author?.username}`}
                          className="text-xs font-semibold text-[var(--text-main)] hover:underline"
                        >
                          {rev.author?.displayName || rev.author?.username || 'Listener'}
                        </Link>
                        <span className="text-[10px] font-mono text-[var(--text-faint)]">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[var(--color-gold)]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>

                    {rev.body && (
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed font-light italic">
                        &ldquo;{rev.body}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-faint)]">
                    <button
                      onClick={() => isAuthenticated && toggleLikeMutation.mutate(rev._id)}
                      className={`flex items-center gap-1.5 hover:text-[var(--text-main)] transition-colors ${
                        rev.isLiked ? 'text-[var(--color-beige-100)] font-semibold' : ''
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
        </section>
      </main>
    </div>
  );
}

