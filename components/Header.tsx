
import React, { useState } from 'react';

interface HeaderProps {
  onSearch: (query: string) => void;
  onHomeClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch, onHomeClick }) => {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <header className="bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <button onClick={onHomeClick} className="text-2xl font-extrabold text-white">
              <span className="text-purple-400">Anime</span>Hub
            </button>
            <span className="hidden sm:inline-block bg-purple-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              Beta MK
            </span>
          </div>
          <div className="flex items-center">
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search anime..."
                className="bg-slate-800 border border-slate-700 text-slate-200 placeholder-slate-400 rounded-md py-2 pl-4 pr-24 w-48 sm:w-64 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={handleSearch}
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-md px-4 py-1 text-sm transition-colors"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
