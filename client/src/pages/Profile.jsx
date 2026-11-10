import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserProfile, useReviews } from '../hooks/useMusic';

export default function Profile({ onSelectItem, onOpenReviewModal }) {
  const { username } = useParams();
  const auth = useSelector((state) => state.auth);
  const targetUsername = username || auth.user?.username;

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'albums' | 'songs' | 'hearlist' | 'favourites'

  const { data: profile, isLoading: isProfileLoading, isError } = useUserProfile(targetUsername);

  // Fetch reviews authored by this user
  const { data: userReviewsData, isLoading: isReviewsLoading } = useReviews({
    author: profile?.id,
  });

  const allReviews = userReviewsData?.data || [];
  const albumReviews = allReviews.filter((r) => r.targetType === 'album');
  const trackReviews = allReviews.filter((r) => r.targetType === 'track');
  const favourites = profile?.favourites || [];
  const hearlist = profile?.hearlist || [];

  if (isProfileLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <span className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[var(--color-text-faint)]">Loading user profile...</p>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="text-xl font-bold text-[var(--color-text-main)]">User Not Found</h2>
        <p className="text-xs text-[var(--color-text-muted)]">
          The member &ldquo;{targetUsername}&rdquo; does not exist or has not registered yet.
        </p>
        <Link to="/" className="btn-accent text-xs">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-base)] pb-16">
      {/* Profile Header (Letterboxd Style) */}
      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-b from-[var(--color-plum-950)] to-[var(--color-plum-900)] py-12 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--color-plum-800)] border-2 border-[var(--color-sand-800)] flex items-center justify-center text-3xl font-bold text-[var(--color-sand-200)] shadow-xl shrink-0 overflow-hidden">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.username} className="w-full h-full object-cover" />
            ) : (
              (profile.displayName || profile.username)[0].toUpperCase()
            )}
          </div>

          {/* User Bio & Meta */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--color-text-main)]">
                {profile.displayName || profile.username}
              </h1>
              <span className="text-xs font-mono text-[var(--color-sand-400)]">
                @{profile.username}
              </span>
            </div>

            <p className="text-xs text-[var(--color-text-muted)] max-w-xl leading-relaxed">
              {profile.bio || 'Music lover. Logging and rating favourite records on Whiplash.'}
            </p>

            <p className="text-[11px] text-[var(--color-sand-500)] pt-1">
              Member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </p>
          </div>

          {/* Letterboxd-Style Stat Badges */}
          <div className="flex items-center gap-4 bg-[var(--color-plum-950)]/70 px-5 py-3 rounded-2xl border border-[var(--color-sand-800)]">
            <div className="text-center">
              <div className="text-lg font-extrabold font-mono text-[var(--color-accent)]">
                {profile.stats?.totalReviews || 0}
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                Logged
              </div>
            </div>
            <div className="w-px h-8 bg-[var(--color-border-subtle)]" />
            <div className="text-center">
              <div className="text-lg font-extrabold font-mono text-[var(--color-sand-100)]">
                {profile.stats?.hearlistCount || 0}
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                Hearlist
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabbed Layout */}
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Profile Tabs */}
        <div className="flex items-center gap-6 border-b border-[var(--color-border-subtle)] pb-3 overflow-x-auto">
          {[
            { id: 'overview', label: 'Profile' },
            { id: 'albums', label: `Rated Albums (${albumReviews.length})` },
            { id: 'songs', label: `Rated Songs (${trackReviews.length})` },
            { id: 'hearlist', label: `Hearlist (${hearlist.length})` },
            { id: 'favourites', label: `Favourites (${favourites.length}/4)` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs uppercase font-bold tracking-wider pb-3 -mb-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[var(--color-accent)] text-[var(--color-text-main)]'
                  : 'border-transparent text-[var(--color-sand-400)] hover:text-[var(--color-text-muted)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            {/* Top 4 Favourites Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                  Top 4 Favourite Music
                </h3>
                {favourites.length < 4 && profile.isOwner && (
                  <span className="text-[11px] text-[var(--color-sand-500)]">
                    Pick up to 4 from any album or song details
                  </span>
                )}
              </div>

              {favourites.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-faint)]">
                  No top 4 favourites chosen yet. Add your favourite records or songs to display here.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {favourites.map((fav) => (
                    <div
                      key={fav.spotifyId}
                      onClick={() => onSelectItem(fav)}
                      className="group cursor-pointer space-y-2 p-2 rounded-xl hover:bg-[var(--color-plum-850)] border border-transparent hover:border-[var(--color-sand-800)] transition-all"
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] shadow-md">
                        {fav.coverImage ? (
                          <img
                            src={fav.coverImage}
                            alt={fav.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl">
                            {fav.targetType === 'track' ? '🎵' : '💿'}
                          </div>
                        )}
                        <span className="absolute top-2 right-2 text-xs font-mono text-[var(--color-accent)] bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm">
                          ★ Fav
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-[var(--color-text-main)] truncate group-hover:text-[var(--color-accent)]">
                          {fav.title}
                        </h4>
                        <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                          {fav.artistNames?.join(', ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Logs & Reviews */}
            <div className="space-y-4">
              <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                Recent Diary Logs &amp; Reviews
              </h3>

              {isReviewsLoading ? (
                <div className="py-10 text-center text-xs text-[var(--color-text-faint)]">
                  Loading user reviews...
                </div>
              ) : allReviews.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-faint)]">
                  No records or tracks reviewed yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {allReviews.slice(0, 6).map((rev) => (
                    <div
                      key={rev._id}
                      onClick={() => onSelectItem(rev)}
                      className="p-3.5 rounded-xl bg-[var(--color-plum-850)] border border-[var(--color-sand-800)] hover:border-[var(--color-sand-600)] transition-all cursor-pointer space-y-2.5"
                    >
                      <div className="flex gap-3">
                        {rev.coverImage ? (
                          <img
                            src={rev.coverImage}
                            alt="Cover"
                            className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[var(--color-plum-950)]"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-[var(--color-plum-950)] flex items-center justify-center text-base shrink-0">
                            {rev.targetType === 'track' ? '🎵' : '💿'}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-[var(--color-text-main)] truncate">
                              {rev.targetType === 'track' ? rev.trackName : rev.albumName}
                            </h4>
                            <span className="text-xs font-mono font-bold text-[var(--color-accent)] bg-[var(--color-plum-950)] px-1.5 py-0.5 rounded border border-[var(--color-sand-800)] shrink-0">
                              ★ {rev.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                            {rev.artistNames?.join(', ')}
                          </p>
                          <span className="text-[10px] text-[var(--color-sand-500)] uppercase font-mono">
                            {rev.targetType}
                          </span>
                        </div>
                      </div>

                      {rev.body && (
                        <p className="text-xs text-[var(--color-text-muted)] line-clamp-2 leading-relaxed">
                          &ldquo;{rev.body}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Rated Albums */}
        {activeTab === 'albums' && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
              All Rated Albums ({albumReviews.length})
            </h3>
            {albumReviews.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-faint)]">
                No albums rated yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                {albumReviews.map((rev) => (
                  <div
                    key={rev._id}
                    onClick={() => onSelectItem(rev)}
                    className="group cursor-pointer space-y-1.5 p-2 rounded-xl hover:bg-[var(--color-plum-850)] transition-all"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--color-sand-800)]">
                      <img
                        src={rev.coverImage}
                        alt={rev.albumName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1.5 right-1.5 text-[11px] font-mono font-bold text-[var(--color-accent)] bg-black/75 px-1.5 py-0.5 rounded">
                        ★ {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-[var(--color-text-main)] truncate">
                      {rev.albumName}
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                      {rev.artistNames?.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Rated Songs */}
        {activeTab === 'songs' && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
              All Rated Tracks &amp; Songs ({trackReviews.length})
            </h3>
            {trackReviews.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-faint)]">
                No songs rated yet. You can rate any individual song from Spotify search results or tracklists.
              </div>
            ) : (
              <div className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-plum-950)] rounded-xl border border-[var(--color-sand-800)] overflow-hidden">
                {trackReviews.map((rev) => (
                  <div
                    key={rev._id}
                    onClick={() => onSelectItem(rev)}
                    className="flex items-center justify-between p-3.5 hover:bg-[var(--color-plum-850)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 truncate">
                      {rev.coverImage ? (
                        <img
                          src={rev.coverImage}
                          alt={rev.trackName}
                          className="w-10 h-10 rounded-lg object-cover bg-[var(--color-plum-900)] shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[var(--color-plum-900)] flex items-center justify-center text-xs">
                          🎵
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[var(--color-text-main)] truncate">
                          {rev.trackName}
                        </p>
                        <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                          {rev.artistNames?.join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-xs font-mono font-bold text-[var(--color-accent)]">
                        ★ {rev.rating.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-[var(--color-sand-500)]">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Hearlist (Watchlist equivalent) */}
        {activeTab === 'hearlist' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
                Hearlist ({hearlist.length})
              </h3>
              <p className="text-[11px] text-[var(--color-sand-500)]">
                Albums and songs queued to listen to
              </p>
            </div>

            {hearlist.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-faint)]">
                Your Hearlist is empty. Click &ldquo;🎧 Hearlist&rdquo; on any record or song to queue it here.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                {hearlist.map((item) => (
                  <div
                    key={item.spotifyId}
                    onClick={() => onSelectItem(item)}
                    className="group cursor-pointer space-y-1.5 p-2 rounded-xl hover:bg-[var(--color-plum-850)] transition-all"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--color-sand-800)]">
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">
                          {item.targetType === 'track' ? '🎵' : '💿'}
                        </div>
                      )}
                      <span className="absolute top-1.5 left-1.5 text-[9px] uppercase font-bold tracking-wider bg-black/75 px-1.5 py-0.5 rounded text-[var(--color-sand-300)]">
                        {item.targetType}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-[var(--color-text-main)] truncate">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                      {item.artistNames?.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Favourites */}
        {activeTab === 'favourites' && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-[var(--color-sand-400)]">
              Top 4 Hall of Fame Favourites ({favourites.length}/4)
            </h3>
            {favourites.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] text-xs text-[var(--color-text-faint)]">
                No favourites selected. Open any album or song and tap &ldquo;♥ Favourite&rdquo; to add it to your profile.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {favourites.map((fav) => (
                  <div
                    key={fav.spotifyId}
                    onClick={() => onSelectItem(fav)}
                    className="group cursor-pointer space-y-2 p-2 rounded-xl hover:bg-[var(--color-plum-850)] border border-transparent hover:border-[var(--color-sand-800)] transition-all"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--color-sand-800)] shadow-md">
                      {fav.coverImage ? (
                        <img
                          src={fav.coverImage}
                          alt={fav.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">
                          {fav.targetType === 'track' ? '🎵' : '💿'}
                        </div>
                      )}
                      <span className="absolute top-2 right-2 text-xs font-mono text-[var(--color-accent)] bg-black/75 px-1.5 py-0.5 rounded">
                        ★ Fav
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-[var(--color-text-main)] truncate">
                      {fav.title}
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-muted)] truncate">
                      {fav.artistNames?.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

