import React from 'react';
import { AnimeListItem } from '../types';

interface AnimeCardProps {
  anime: AnimeListItem;
  onClick: (id: string) => void;
}

const PlayIcon = () => (
  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"></path>
  </svg>
);

const AnimeCard: React.FC<AnimeCardProps> = ({ anime, onClick }) => {
  return (
    <div
      className="bg-slate-800 rounded-lg overflow-hidden group relative cursor-pointer transform hover:-translate-y-1 transition-transform duration-300 shadow-lg hover:shadow-purple-500/20"
      onClick={() => onClick(anime.id)}
    >
      <div className="aspect-[2/3] relative bg-slate-700">
        <img
          src={anime.image}
          alt={anime.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }}
        />
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/60 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <PlayIcon />
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-sm font-semibold text-white truncate group-hover:text-purple-400 transition-colors">
          {anime.title}
        </h3>
        <div className="flex justify-between items-center mt-1 text-xs text-slate-400">
          <span>{anime.status || 'Unknown'}</span>
          <span>{anime.releaseDate || ''}</span>
        </div>
      </div>
    </div>
  );
};

export default AnimeCard;