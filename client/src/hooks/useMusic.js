import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

/**
 * Search Spotify catalog (tracks, albums, artists)
 */
export function useSpotifySearch(query, type = 'album,track') {
  return useQuery({
    queryKey: ['spotify', 'search', query, type],
    queryFn: async () => {
      const { data } = await api.get('/spotify/search', {
        params: { q: query, type, limit: 10 },
      });
      return data;
    },
    enabled: Boolean(query && query.trim().length > 1),
    placeholderData: (prev) => prev,
  });
}

/**
 * Fetch Album details by Spotify ID
 */
export function useAlbum(spotifyId) {
  return useQuery({
    queryKey: ['spotify', 'album', spotifyId],
    queryFn: async () => {
      const { data } = await api.get(`/spotify/album/${spotifyId}`);
      return data?.data || data;
    },
    enabled: Boolean(spotifyId),
    staleTime: 1000 * 60 * 10,
  });
}

/**
 * Fetch Track details by Spotify ID
 */
export function useTrack(spotifyId) {
  return useQuery({
    queryKey: ['spotify', 'track', spotifyId],
    queryFn: async () => {
      const { data } = await api.get(`/spotify/track/${spotifyId}`);
      return data?.data || data;
    },
    enabled: Boolean(spotifyId),
    staleTime: 1000 * 60 * 10,
  });
}

/**
 * Fetch Reviews for a specific item or user
 */
export function useReviews(filters = {}) {
  return useQuery({
    queryKey: ['reviews', filters],
    queryFn: async () => {
      const { data } = await api.get('/reviews', { params: filters });
      return data;
    },
    enabled: Boolean(filters.spotifyId || filters.author || Object.keys(filters).length === 0),
  });
}

/**
 * Fetch Aggregate Review stats for a track or album
 */
export function useReviewStats(spotifyId) {
  return useQuery({
    queryKey: ['reviews', 'stats', spotifyId],
    queryFn: async () => {
      const { data } = await api.get(`/reviews/stats/${spotifyId}`);
      return data?.data || data;
    },
    enabled: Boolean(spotifyId),
  });
}

/**
 * Mutation to Submit a Review (tracks or albums)
 */
export function useSubmitReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reviewPayload) => {
      const { data } = await api.post('/reviews', reviewPayload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      if (variables.spotifyId) {
        queryClient.invalidateQueries({ queryKey: ['reviews', 'stats', variables.spotifyId] });
      }
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

/**
 * Mutation to Toggle Like on a Review
 */
export function useToggleLikeReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reviewId) => {
      const { data } = await api.post(`/reviews/${reviewId}/like`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
  });
}

/**
 * Fetch user profile (with Letterboxd stats, hearlist, favourites)
 */
export function useUserProfile(username) {
  return useQuery({
    queryKey: ['profile', username],
    queryFn: async () => {
      const { data } = await api.get(`/users/profile/${username}`);
      return data?.data || data;
    },
    enabled: Boolean(username),
  });
}

/**
 * Toggle item in user's Hearlist
 */
export function useToggleHearlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item) => {
      const { data } = await api.post('/users/hearlist', item);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

/**
 * Toggle item in user's Top 4 Favourites
 */
export function useToggleFavourite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item) => {
      const { data } = await api.post('/users/favourites', item);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
