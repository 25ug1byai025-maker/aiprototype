
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import CorrectionItem from './components/CorrectionItem';
import { analyzeText } from './services/geminiService';
import { AnalysisResult, ToneType, HistoryItem, Correction } from './types';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [tone, setTone] = useState<ToneType>('professional');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('skywrite_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history");
      }
    }
  }, []);

  const saveToHistory = useCallback((res: AnalysisResult, original: string, selectedTone: ToneType) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      originalText: original,
      improvedText: res.improvedText,
      timestamp: Date.now(),
      tone: selectedTone
    };
    const updated = [newItem, ...history].slice(0, 10); // Keep last 10
    setHistory(updated);
    localStorage.setItem('skywrite_history', JSON.stringify(updated));
  }, [history]);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeText(inputText, tone);
      setResult(analysis);
      saveToHistory(analysis, inputText, tone);
    } catch (err: any) {
      setError(err.message || 'Something went wrong during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyAll = () => {
    if (result) {
      setInputText(result.improvedText);
    }
  };

  const handleClear = () => {
    setInputText('');
    setResult(null);
    setError(null);
  };

  const handleHistoryItemClick = (item: HistoryItem) => {
    setInputText(item.originalText);
    setTone(item.tone);
    // Optionally trigger analysis again or just show saved result
  };

  const copyToClipboard = () => {
    const textToCopy = result ? result.improvedText : inputText;
    navigator.clipboard.writeText(textToCopy);
  };

  return (
    <div className="flex flex-col h-screen">
      <Header />
      
      <main className="flex-1 overflow-hidden flex flex-col md:flex-row p-4 md:p-6 gap-6">
        
        {/* Left Side: Editor Section */}
        <div className="flex-1 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-bold text-slate-700">Writing Tone:</label>
              <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                {(['professional', 'casual', 'academic', 'creative'] as ToneType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      tone === t 
                      ? 'bg-sky-500 text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleClear}
                className="text-slate-400 hover:text-red-500 transition-colors p-2"
                title="Clear text"
              >
                <i className="fa-solid fa-trash-can"></i>
              </button>
              <button 
                onClick={copyToClipboard}
                className="text-slate-400 hover:text-sky-500 transition-colors p-2"
                title="Copy to clipboard"
              >
                <i className="fa-solid fa-copy"></i>
              </button>
            </div>
          </div>

          <div className="flex-1 relative glass-panel rounded-2xl shadow-xl overflow-hidden group">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your text here to begin cloud-writing..."
              className="w-full h-full p-6 text-slate-700 bg-transparent focus:outline-none resize-none text-lg leading-relaxed custom-scrollbar placeholder:text-slate-300"
            />
            
            {isAnalyzing && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex flex-col items-center justify-center space-y-4 z-10">
                <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin"></div>
                <p className="text-sky-600 font-semibold animate-pulse">Sky-scanning your prose...</p>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !inputText.trim()}
              className={`px-8 py-3 rounded-full font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center space-x-2 ${
                isAnalyzing || !inputText.trim()
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-sky-500 to-blue-600 hover:shadow-sky-200 hover:-translate-y-0.5'
              }`}
            >
              <i className="fa-solid fa-wand-magic-sparkles"></i>
              <span>{isAnalyzing ? 'Analyzing...' : 'Enhance Text'}</span>
            </button>
          </div>
        </div>

        {/* Right Side: Results & Suggestions */}
        <div className="w-full md:w-96 flex flex-col space-y-4">
          <div className="h-full flex flex-col glass-panel rounded-2xl shadow-xl border border-sky-100/50">
            <div className="p-4 border-b border-sky-50 flex items-center justify-between bg-white/50">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-2">
                <i className="fa-solid fa-list-check text-sky-500"></i>
                <span>Suggestions {result ? `(${result.corrections.length})` : ''}</span>
              </h2>
              {result && result.corrections.length > 0 && (
                <button 
                  onClick={handleApplyAll}
                  className="text-xs font-bold text-sky-600 hover:text-sky-700 bg-sky-50 px-3 py-1 rounded-full transition-colors"
                >
                  Apply All
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {!result && !error && !isAnalyzing && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-6">
                  <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center">
                    <i className="fa-solid fa-feather-pointed text-3xl text-sky-200"></i>
                  </div>
                  <div>
                    <h3 className="text-slate-600 font-semibold mb-1">Your Editor is Clear</h3>
                    <p className="text-xs text-slate-400">Add some text and hit "Enhance" to see intelligent corrections and style tips.</p>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                  <div className="flex items-center space-x-2 text-red-600 mb-2">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                    <span className="font-bold text-sm">Analysis Error</span>
                  </div>
                  <p className="text-xs text-red-500">{error}</p>
                </div>
              )}

              {result && (
                <>
                  {result.corrections.length === 0 ? (
                    <div className="p-8 text-center bg-emerald-50 border border-emerald-100 rounded-xl">
                      <i className="fa-solid fa-circle-check text-3xl text-emerald-400 mb-3"></i>
                      <p className="text-sm font-bold text-emerald-700">Perfectly Polished!</p>
                      <p className="text-xs text-emerald-600/70 mt-1">We couldn't find any grammar or spelling errors in this snippet.</p>
                    </div>
                  ) : (
                    result.corrections.map((c, idx) => (
                      <CorrectionItem 
                        key={idx} 
                        correction={c} 
                        onApply={(correction) => {
                            // Simple apply: Replace first occurrence
                            setInputText(prev => prev.replace(correction.original, correction.replacement));
                        }}
                      />
                    ))
                  )}
                  
                  {result.overallFeedback && (
                    <div className="p-4 bg-sky-50 rounded-xl mt-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-sky-600 uppercase">Pro Score</span>
                        <div className="flex items-center space-x-1">
                          <span className="text-lg font-bold text-sky-700">{result.readabilityScore}</span>
                          <span className="text-[10px] text-sky-400">/ 100</span>
                        </div>
                      </div>
                      <div className="w-full bg-sky-100 h-1.5 rounded-full mb-3 overflow-hidden">
                        <div 
                          className="h-full bg-sky-500 rounded-full transition-all duration-1000" 
                          style={{ width: `${result.readabilityScore}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-sky-800 font-medium leading-relaxed">
                        {result.overallFeedback}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* History Section */}
            <div className="p-4 border-t border-sky-50 bg-slate-50/50">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Recent History</span>
                <i className="fa-solid fa-clock-rotate-left"></i>
              </h3>
              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-[10px] text-slate-300 italic">No recent activity</p>
                ) : (
                  history.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleHistoryItemClick(item)}
                      className="w-full text-left p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all group"
                    >
                      <p className="text-[10px] font-semibold text-slate-600 truncate mb-0.5 group-hover:text-sky-600">
                        {item.originalText}
                      </p>
                      <div className="flex items-center justify-between">
                         <span className="text-[9px] text-slate-400 capitalize">{item.tone}</span>
                         <span className="text-[9px] text-slate-300">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Meta */}
      <footer className="px-6 py-2 bg-white border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
        <div className="flex items-center space-x-4">
          <span>&copy; 2024 Skywrite AI</span>
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>Cloud Processing Active</span>
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <i className="fa-brands fa-twitter hover:text-sky-400 cursor-pointer"></i>
          <i className="fa-brands fa-github hover:text-slate-800 cursor-pointer"></i>
          <i className="fa-solid fa-shield-halved hover:text-sky-600 cursor-pointer"></i>
        </div>
      </footer>
    </div>
  );
};

export default App;
