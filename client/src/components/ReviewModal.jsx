import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useSubmitReview } from '../hooks/useMusic';

export default function ReviewModal({ isOpen, onClose, targetItem }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [rating, setRating] = useState(4.0);
  const [hoverRating, setHoverRating] = useState(null);
  const [body, setBody] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const submitMutation = useSubmitReview();

  if (!isOpen || !targetItem) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isAuthenticated) {
      setErrorMessage('You must be signed in to submit a review.');
      return;
    }

    try {
      await submitMutation.mutateAsync({
        spotifyId: targetItem.id || targetItem.spotifyId,
        targetType: targetItem.targetType || 'album',
        rating: Number(rating),
        body,
        trackName: targetItem.targetType === 'track' ? (targetItem.name || targetItem.title) : '',
        albumName: targetItem.targetType === 'album' || !targetItem.targetType ? (targetItem.albumName || targetItem.name || targetItem.title) : '',
        artistNames: targetItem.artistNames || (targetItem.artists ? targetItem.artists.map(a => a.name) : []),
        coverImage: targetItem.coverImage || targetItem.coverImages?.[0]?.url || '',
        releaseYear: targetItem.releaseYear || (targetItem.releaseDate ? parseInt(targetItem.releaseDate.slice(0, 4)) : null),
        containsSpoilers,
      });

      // Reset and close
      setBody('');
      onClose();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to submit review');
    }
  };

  const stars = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg card-quiet bg-[var(--color-plum-900)] border border-[var(--color-sand-800)] p-6 shadow-2xl rounded-2xl z-10 space-y-5">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[var(--color-border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            {targetItem.coverImage ? (
              <img
                src={targetItem.coverImage}
                alt="Cover"
                className="w-12 h-12 rounded object-cover shadow-sm bg-[var(--color-plum-950)]"
              />
            ) : (
              <div className="w-12 h-12 rounded bg-[var(--color-plum-950)] flex items-center justify-center text-lg">
                💿
              </div>
            )}
            <div>
              <p className="text-xs uppercase tracking-wider text-[var(--color-sand-400)]">
                Log / Review
              </p>
              <h3 className="text-base font-bold text-[var(--color-text-main)] truncate max-w-xs">
                {targetItem.name || targetItem.albumName || targetItem.title}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)] truncate">
                {targetItem.artistNames?.join(', ') || targetItem.artists?.map(a => a.name).join(', ')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--color-text-faint)] hover:text-[var(--color-text-main)] text-sm px-2 py-1"
          >
            ✕
          </button>
        </div>

        {/* Review Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="p-3 text-xs rounded-lg bg-red-950/60 border border-red-900 text-red-200">
              {errorMessage}
            </div>
          )}

          {/* Rating selector (0.5 to 5.0) */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-300)]">
                Rating
              </label>
              <span className="text-sm font-bold text-[var(--color-accent)]">
                {hoverRating || rating} / 5.0 ★
              </span>
            </div>
            <div className="flex items-center gap-1.5 py-1">
              {stars.map((starValue) => {
                const isSelected = (hoverRating || rating) >= starValue;
                return (
                  <button
                    type="button"
                    key={starValue}
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(null)}
                    className={`h-7 px-1.5 flex-1 rounded flex items-center justify-center text-[11px] font-mono font-medium transition-all ${
                      isSelected
                        ? 'bg-[var(--color-accent)] text-[var(--color-plum-950)] font-bold'
                        : 'bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-[var(--color-text-faint)] hover:border-[var(--color-sand-600)]'
                    }`}
                  >
                    {starValue}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review Body */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-sand-300)] mb-1.5">
              Review (optional)
            </label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What are your thoughts on this record? Production, highlights, atmosphere..."
              className="w-full rounded-lg px-3 py-2.5 bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-sm text-[var(--color-text-main)] placeholder-[var(--color-text-faint)] focus:outline-none focus:border-[var(--color-sand-500)] resize-none"
            />
          </div>

          {/* Options */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="spoilers"
              checked={containsSpoilers}
              onChange={(e) => setContainsSpoilers(e.target.checked)}
              className="accent-[var(--color-accent)] rounded"
            />
            <label htmlFor="spoilers" className="text-xs text-[var(--color-text-muted)] cursor-pointer">
              Mark as containing spoilers
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost-minimal"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="btn-accent px-5"
            >
              {submitMutation.isPending ? 'Publishing...' : 'Publish Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

