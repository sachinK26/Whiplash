import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserProfile, useReviews } from '../hooks/useMusic';
import { Disc, Music2, Star, Calendar, Bookmark, Heart, Sparkles } from 'lucide-react';

export default function Profile({ onSelectItem, onOpenReviewModal }) {
  const { username } = useParams();
  const auth = useSelector((state) => state.auth);
  const targetUsername = username || auth.user?.username;

  const [activeTab, setActiveTab] = useState('overview');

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
        <span className="w-5 h-5 border-2 border-[var(--color-sand-200)] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[var(--text-faint)]">Gathering member profile...</p>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="max-w-4xl mx-auto py-24 px-6 text-center space-y-4">
        <h2 className="text-xl font-bold text-[var(--text-main)]">Profile Not Found</h2>
        <p className="text-xs text-[var(--text-subtle)]">
          The member &ldquo;{targetUsername}&rdquo; does not exist or has not registered yet.
        </p>
        <Link to="/" className="btn-sand text-xs inline-block">
          Return to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
      {/* Editorial Profile Header */}
      <section className="border-b border-[var(--border-subtle)] bg-[radial-gradient(ellipse_at_top,rgba(62,75,117,0.32)_0%,rgba(25,31,51,0.95)_75%)] py-14 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center sm:items-start gap-7">
          {/* Avatar with subtle glow */}
          <div className="relative group">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--color-plum-850)] border border-[var(--border-medium)] flex items-center justify-center text-2xl font-bold text-[var(--text-main)] shadow-[0_8px_30px_rgba(0,0,0,0.6)] shrink-0 overflow-hidden">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.username} className="w-full h-full object-cover" />
              ) : (
                (profile.displayName || profile.username)[0].toUpperCase()
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--color-plum-900)] border border-[var(--border-subtle)] flex items-center justify-center text-[10px] text-[var(--color-gold)]">
              ★
            </span>
          </div>

          {/* User Bio & Meta */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
                {profile.displayName || profile.username}
              </h1>
              <span className="text-xs font-mono text-[var(--text-faint)]">
                @{profile.username}
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] max-w-xl leading-relaxed">
              {profile.bio || 'Curating soundscapes and recording impressions on Whiplash.'}
            </p>

            <div className="flex items-center justify-center sm:justify-start gap-4 text-[11px] text-[var(--text-faint)] pt-1">
              <span className="flex items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5 text-[var(--text-faint)]" />
                Member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Minimalist Stat Badges */}
          <div className="flex items-center gap-6 glass-panel px-6 py-4 rounded-2xl shadow-sm">
            <div className="text-center">
              <div className="text-xl font-extrabold font-mono text-[var(--text-main)]">
                {profile.stats?.totalReviews || 0}
              </div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                Entries
              </div>
            </div>
            <div className="w-px h-8 bg-[var(--border-subtle)]" />
            <div className="text-center">
              <div className="text-xl font-extrabold font-mono text-[var(--color-sand-200)]">
                {profile.stats?.hearlistCount || 0}
              </div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                Hearlist
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabbed Layout */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 py-10 space-y-10">
        {/* Profile Tabs */}
        <div className="flex items-center gap-6 border-b border-[var(--border-subtle)] pb-4 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'albums', label: `Albums (${albumReviews.length})` },
            { id: 'songs', label: `Songs (${trackReviews.length})` },
            { id: 'hearlist', label: `Hearlist (${hearlist.length})` },
            { id: 'favourites', label: `Top 4 Favourites (${favourites.length}/4)` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs uppercase font-semibold tracking-[0.14em] pb-4 -mb-4 border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[var(--color-sand-100)] text-[var(--text-main)]'
                  : 'border-transparent text-[var(--text-faint)] hover:text-[var(--text-muted)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-12">
            {/* Top 4 Favourites Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                  Top Four Hall of Fame
                </h3>
              </div>

              {favourites.length === 0 ? (
                <div className="p-8 text-center rounded-2xl glass-panel text-xs text-[var(--text-faint)]">
                  No top favourites chosen yet. Star any album or song to pin it here.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                  {favourites.map((fav) => (
                    <div
                      key={fav.spotifyId}
                      onClick={() => onSelectItem(fav)}
                      className="portfolio-card p-3 group cursor-pointer"
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
                        {fav.coverImage ? (
                          <img
                            src={fav.coverImage}
                            alt={fav.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl text-[var(--text-faint)]">
                            {fav.targetType === 'track' ? <Music2 className="w-8 h-8 opacity-40" /> : <Disc className="w-8 h-8 opacity-40" />}
                          </div>
                        )}
                        <span className="absolute top-2 right-2 text-[10px] font-mono text-[var(--color-gold)] bg-black/70 px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/10">
                          ★ Top
                        </span>
                      </div>
                      <div className="pt-2.5 space-y-0.5">
                        <h4 className="text-xs font-semibold text-[var(--text-main)] truncate group-hover:text-[var(--color-sand-50)] transition-colors">
                          {fav.title}
                        </h4>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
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
              <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
                Recent Ledger Logs
              </h3>

              {isReviewsLoading ? (
                <div className="py-12 text-center text-xs text-[var(--text-faint)]">
                  Fetching review records...
                </div>
              ) : allReviews.length === 0 ? (
                <div className="p-8 text-center rounded-2xl glass-panel text-xs text-[var(--text-faint)]">
                  No records or tracks reviewed yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {allReviews.slice(0, 6).map((rev) => (
                    <div
                      key={rev._id}
                      onClick={() => onSelectItem(rev)}
                      className="portfolio-card p-4 cursor-pointer space-y-3"
                    >
                      <div className="flex gap-3.5">
                        {rev.coverImage ? (
                          <img
                            src={rev.coverImage}
                            alt="Cover"
                            className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[var(--color-plum-950)] border border-[var(--border-subtle)]"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-[var(--color-plum-950)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 text-[var(--text-faint)]">
                            {rev.targetType === 'track' ? <Music2 className="w-5 h-5" /> : <Disc className="w-5 h-5" />}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-bold text-[var(--text-main)] truncate">
                              {rev.targetType === 'track' ? rev.trackName : rev.albumName}
                            </h4>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[var(--color-gold)] bg-[var(--color-plum-950)] px-2 py-0.5 rounded-full border border-[var(--border-subtle)] shrink-0">
                              <Star className="w-3 h-3 fill-current" />
                              {rev.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {rev.artistNames?.join(', ')}
                          </p>
                          <span className="inline-block text-[10px] uppercase font-mono text-[var(--text-faint)]">
                            {rev.targetType}
                          </span>
                        </div>
                      </div>

                      {rev.body && (
                        <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed font-light italic">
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
            <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
              All Rated Albums ({albumReviews.length})
            </h3>
            {albumReviews.length === 0 ? (
              <div className="p-8 text-center rounded-2xl glass-panel text-xs text-[var(--text-faint)]">
                No albums rated yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-5">
                {albumReviews.map((rev) => (
                  <div
                    key={rev._id}
                    onClick={() => onSelectItem(rev)}
                    className="portfolio-card p-3 group cursor-pointer"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
                      <img
                        src={rev.coverImage}
                        alt={rev.albumName}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[var(--color-gold)] bg-black/80 px-2 py-0.5 rounded-full border border-white/10">
                        <Star className="w-3 h-3 fill-current" />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <div className="pt-2.5 space-y-0.5">
                      <h4 className="text-xs font-semibold text-[var(--text-main)] truncate group-hover:text-[var(--color-sand-50)] transition-colors">
                        {rev.albumName}
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {rev.artistNames?.join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Rated Songs */}
        {activeTab === 'songs' && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
              All Rated Songs ({trackReviews.length})
            </h3>
            {trackReviews.length === 0 ? (
              <div className="p-8 text-center rounded-2xl glass-panel text-xs text-[var(--text-faint)]">
                No songs rated yet.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] glass-panel rounded-2xl overflow-hidden">
                {trackReviews.map((rev) => (
                  <div
                    key={rev._id}
                    onClick={() => onSelectItem(rev)}
                    className="flex items-center justify-between p-4 hover:bg-[var(--color-plum-800)]/60 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 truncate">
                      {rev.coverImage ? (
                        <img
                          src={rev.coverImage}
                          alt={rev.trackName}
                          className="w-11 h-11 rounded-lg object-cover bg-[var(--color-plum-950)] shrink-0 border border-[var(--border-subtle)]"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-[var(--color-plum-950)] flex items-center justify-center text-xs shrink-0 text-[var(--text-faint)]">
                          <Music2 className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--color-sand-50)] truncate transition-colors">
                          {rev.trackName}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {rev.artistNames?.join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[var(--color-gold)]">
                        <Star className="w-3 h-3 fill-current" />
                        {rev.rating.toFixed(1)}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-faint)]">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Hearlist */}
        {activeTab === 'hearlist' && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
              Queued on Hearlist ({hearlist.length})
            </h3>

            {hearlist.length === 0 ? (
              <div className="p-8 text-center rounded-2xl glass-panel text-xs text-[var(--text-faint)]">
                Your Hearlist is empty. Click the bookmark icon on any record to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-5">
                {hearlist.map((item) => (
                  <div
                    key={item.spotifyId}
                    onClick={() => onSelectItem(item)}
                    className="portfolio-card p-3 group cursor-pointer"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl text-[var(--text-faint)]">
                          {item.targetType === 'track' ? <Music2 className="w-8 h-8 opacity-40" /> : <Disc className="w-8 h-8 opacity-40" />}
                        </div>
                      )}
                      <span className="absolute top-2 left-2 text-[9px] uppercase font-bold tracking-wider bg-black/80 px-2 py-0.5 rounded-full text-[var(--text-muted)] border border-white/10">
                        {item.targetType}
                      </span>
                    </div>
                    <div className="pt-2.5 space-y-0.5">
                      <h4 className="text-xs font-semibold text-[var(--text-main)] truncate group-hover:text-[var(--color-sand-50)] transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {item.artistNames?.join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Favourites */}
        {activeTab === 'favourites' && (
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-semibold tracking-[0.14em] text-[var(--text-faint)]">
              Hall of Fame Favourites ({favourites.length}/4)
            </h3>
            {favourites.length === 0 ? (
              <div className="p-8 text-center rounded-2xl glass-panel text-xs text-[var(--text-faint)]">
                No favourites selected yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {favourites.map((fav) => (
                  <div
                    key={fav.spotifyId}
                    onClick={() => onSelectItem(fav)}
                    className="portfolio-card p-3 group cursor-pointer"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--color-plum-950)] border border-[var(--border-subtle)] shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
                      {fav.coverImage ? (
                        <img
                          src={fav.coverImage}
                          alt={fav.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl text-[var(--text-faint)]">
                          {fav.targetType === 'track' ? <Music2 className="w-8 h-8 opacity-40" /> : <Disc className="w-8 h-8 opacity-40" />}
                        </div>
                      )}
                    </div>
                    <div className="pt-2.5 space-y-0.5">
                      <h4 className="text-xs font-semibold text-[var(--text-main)] truncate group-hover:text-[var(--color-sand-50)] transition-colors">
                        {fav.title}
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {fav.artistNames?.join(', ')}
                      </p>
                    </div>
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
