import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 mt-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-slate-400">
        <p className="mb-2">
          Developed with <span className="text-red-400">&hearts;</span> by{' '}
          <span className="font-bold text-white">MIAN</span>
        </p>
        <p>
          This site does not store any files on its server. All contents are provided by non-affiliated third parties.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
