
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { ConfigurationPanel } from './components/ConfigurationPanel';
import { ResultGallery } from './components/ResultGallery';
import { FacebookPostPanel } from './components/FacebookPostPanel';
import { GenerationConfig, GeneratedImage, Language } from './types';
import { generateLookbookImages } from './services/geminiService';
import { translations } from './translations';

type AppTab = 'lookbook' | 'facebook';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('lookbook');
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GeneratedImage[]>([]);
  const [lang, setLang] = useState<Language>('vi');
  
  const [config, setConfig] = useState<GenerationConfig>({
    gender: 'female',
    styles: ['cyclorama'],
    modelType: 'asian',
    backgroundType: 'studio',
    aspectRatio: '3:4',
    quantity: 4, // TỐI ƯU: Mặc định 4 ảnh để trải nghiệm tốt hơn trong chế độ mock
    pose: 'static',
    lighting: 'studio-neutral',
    angle: 'eye-level',
    fabricDetail: 'high-detail',
    engine: 'gemini-2.5-flash-image', // TỐI ƯU: Mặc định Flash để ổn định và rẻ hơn
    shotScale: 'standard',
    language: 'vi'
  });

  const t = translations[lang];

  useEffect(() => {
    setConfig(prev => ({ ...prev, language: lang }));
  }, [lang]);

  // TỐI ƯU: Bỏ check API key để vào thẳng app
  useEffect(() => {
    // App now runs in mock mode if no API key is present
  }, []);

  const handleOpenKeySelector = async () => {
    // @ts-ignore
    if (window.aistudio) {
      try {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
      } catch (e) {
        console.error("Failed to open key selector", e);
      }
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;
    setIsGenerating(true);

    try {
      const generated = await generateLookbookImages(sourceImage, config);
      setResults(prev => [...generated, ...prev]);
    } catch (error: any) {
      console.error("Lumière Studio Error:", error);
      const errorStr = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
      
      if (errorStr.includes("429") || errorStr.includes("RESOURCE_EXHAUSTED")) {
        alert(t.errors.quota);
      } else if (errorStr.includes("403") || errorStr.includes("PERMISSION_DENIED")) {
        alert(t.errors.auth);
        setHasApiKey(false);
        handleOpenKeySelector();
      } else if (errorStr.includes("SAFETY")) {
        alert(t.errors.safety);
      } else {
        alert(`${t.errors.generic}${errorStr}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasApiKey) {
    return (
      <div className="min-h-screen flex items-center justify-center luxury-gradient text-white p-6">
        <div className="max-w-md w-full text-center space-y-10">
          <div className="space-y-4">
             <div className="w-16 h-16 bg-white text-black flex items-center justify-center font-black text-4xl mx-auto rounded-xl italic shadow-2xl">L</div>
             <h1 className="text-4xl font-light tracking-[0.4em]">{t.auth.title}</h1>
             <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-500">{t.auth.subtitle}</p>
          </div>
          
          <div className="bg-white/5 p-8 rounded-2xl border border-white/10 space-y-6">
            <p className="text-gray-400 text-sm leading-relaxed tracking-wide font-medium">
              {t.auth.ready} <br/>
              {t.auth.connect}
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleOpenKeySelector}
                className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-xl hover:bg-gray-100 transition-all shadow-2xl active:scale-95"
              >
                {t.auth.init}
              </button>
              <button 
                onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
                className="text-[10px] text-gray-500 hover:text-white transition-colors uppercase tracking-widest"
              >
                {lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
              </button>
            </div>
          </div>

          <div className="pt-10 border-t border-white/5">
             <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-[9px] text-gray-600 hover:text-white transition-colors uppercase tracking-[0.3em] font-bold">
               {t.auth.requirements}
             </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-black selection:text-white">
      <Header
        lang={lang}
        setLang={setLang}
        onReset={() => { setSourceImage(null); setResults([]); }}
        onChangeKey={handleOpenKeySelector}
      />

      {/* Tab Navigation */}
      <div className="border-b border-gray-100 bg-white sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 lg:px-20 flex gap-0">
          <button
            onClick={() => setActiveTab('lookbook')}
            className={`text-[10px] font-black uppercase tracking-[0.2em] px-6 py-4 border-b-2 transition-colors ${
              activeTab === 'lookbook'
                ? 'border-black text-black'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            Lookbook Studio
          </button>
          <button
            onClick={() => setActiveTab('facebook')}
            className={`text-[10px] font-black uppercase tracking-[0.2em] px-6 py-4 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'facebook'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Facebook Auto-Post B2B
          </button>
        </div>
      </div>

      {activeTab === 'lookbook' && (
        <main className="flex-1 max-w-[1800px] mx-auto w-full px-6 py-10 lg:px-20 grid grid-cols-1 lg:grid-cols-12 gap-16">
          <aside className="lg:col-span-4 xl:col-span-3 space-y-12">
            <div className="space-y-8">
              <header className="flex items-center gap-4">
                <span className="w-8 h-[2px] bg-black"></span>
                <h2 className="text-[12px] font-black uppercase tracking-[0.3em]">{t.upload.title}</h2>
              </header>
              <UploadZone lang={lang} onImageSelect={setSourceImage} currentImage={sourceImage} />
            </div>

            <div className="space-y-8">
              <header className="flex items-center gap-4">
                <span className="w-8 h-[2px] bg-black"></span>
                <h2 className="text-[12px] font-black uppercase tracking-[0.3em]">Precision Config</h2>
              </header>
              <ConfigurationPanel
                lang={lang}
                config={config}
                setConfig={setConfig}
                isGenerating={isGenerating}
                onGenerate={handleGenerate}
                disabled={!sourceImage}
              />
            </div>
          </aside>

          <section className="lg:col-span-8 xl:col-span-9 border-l border-gray-100 pl-0 lg:pl-16">
            <div className="flex items-center justify-between mb-12">
              <header className="flex items-center gap-4">
                <span className="w-8 h-[2px] bg-black"></span>
                <h2 className="text-[12px] font-black uppercase tracking-[0.3em]">{t.gallery.title}</h2>
              </header>
              <div className="flex gap-4">
                <span className="text-[10px] font-bold text-black bg-gray-100 px-3 py-1 rounded-full uppercase tracking-tighter">{t.gallery.engine}: {config.engine.includes('pro') ? 'V4.1 ULTRA' : 'V4.1 FLASH (Eco)'}</span>
                <span className="text-[10px] font-bold text-black bg-gray-100 px-3 py-1 rounded-full uppercase tracking-tighter">{t.gallery.status}: {isGenerating ? 'RENDER' : 'READY'}</span>
              </div>
            </div>
            <ResultGallery lang={lang} results={results} isGenerating={isGenerating} />
          </section>
        </main>
      )}

      {activeTab === 'facebook' && (
        <main className="flex-1 max-w-[1800px] mx-auto w-full px-6 py-10 lg:px-20">
          <FacebookPostPanel />
        </main>
      )}

      <footer className="p-10 text-center border-t border-gray-50">
        <p className="text-[10px] font-black text-gray-200 uppercase tracking-[0.6em]">
          LUMIÈRE // OPTIC-PRIME v4.1 CREDIT OPTIMIZED // ASIAN PRECISION EDITION
        </p>
      </footer>
    </div>
  );
};

export default App;
