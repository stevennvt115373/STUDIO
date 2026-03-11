
import React from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface HeaderProps {
  lang: Language;
  setLang: (l: Language) => void;
  onReset: () => void;
  onChangeKey: () => void;
}

export const Header: React.FC<HeaderProps> = ({ lang, setLang, onReset, onChangeKey }) => {
  const t = translations[lang];
  return (
    <header className="h-16 luxury-gradient flex items-center justify-between px-6 md:px-10 text-white shadow-lg sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-bold text-lg rounded-sm italic">L</div>
        <h1 className="text-xl font-light tracking-widest">LUMIÈRE <span className="font-bold">STUDIO</span></h1>
      </div>
      <div className="flex items-center gap-4 md:gap-6">
        <span className="hidden lg:inline text-xs text-gray-400 font-medium uppercase tracking-widest">{t.header.premium}</span>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
            className="text-[10px] font-black w-8 h-8 flex items-center justify-center border border-white/10 rounded hover:bg-white/10 transition-colors"
          >
            {lang.toUpperCase()}
          </button>
          
          <button 
            onClick={onChangeKey}
            className="text-[10px] md:text-xs text-gray-400 hover:text-white transition-colors uppercase tracking-widest border border-white/10 px-3 py-1 rounded"
          >
            {t.header.changeKey}
          </button>
          <button 
            onClick={onReset}
            className="text-[10px] md:text-xs hover:text-gray-300 transition-colors uppercase tracking-widest border border-white/20 px-3 py-1 rounded font-medium"
          >
            {t.header.newProject}
          </button>
        </div>
      </div>
    </header>
  );
};
