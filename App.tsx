import React, { useState } from 'react';
import UploadZone from './components/UploadZone';
import Dashboard from './components/Dashboard';
import { analyzeAudio } from './services/geminiService';
import { AppState } from './types';
import { Loader2, Music4 } from 'lucide-react';

function App() {
  const [state, setState] = useState<AppState>({
    file: null,
    audioUrl: null,
    isAnalyzing: false,
    result: null,
    error: null
  });

  const handleFileSelected = async (file: File) => {
    // Create local URL for playback
    const url = URL.createObjectURL(file);
    
    setState(prev => ({
      ...prev,
      file,
      audioUrl: url,
      isAnalyzing: true,
      error: null
    }));

    try {
      const result = await analyzeAudio(file);
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        result
      }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        error: err.message || "Failed to analyze audio. Please try again."
      }));
    }
  };

  const handleReset = () => {
    if (state.audioUrl) {
      URL.revokeObjectURL(state.audioUrl);
    }
    setState({
      file: null,
      audioUrl: null,
      isAnalyzing: false,
      result: null,
      error: null
    });
  };

  return (
    <div className="min-h-screen bg-daw-bg text-daw-text selection:bg-daw-accent selection:text-daw-bg font-sans">
      
      {/* Navbar */}
      <nav className="border-b border-daw-border bg-daw-bg/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-daw-accent to-daw-secondary rounded-lg flex items-center justify-center">
              <Music4 className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">TuneCheck<span className="text-daw-accent">AI</span></span>
          </div>
          <div className="text-xs text-daw-muted font-mono bg-daw-panel px-2 py-1 rounded border border-daw-border">
            v1.0.0-beta
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        
        {/* Initial State: Upload */}
        {!state.isAnalyzing && !state.result && (
          <div className="max-w-2xl mx-auto mt-16 animate-fade-in-up">
            <div className="text-center mb-10">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                Is Your Mix Ready?
              </h1>
              <p className="text-daw-muted text-lg max-w-lg mx-auto">
                Get instant, AI-powered feedback on your track. Analyze loudness, stereo width, dynamics, and get timestamped mix tips.
              </p>
            </div>
            
            <UploadZone onFileSelected={handleFileSelected} />

            {state.error && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
                {state.error}
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {state.isAnalyzing && (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-daw-accent blur-xl opacity-20 animate-pulse"></div>
              <Loader2 className="w-16 h-16 text-daw-accent animate-spin relative z-10" />
            </div>
            <h2 className="text-2xl font-bold mt-8">Analyzing Sonic Profile...</h2>
            <p className="text-daw-muted mt-2">Checking frequency balance, phase coherence, and dynamic range.</p>
            <div className="w-64 h-1 bg-daw-panel rounded-full mt-6 overflow-hidden">
              <div className="h-full bg-daw-accent animate-progress"></div>
            </div>
          </div>
        )}

        {/* Results Dashboard */}
        {state.result && state.audioUrl && (
          <Dashboard 
            result={state.result} 
            audioUrl={state.audioUrl} 
            onReset={handleReset} 
          />
        )}

      </main>

      <style>{`
        @keyframes progress {
          0% { width: 0% }
          100% { width: 100% }
        }
        .animate-progress {
          animation: progress 8s ease-in-out infinite;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default App;