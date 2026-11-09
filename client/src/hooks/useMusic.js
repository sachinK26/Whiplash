import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

/**
 * useSpotifySearch — example TanStack Query hook
 * ─────────────────────────────────────────────────────
 * Fetches Spotify search results from the backend proxy.
 *
 * @param {string} query  - search term (e.g. "Radiohead")
 * @param {string} type   - comma-separated Spotify types (default "track,album")
 *
 * Usage:
 *   const { data, isLoading, isError } = useSpotifySearch('Radiohead');
 *   data.results.tracks  // normalised track array
 *   data.results.albums  // normalised album array
 */
export function useSpotifySearch(query, type = 'track,album') {
  return useQuery({
    // Key includes query + type so each unique search gets its own cache slot
    queryKey: ['spotify', 'search', query, type],
    queryFn: async () => {
      const { data } = await axios.get('/api/spotify/search', {
        params: { q: query, type, limit: 20 },
      });
      return data;
    },
    // Don't fire until the user has typed something
    enabled: Boolean(query && query.trim().length > 1),
    // Keep previous results visible while next page loads
    placeholderData: (prev) => prev,
  });
}

/**
 * useAlbum — fetch a single album's details + community stats
 * @param {string} spotifyId
 */
export function useAlbum(spotifyId) {
  return useQuery({
    queryKey: ['spotify', 'album', spotifyId],
    queryFn: async () => {
      const { data } = await axios.get(`/api/spotify/album/${spotifyId}`);
      return data;
    },
    enabled: Boolean(spotifyId),
    staleTime: 1000 * 60 * 5, // albums don't change — cache for 5 minutes
  });
}

/**
 * useTrack — fetch a single track's details + community stats
 * @param {string} spotifyId
 */
export function useTrack(spotifyId) {
  return useQuery({
    queryKey: ['spotify', 'track', spotifyId],
    queryFn: async () => {
      const { data } = await axios.get(`/api/spotify/track/${spotifyId}`);
      return data;
    },
    enabled: Boolean(spotifyId),
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * useReviews — paginated reviews list
 * @param {object} filters  - { spotifyId, targetType, sort, page, limit }
 */
export function useReviews(filters = {}) {
  return useQuery({
    queryKey: ['reviews', filters],
    queryFn: async () => {
      const { data } = await axios.get('/api/reviews', { params: filters });
      return data;
    },
  });
}

/**
 * useReviewStats — aggregate rating stats for a track/album
 * @param {string} spotifyId
 */
export function useReviewStats(spotifyId) {
  return useQuery({
    queryKey: ['reviews', 'stats', spotifyId],
    queryFn: async () => {
      const { data } = await axios.get(`/api/reviews/stats/${spotifyId}`);
      return data;
    },
    enabled: Boolean(spotifyId),
  });
}

