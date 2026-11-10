import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useSubmitReview, useToggleHearlist, useToggleFavourite } from '../hooks/useMusic';
import { X, Star, Bookmark, Heart, Disc, Music2 } from 'lucide-react';

export default function ReviewModal({ isOpen, onClose, targetItem }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [rating, setRating] = useState(4.0);
  const [hoverRating, setHoverRating] = useState(null);
  const [body, setBody] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const submitMutation = useSubmitReview();
  const hearlistMutation = useToggleHearlist();
  const favouriteMutation = useToggleFavourite();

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

      setSuccessMessage('Entry saved to diary.');
      setTimeout(() => {
        setBody('');
        setSuccessMessage('');
        onClose();
      }, 600);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save entry.');
    }
  };

  const stars = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md glass-panel-elevated shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-6 sm:p-7 rounded-2xl z-10 space-y-6">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3.5">
            {coverImage ? (
              <img
                src={coverImage}
                alt="Cover"
                className="w-12 h-12 rounded-xl object-cover bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-sm shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[var(--color-plum-950)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--text-faint)]">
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

          {/* Rating selector (0.5 to 5.0) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold uppercase tracking-wider text-[var(--text-faint)] text-[10px]">
                Score
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-sm text-[var(--color-gold)]">
                <Star className="w-3.5 h-3.5 fill-current" />
                {hoverRating || rating}
              </span>
            </div>

            <div className="flex items-center gap-1 pt-1">
              {stars.map((starValue) => {
                const isSelected = (hoverRating || rating) >= starValue;
                return (
                  <button
                    type="button"
                    key={starValue}
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(null)}
                    className={`h-7 flex-1 rounded-md flex items-center justify-center text-[10px] font-mono transition-all duration-150 ${
                      isSelected
                        ? 'bg-[var(--color-sand-100)] text-[var(--color-plum-950)] font-bold shadow-sm'
                        : 'bg-[var(--color-plum-950)] border border-[var(--border-subtle)] text-[var(--text-faint)] hover:border-[var(--border-medium)]'
                    }`}
                  >
                    {starValue}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-semibold tracking-wider text-[var(--text-faint)]">
              Impression / Note
            </label>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Record brief notes or thoughts..."
              className="w-full rounded-xl px-3.5 py-2.5 bg-[var(--color-plum-950)] border border-[var(--border-subtle)] text-xs text-[var(--text-main)] placeholder-[var(--text-faint)] focus:outline-none focus:border-[var(--color-sand-300)] resize-none"
            />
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
              {submitMutation.isPending ? 'Logging...' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
