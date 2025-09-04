
import { API_BASE } from '../constants';
import { AnimeListItem, AnimeDetails, EpisodeData } from '../types';

interface ApiResponse<T> {
  results: T;
  currentPage?: number;
  hasNextPage?: boolean;
}

export const animeService = {
  searchAnime: async (query: string, page: number = 1): Promise<ApiResponse<AnimeListItem[]>> => {
    const response = await fetch(`${API_BASE}/anime/animepahe/${encodeURIComponent(query)}?page=${page}`);
    if (!response.ok) throw new Error('Failed to search anime');
    return await response.json();
  },

  fetchAnimeDetails: async (animeId: string): Promise<AnimeDetails> => {
    const response = await fetch(`${API_BASE}/anime/animepahe/info/${animeId}`);
    if (!response.ok) throw new Error('Failed to fetch anime details');
    return await response.json();
  },

  fetchEpisodeSources: async (episodeId: string): Promise<EpisodeData> => {
    const response = await fetch(`${API_BASE}/anime/animepahe/watch?episodeId=${episodeId}`);
    if (!response.ok) throw new Error('Failed to fetch episode sources');
    const data = await response.json();
    // The API sometimes returns subtitles under 'tracks'
    if (data.tracks && !data.subtitles) {
      data.subtitles = data.tracks;
    }
    return data;
  },
};
