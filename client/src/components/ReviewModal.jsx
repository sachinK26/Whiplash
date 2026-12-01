import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useSubmitReview } from '../hooks/useMusic';
import { X, Star, Disc, Music2 } from 'lucide-react';

export default function ReviewModal({ isOpen, onClose, targetItem }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [rating, setRating] = useState(4.0);
  const [hoverRating, setHoverRating] = useState(null);
  const [body, setBody] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const submitMutation = useSubmitReview();

  if (!isOpen || !targetItem) return null;

  const isTrack = targetItem.targetType === 'track';
  const title = isTrack
    ? (targetItem.name || targetItem.trackName || targetItem.title)
    : (targetItem.name || targetItem.albumName || targetItem.title);

  const artistNames = targetItem.artistNames || (targetItem.artists ? targetItem.artists.map(a => a.name) : []);
  const coverImage = targetItem.coverImage || targetItem.coverImages?.[0]?.url || '';
  const releaseYear = targetItem.releaseYear || (targetItem.releaseDate ? parseInt(targetItem.releaseDate.slice(0, 4)) : null);
  const spotifyId = targetItem.id || targetItem.spotifyId;
  const targetType = targetItem.targetType || 'album';

  const activeRating = hoverRating !== null ? hoverRating : rating;

  const handleStarMouseMove = (e, starIndex) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    setHoverRating(isLeftHalf ? starIndex - 0.5 : starIndex);
  };

  const handleStarClick = (e, starIndex) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    setRating(isLeftHalf ? starIndex - 0.5 : starIndex);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!isAuthenticated) {
      setErrorMessage('Sign in required to log music.');
      return;
    }

    try {
      await submitMutation.mutateAsync({
        spotifyId,
        targetType,
        rating: Number(rating),
        body,
        trackName: isTrack ? title : '',
        albumName: !isTrack ? title : (targetItem.albumName || ''),
        artistNames,
        coverImage,
        releaseYear,
        containsSpoilers,
      });

      setSuccessMessage('Review saved to your diary.');
      setTimeout(() => {
        setBody('');
        setSuccessMessage('');
        onClose();
      }, 600);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save review.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md glass-panel-elevated shadow-[0_24px_64px_rgba(0,0,0,0.75)] p-6 sm:p-7 rounded-2xl z-10 space-y-6">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3.5">
            {coverImage ? (
              <img
                src={coverImage}
                alt="Cover"
                className="w-12 h-12 rounded-xl object-cover bg-[var(--color-midnight-950)] border border-[var(--border-subtle)] shadow-sm shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[var(--color-midnight-950)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--text-faint)]">
                {isTrack ? <Music2 className="w-5 h-5" /> : <Disc className="w-5 h-5" />}
              </div>
            )}
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--text-faint)]">
                {isTrack ? 'Rate Song' : 'Rate Album'}
              </span>
              <h3 className="text-sm font-bold text-[var(--text-main)] truncate max-w-[220px]">
                {title}
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate max-w-[220px]">
                {artistNames.join(', ')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="icon-button p-1.5"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMessage && (
            <div className="p-3 text-xs rounded-xl bg-red-950/60 border border-red-900/60 text-red-200">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="p-3 text-xs rounded-xl bg-emerald-950/60 border border-emerald-900/60 text-emerald-200">
              {successMessage}
            </div>
          )}

          {/* 5 Large Interactive Stars (supports half-stars, no numbers) */}
          <div className="space-y-2.5">
            <span className="block font-semibold uppercase tracking-wider text-[var(--text-faint)] text-[10px]">
              Rating
            </span>

            <div
              className="flex items-center justify-center gap-2.5 py-2"
              onMouseLeave={() => setHoverRating(null)}
            >
              {[1, 2, 3, 4, 5].map((starIndex) => {
                const isFull = activeRating >= starIndex;
                const isHalf = !isFull && activeRating >= starIndex - 0.5;

                return (
                  <button
                    key={starIndex}
                    type="button"
                    aria-label={`Rate ${starIndex} stars`}
                    onMouseMove={(e) => handleStarMouseMove(e, starIndex)}
                    onClick={(e) => handleStarClick(e, starIndex)}
                    className="relative w-10 h-10 flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-110 focus:outline-none"
                  >
                    {/* Base Empty Star */}
                    <Star className="w-9 h-9 text-[var(--text-faint)]/40 stroke-[1.5]" />

                    {/* Full Fill */}
                    {isFull && (
                      <Star className="w-9 h-9 text-[var(--color-gold)] fill-[var(--color-gold)] absolute inset-0 m-auto transition-all duration-150" />
                    )}

                    {/* Half Fill (clipped to left 50%) */}
                    {isHalf && (
                      <div className="absolute inset-0 m-auto w-9 h-9 overflow-hidden" style={{ clipPath: 'inset(0 50% 0 0)' }}>
                        <Star className="w-9 h-9 text-[var(--color-gold)] fill-[var(--color-gold)]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review Body */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-semibold tracking-wider text-[var(--text-faint)]">
              Leave review
            </label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your review..."
              className="w-full rounded-xl px-3.5 py-2.5 bg-[var(--color-midnight-950)] border border-[var(--border-subtle)] text-xs text-[var(--text-main)] placeholder-[var(--text-faint)] focus:outline-none focus:border-[var(--color-beige-300)] resize-none"
            />
          </div>

          {/* Spoilers */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="spoilers"
              checked={containsSpoilers}
              onChange={(e) => setContainsSpoilers(e.target.checked)}
              className="accent-[var(--color-gold)] rounded"
            />
            <label htmlFor="spoilers" className="text-xs text-[var(--text-subtle)] cursor-pointer">
              Contains spoilers
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost-pill text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="btn-sand text-xs"
            >
              {submitMutation.isPending ? 'Saving...' : 'Publish Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
