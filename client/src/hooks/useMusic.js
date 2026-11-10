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
 * Mutation to Submit a Review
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
