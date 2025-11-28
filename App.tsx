import React, { useState, useEffect, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Download, Sparkles, AlertCircle } from 'lucide-react';
import { AESTHETIC_PRESETS, MAX_FILES } from './constants';
import { AestheticPreset, Resolution, UploadedFile, GenerationState } from './types';
import { ensureApiKey, generateFeed } from './services/geminiService';

// Utility to convert File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

const App: React.FC = () => {
  // State
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedAesthetic, setSelectedAesthetic] = useState<string>(AESTHETIC_PRESETS[0].id);
  const [resolution, setResolution] = useState<Resolution>('1K');
  const [generationState, setGenerationState] = useState<GenerationState>({
    isGenerating: false,
    generatedImage: null,
    error: null
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: UploadedFile[] = [];
      const incomingFiles: File[] = Array.from(e.target.files);

      if (files.length + incomingFiles.length > MAX_FILES) {
        alert(`You can only upload up to ${MAX_FILES} reference images.`);
        return;
      }

      for (const file of incomingFiles) {
        // Validate type
        if (!file.type.startsWith('image/')) continue;
        
        try {
          const base64 = await fileToBase64(file);
          const previewUrl = URL.createObjectURL(file);
          newFiles.push({
            id: Math.random().toString(36).substring(7),
            file,
            base64,
            previewUrl,
            mimeType: file.type
          });
        } catch (err) {
          console.error("Error processing file", err);
        }
      }

      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleGenerate = async () => {
    setGenerationState({ isGenerating: true, generatedImage: null, error: null });

    try {
      const hasKey = await ensureApiKey();
      if (!hasKey) {
        setGenerationState(prev => ({ ...prev, isGenerating: false, error: "API Key Selection Required" }));
        return;
      }

      if (files.length === 0) {
        setGenerationState(prev => ({ ...prev, isGenerating: false, error: "Please upload at least one reference image." }));
        return;
      }

      const currentAesthetic = AESTHETIC_PRESETS.find(a => a.id === selectedAesthetic);

      const base64Image = await generateFeed({
        referenceImages: files.map(f => ({ base64: f.base64, mimeType: f.mimeType })),
        resolution: resolution,
        aestheticModifier: currentAesthetic ? currentAesthetic.promptModifier : ''
      });

      setGenerationState({
        isGenerating: false,
        generatedImage: base64Image,
        error: null
      });

    } catch (error: any) {
        let errorMessage = "An unknown error occurred.";
        if (error instanceof Error) {
            errorMessage = error.message;
            if (errorMessage.includes("Requested entity was not found")) {
               // Per instructions: reset key selection logic if this specific error occurs
               // However, we can't programmatically 'reset' the browser's memory of the key easily 
               // without the user explicitly doing it, but we can prompt them.
               errorMessage = "API Key invalid or expired. Please refresh and select a key again.";
            }
        }
        
      setGenerationState({
        isGenerating: false,
        generatedImage: null,
        error: errorMessage
      });
    }
  };

  const handleDownload = () => {
    if (generationState.generatedImage) {
      const link = document.createElement('a');
      link.href = `data:image/png;base64,${generationState.generatedImage}`;
      link.download = `lumier-feed-${selectedAesthetic}-${resolution}.png`;
      link.click();
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row text-stone-900 overflow-hidden">
      
      {/* LEFT PANEL - CONTROLS */}
      <aside className="w-full lg:w-[480px] bg-white border-r border-stone-200 flex flex-col h-screen overflow-y-auto z-10 shadow-xl lg:shadow-none">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 mb-1">
             <div className="w-3 h-3 bg-black rounded-full"></div>
             <h1 className="text-2xl font-serif tracking-tight">LUMIER</h1>
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500 font-medium pl-6">Feed Architect v1.0</p>
        </div>

        <div className="flex-1 px-8 py-4 space-y-10">
          
          {/* SECTION 1: HEADER & INTRO */}
          <div>
            <h2 className="text-xl font-serif italic mb-2">The Atelier</h2>
            <p className="text-sm text-stone-500 leading-relaxed">
              Upload your product(s) to generate a cohesive, luxury 9-grid editorial campaign.
            </p>
          </div>

          {/* SECTION 2: UPLOAD */}
          <div>
            <div className="flex justify-between items-end mb-3">
              <span className="text-xs font-bold text-stone-400 tracking-wider">SOURCE ARTIFACTS</span>
              <span className="text-xs font-mono text-stone-400">{files.length} / {MAX_FILES}</span>
            </div>
            
            <div 
              className={`
                border-2 border-dashed rounded-lg p-6 transition-all duration-300
                ${files.length >= MAX_FILES ? 'border-stone-100 bg-stone-50 cursor-not-allowed' : 'border-stone-300 hover:border-stone-800 cursor-pointer bg-white hover:bg-stone-50'}
              `}
              onClick={() => files.length < MAX_FILES && fileInputRef.current?.click()}
            >
              {files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-stone-400">
                  <ImageIcon className="w-8 h-8 mb-4 stroke-[1]" />
                  <p className="font-serif text-lg text-stone-600 mb-1">Upload Products</p>
                  <p className="text-[10px] uppercase tracking-widest">Drop or click to append</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {files.map((file) => (
                    <div key={file.id} className="relative group aspect-square bg-stone-100 overflow-hidden rounded-md border border-stone-200">
                      <img src={file.previewUrl} alt="upload" className="w-full h-full object-cover" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                        className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {files.length < MAX_FILES && (
                    <div className="aspect-square flex items-center justify-center border border-stone-200 rounded-md text-stone-300">
                      <Upload size={20} />
                    </div>
                  )}
                </div>
              )}
              <input 
                type="file" 
                multiple 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileSelect}
                accept="image/*"
              />
            </div>
          </div>

          {/* SECTION 3: AESTHETIC */}
          <div>
            <span className="text-xs font-bold text-stone-400 tracking-wider block mb-3">AESTHETIC DIRECTION</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AESTHETIC_PRESETS.map((aesthetic) => (
                <button
                  key={aesthetic.id}
                  onClick={() => setSelectedAesthetic(aesthetic.id)}
                  className={`
                    text-left p-4 border transition-all duration-200 rounded-sm
                    ${selectedAesthetic === aesthetic.id 
                      ? 'border-black bg-stone-900 text-white' 
                      : 'border-stone-200 text-stone-600 hover:border-stone-400 hover:bg-stone-50'}
                  `}
                >
                  <div className="font-serif text-base mb-1">{aesthetic.name}</div>
                  <div className={`text-[10px] leading-tight ${selectedAesthetic === aesthetic.id ? 'text-stone-400' : 'text-stone-400'}`}>
                    {aesthetic.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 4: RESOLUTION */}
          <div>
            <span className="text-xs font-bold text-stone-400 tracking-wider block mb-3">OUTPUT RESOLUTION</span>
            <div className="flex gap-0 border border-stone-200 rounded-sm overflow-hidden">
              {(['1K', '2K', '4K'] as Resolution[]).map((res) => (
                <button
                  key={res}
                  onClick={() => setResolution(res)}
                  className={`
                    flex-1 py-3 text-xs font-medium transition-colors
                    ${resolution === res ? 'bg-stone-900 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}
                    border-r border-stone-200 last:border-r-0
                  `}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>

          {/* ERROR DISPLAY */}
          {generationState.error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <p className="text-sm text-red-600">{generationState.error}</p>
            </div>
          )}

          {/* GENERATE BUTTON (Sticky Bottom) */}
          <div className="pt-4 pb-8 sticky bottom-0 bg-white border-t border-stone-100">
             <button
              onClick={handleGenerate}
              disabled={generationState.isGenerating || files.length === 0}
              className={`
                w-full py-4 px-6 text-sm tracking-widest uppercase font-bold text-white transition-all
                ${generationState.isGenerating || files.length === 0 ? 'bg-stone-300 cursor-not-allowed' : 'bg-stone-900 hover:bg-black shadow-lg hover:shadow-xl'}
              `}
            >
              {generationState.isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Curating Feed...
                </span>
              ) : 'Generate Campaign'}
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL - CANVAS */}
      <main className="flex-1 bg-stone-50 relative flex items-center justify-center p-4 lg:p-12 overflow-hidden">
        
        {/* Background Decorative Markers */}
        <div className="absolute top-8 left-8 w-4 h-4 border-l border-t border-stone-300"></div>
        <div className="absolute top-8 right-8 w-4 h-4 border-r border-t border-stone-300"></div>
        <div className="absolute bottom-8 left-8 w-4 h-4 border-l border-b border-stone-300"></div>
        <div className="absolute bottom-8 right-8 w-4 h-4 border-r border-b border-stone-300"></div>

        <div className="relative w-full max-w-4xl aspect-square flex items-center justify-center">
          
          {generationState.generatedImage ? (
            <div className="relative group w-full h-full shadow-2xl transition-all duration-700 animate-in fade-in zoom-in-95">
              <img 
                src={`data:image/png;base64,${generationState.generatedImage}`} 
                alt="Generated Feed" 
                className="w-full h-full object-contain bg-white"
              />
              
              {/* Overlay Actions */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <button 
                  onClick={handleDownload}
                  className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 bg-white text-stone-900 px-6 py-3 shadow-xl font-medium text-sm flex items-center gap-2"
                >
                  <Download size={16} />
                  Download Asset
                </button>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="text-center opacity-30">
               {generationState.isGenerating ? (
                 <div className="flex flex-col items-center">
                    <div className="w-24 h-24 mb-6 relative">
                      <div className="absolute inset-0 border-t-2 border-stone-900 rounded-full animate-spin"></div>
                      <div className="absolute inset-2 border-r-2 border-stone-400 rounded-full animate-spin animation-delay-200"></div>
                      <div className="absolute inset-4 border-b-2 border-stone-200 rounded-full animate-spin animation-delay-500"></div>
                    </div>
                    <h3 className="text-3xl font-serif text-stone-800 mb-2">Developing</h3>
                    <p className="text-sm font-mono tracking-widest">GEMINI 3 PRO IS THINKING</p>
                 </div>
               ) : (
                 <div className="flex flex-col items-center">
                   <h2 className="text-6xl font-serif text-stone-200 mb-4 tracking-tighter">Blank Canvas</h2>
                   <p className="text-xs font-bold tracking-[0.3em] text-stone-300">AWAITING YOUR VISION</p>
                 </div>
               )}
            </div>
          )}
        </div>

        <div className="absolute bottom-4 right-8 text-[10px] text-stone-300 font-mono">
          BUILT WITH GEMINI 3 PRO • IMAGE PREVIEW
        </div>
      </main>
    </div>
  );
};

export default App;