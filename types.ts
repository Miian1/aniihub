
export interface AnimeListItem {
  id: string;
  title: string;
  image: string;
  status?: string;
  releaseDate?: string;
}

export interface EpisodeInfo {
  id: string;
  number: number;
  title?: string;
  isFiller?: boolean;
}

export interface AnimeDetails extends AnimeListItem {
  description: string;
  genres: string[];
  episodes: EpisodeInfo[];
}

export interface Source {
  url: string;
  quality: string;
  isM3U8?: boolean;
}

export interface Subtitle {
  url: string;
  lang: string;
  label?: string;
}

export interface EpisodeData {
  sources: Source[];
  subtitles?: Subtitle[];
  download?: string;
}

export enum Page {
  Home = 'home',
  Search = 'search',
  Info = 'info',
  Player = 'player',
}
