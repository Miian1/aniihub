import React, { useState, useEffect, useCallback } from 'react';
import { Page, AnimeListItem, AnimeDetails, EpisodeInfo, EpisodeData } from './types';
import { GENRES, POPULAR_QUERIES, POPULAR_PAGE_SIZE } from './constants';
import { animeService } from './services/animeService';
import Header from './components/Header';
import AnimeCard from './components/AnimeCard';
import Loader from './components/Loader';
import VideoPlayer from './components/VideoPlayer';
import Footer from './components/Footer';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>(Page.Home);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Home Page State
  const [popularAnime, setPopularAnime] = useState<AnimeListItem[]>([]);
  const [popularPage, setPopularPage] = useState(1);
  const [hasMorePopular, setHasMorePopular] = useState(true);

  // Search Page State
  const [searchResults, setSearchResults] = useState<AnimeListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Info & Player Page State
  const [selectedAnime, setSelectedAnime] = useState<AnimeDetails | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<EpisodeInfo | null>(null);
  const [episodeData, setEpisodeData] = useState<EpisodeData | null>(null);

  const fetchPopular = useCallback(async (pageToFetch: number) => {
    setLoading(true);
    setError(null);
    try {
      const promises = POPULAR_QUERIES.map(q => animeService.searchAnime(q, 1));
      const results = await Promise.all(promises);
      const allAnime = results.flatMap(res => res.results.slice(0, 5));
      const uniqueAnime = Array.from(new Map(allAnime.map(item => [item.id, item])).values());
      
      const startIndex = (pageToFetch - 1) * POPULAR_PAGE_SIZE;
      const endIndex = startIndex + POPULAR_PAGE_SIZE;
      const pageData = uniqueAnime.slice(startIndex, endIndex);

      setPopularAnime(prev => pageToFetch === 1 ? pageData : [...prev, ...pageData]);
      setHasMorePopular(endIndex < uniqueAnime.length);
    } catch (err) {
      setError('Failed to load popular anime.');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchPopular(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setPage(Page.Search);
    setLoading(true);
    setError(null);
    try {
      const data = await animeService.searchAnime(query);
      setSearchResults(data.results);
    } catch (err) {
      setError('Search failed. Please try again.');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };
  
  const handleGenreFilter = (genre: string) => {
      handleSearch(genre);
  }

  const handleSelectAnime = async (animeId: string) => {
    setPage(Page.Info);
    setLoading(true);
    setError(null);
    setSelectedAnime(null);
    try {
      const data = await animeService.fetchAnimeDetails(animeId);
      setSelectedAnime(data);
    } catch (err) {
      setError('Could not load anime details.');
      setPage(Page.Home);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEpisode = async (episode: EpisodeInfo) => {
    setPage(Page.Player);
    setSelectedEpisode(episode);
    setEpisodeData(null); // Clear previous episode data
    setLoading(true);
    setError(null);
    try {
        const data = await animeService.fetchEpisodeSources(episode.id);
        setEpisodeData(data);
    } catch (err) {
        setError('Could not load this episode. Please try another one.');
    } finally {
        setLoading(false);
    }
  };
  
  const goHome = () => {
      setPage(Page.Home);
      setSearchQuery('');
      setSearchResults([]);
      setSelectedAnime(null);
      setSelectedEpisode(null);
  }

  const renderContent = () => {
    if (error) {
        return <div className="text-center py-10 text-red-400">{error}</div>;
    }

    switch (page) {
      case Page.Home:
        return <HomePage animes={popularAnime} onSelectAnime={handleSelectAnime} onGenreSelect={handleGenreFilter} />;
      case Page.Search:
        return <SearchResultsPage animes={searchResults} query={searchQuery} onSelectAnime={handleSelectAnime} loading={loading} />;
      case Page.Info:
        return <InfoPage anime={selectedAnime} onSelectEpisode={handleSelectEpisode} onBack={goHome} loading={loading} />;
      case Page.Player:
        return <PlayerPage anime={selectedAnime} episode={selectedEpisode} episodeData={episodeData} onSelectEpisode={handleSelectEpisode} loading={loading} />;
      default:
        return <HomePage animes={popularAnime} onSelectAnime={handleSelectAnime} onGenreSelect={handleGenreFilter} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header onSearch={handleSearch} onHomeClick={goHome} />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-grow">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

const AnimeGrid: React.FC<{animes: AnimeListItem[], onSelectAnime: (id: string) => void}> = ({ animes, onSelectAnime }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {animes.map(anime => <AnimeCard key={anime.id} anime={anime} onClick={onSelectAnime} />)}
    </div>
);

const HomePage: React.FC<{animes: AnimeListItem[], onSelectAnime: (id: string) => void, onGenreSelect: (genre: string) => void}> = ({ animes, onSelectAnime, onGenreSelect }) => (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4 text-white">Filter by Genre</h2>
        <div className="flex flex-wrap gap-2">
            {GENRES.map(genre => (
                <button key={genre} onClick={() => onGenreSelect(genre)} className="bg-slate-800 text-slate-300 hover:bg-purple-600 hover:text-white px-3 py-1 rounded-full text-sm transition-colors">
                    {genre}
                </button>
            ))}
        </div>
      </div>
      <h2 className="text-2xl font-bold mb-4 text-white">Popular Anime</h2>
      {animes.length > 0 ? <AnimeGrid animes={animes} onSelectAnime={onSelectAnime} /> : <Loader />}
    </>
);

const SearchResultsPage: React.FC<{animes: AnimeListItem[], query: string, onSelectAnime: (id: string) => void, loading: boolean}> = ({ animes, query, onSelectAnime, loading }) => (
    <>
        <h2 className="text-2xl font-bold mb-4 text-white">Search Results for "{query}"</h2>
        {loading ? <Loader /> : animes.length > 0 ? <AnimeGrid animes={animes} onSelectAnime={onSelectAnime} /> : <p>No results found.</p>}
    </>
);

const InfoPage: React.FC<{anime: AnimeDetails | null, onSelectEpisode: (ep: EpisodeInfo) => void, onBack: () => void, loading: boolean}> = ({ anime, onSelectEpisode, onBack, loading }) => {
    if (loading || !anime) return <Loader message="Loading anime details..."/>;

    return (
        <div>
            <button onClick={onBack} className="text-purple-400 hover:text-purple-300 mb-6">← Back to Home</button>
            <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-1/4 bg-slate-800 rounded-lg shadow-lg flex-shrink-0">
                  <img 
                    src={anime.image}
                    alt={anime.title} 
                    className="w-full h-auto object-cover rounded-lg"
                    referrerPolicy="no-referrer"
                    onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }}
                  />
                </div>
                <div className="md:w-3/4">
                    <h1 className="text-4xl font-extrabold text-white">{anime.title}</h1>
                    <div className="flex flex-wrap gap-2 my-4">
                        <span className="bg-slate-700 text-sm px-3 py-1 rounded-full">{anime.status}</span>
                        <span className="bg-slate-700 text-sm px-3 py-1 rounded-full">{anime.releaseDate}</span>
                        <span className="bg-slate-700 text-sm px-3 py-1 rounded-full">{anime.episodes.length} Episodes</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {anime.genres.map(g => <span key={g} className="bg-purple-900/50 text-purple-300 text-xs px-2 py-1 rounded">{g}</span>)}
                    </div>
                    <p className="text-slate-300">{anime.description}</p>
                </div>
            </div>
            <h3 className="text-2xl font-bold mt-8 mb-4 text-white">Episodes</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {anime.episodes.map(ep => (
                    <button key={ep.id} onClick={() => onSelectEpisode(ep)} className="bg-slate-800 text-center rounded-md p-3 hover:bg-purple-600 transition-colors">
                        Ep {ep.number}
                    </button>
                ))}
            </div>
        </div>
    );
};

const PlayerPage: React.FC<{anime: AnimeDetails | null, episode: EpisodeInfo | null, episodeData: EpisodeData | null, onSelectEpisode: (ep: EpisodeInfo) => void, loading: boolean}> = ({ anime, episode, episodeData, onSelectEpisode, loading }) => {
    if (!anime || !episode) return <Loader message="Loading player..."/>;
    
    return (
        <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-3/4">
                <h2 className="text-2xl font-bold mb-2 text-white">{anime.title}</h2>
                <h3 className="text-lg text-slate-300 mb-4">Episode {episode.number}: {episode.title}</h3>
                {loading && !episodeData 
                    ? <div className="aspect-video bg-black rounded-lg flex items-center justify-center"><Loader message="Loading episode..."/></div> 
                    : <VideoPlayer episodeData={episodeData} poster={anime.image} />
                }
            </div>
            <div className="lg:w-1/4">
                <h3 className="text-xl font-bold mb-4 text-white">Episodes</h3>
                <div className="episode-list bg-slate-800/50 rounded-lg max-h-[70vh] overflow-y-auto">
                    {anime.episodes.map(ep => (
                        <button 
                            key={ep.id}
                            onClick={() => onSelectEpisode(ep)}
                            className={`w-full text-left p-3 text-sm transition-colors flex justify-between items-center ${ep.id === episode.id ? 'bg-purple-600 text-white' : 'hover:bg-slate-700'}`}
                        >
                            <span>Episode {ep.number}</span>
                            {ep.title && <span className="text-xs text-slate-400 truncate max-w-[50%] hidden sm:block">{ep.title}</span>}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};


export default App;