
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-sky-100 sticky top-0 z-50">
      <div className="flex items-center space-x-2">
        <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-200">
          <i className="fa-solid fa-cloud-bolt text-white text-xl"></i>
        </div>
        <div>
          <h1 className="text-xl font-bold text-sky-900 tracking-tight">Skywrite AI</h1>
          <p className="text-[10px] text-sky-400 font-semibold uppercase tracking-widest">Grammar & Style Engine</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-6 text-sm font-medium text-slate-600">
        <button className="hover:text-sky-600 transition-colors">Documentation</button>
        <button className="px-4 py-2 bg-sky-50 text-sky-600 rounded-full hover:bg-sky-100 transition-colors">
          Upgrade Pro
        </button>
      </div>
    </header>
  );
};

export default Header;
