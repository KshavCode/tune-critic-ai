import React, { useRef } from 'react';
import { AnalysisResult } from '../types';
import WaveformPlayer, { WaveformPlayerRef } from './WaveformPlayer';
import ScoreGauge from './ScoreGauge';
import SpiderChart from './SpiderChart';
import ImprovementTips from './ImprovementTips';
import { Activity, Disc, Zap, MoveHorizontal, Music, Mic2, Info } from 'lucide-react';

interface DashboardProps {
  result: AnalysisResult;
  audioUrl: string;
  onReset: () => void;
}

const MetricCard: React.FC<{ 
  label: string; 
  value: string | number; 
  icon: React.ReactNode; 
  sub?: string;
  description: string;
}> = ({ label, value, icon, sub, description }) => (
  <div className="bg-daw-panel border border-daw-border p-4 rounded-xl flex items-center justify-between relative overflow-visible z-0 hover:z-10 transition-all">
    <div>
      <div className="flex items-center gap-1.5 mb-1">
        <p className="text-daw-muted text-xs uppercase tracking-wider">{label}</p>
        <div className="relative group/tooltip cursor-help">
          <Info size={14} className="text-daw-muted/60 hover:text-daw-accent transition-colors" />
          {/* Tooltip */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-[#0f1115] border border-daw-border shadow-2xl rounded-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
            <p className="text-xs text-gray-300 leading-relaxed font-sans normal-case tracking-normal">
              {description}
            </p>
            {/* Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-daw-border"></div>
          </div>
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-bold text-daw-text font-mono">{value}</h3>
        {sub && <span className="text-xs text-daw-muted">{sub}</span>}
      </div>
    </div>
    <div className="text-daw-accent opacity-50">{icon}</div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ result, audioUrl, onReset }) => {
  const playerRef = useRef<WaveformPlayerRef>(null);

  const handleSeek = (seconds: number) => {
    playerRef.current?.seekTo(seconds);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-daw-accent to-daw-secondary">
              {result.trackName}
            </span>
          </h1>
          <div className="flex items-center gap-4 text-sm text-daw-muted">
            <span className="flex items-center gap-1"><Music size={14}/> {result.genre}</span>
            <span className="w-1 h-1 rounded-full bg-daw-border"></span>
            <span className="flex items-center gap-1"><Activity size={14}/> {result.bpm} BPM</span>
            <span className="w-1 h-1 rounded-full bg-daw-border"></span>
            <span className="flex items-center gap-1"><Disc size={14}/> {result.key}</span>
          </div>
        </div>
        <button 
          onClick={onReset}
          className="px-4 py-2 text-sm font-medium text-daw-muted hover:text-white border border-daw-border hover:border-daw-text rounded-lg transition-colors"
        >
          Analyze New Track
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Player & Metrics (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <WaveformPlayer ref={playerRef} audioUrl={audioUrl} />

          {/* Key Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard 
              label="Loudness" 
              value={result.loudness} 
              icon={<Mic2 size={20}/>}
              description="Measures perceived volume. Critical for streaming targets (approx -14 LUFS) and club competitiveness (-9 to -6 LUFS)."
            />
            <MetricCard 
              label="Width" 
              value={result.stereoWidth} 
              icon={<MoveHorizontal size={20}/>} 
              description="Stereo field spread percentage. >100% creates immersion but requires checking for phase cancellation issues."
            />
            <MetricCard 
              label="Energy" 
              value={result.energy} 
              sub="/100" 
              icon={<Zap size={20}/>} 
              description="Intensity intensity measure. Ensures your track has enough dynamic impact compared to reference tracks in the genre."
            />
            <MetricCard 
              label="Valence" 
              value={result.valence} 
              sub="/100" 
              icon={<Activity size={20}/>} 
              description="Musical mood indicator (0=Sad/Dark, 100=Happy). Used to verify if the emotional intent matches the sonic output."
            />
          </div>

          {/* Detailed Breakdown */}
          <div className="bg-daw-panel border border-daw-border rounded-xl p-6">
             <h3 className="text-lg font-semibold text-white mb-4">Detailed Analysis</h3>
             <div className="grid md:grid-cols-2 gap-8 items-center">
                <SpiderChart data={result.sonicCharacteristics} />
                <div className="space-y-4">
                  <div className="bg-daw-bg p-4 rounded-lg border border-daw-border/50">
                    <h4 className="text-daw-accent text-sm font-bold uppercase mb-2">Summary</h4>
                    <p className="text-daw-muted text-sm leading-relaxed">{result.summary}</p>
                  </div>
                </div>
             </div>
          </div>
        </div>

        {/* Right Column: Score & Tips (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Score Card */}
          <div className="bg-daw-panel border border-daw-border rounded-xl p-6 flex flex-col items-center">
            <h3 className="text-daw-muted uppercase tracking-widest text-xs font-bold mb-4">Commercial Readiness</h3>
            <ScoreGauge score={result.score} />
          </div>

          {/* Improvement Tips */}
          <div className="bg-daw-panel border border-daw-border rounded-xl p-6 flex-1 min-h-[400px] flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-6 bg-daw-secondary rounded-sm"></span>
              AI Production Tips
            </h3>
            <ImprovementTips tips={result.tips} onSeek={handleSeek} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;