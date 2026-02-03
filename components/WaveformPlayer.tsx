import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { Play, Pause, FastForward, Rewind } from 'lucide-react';

interface WaveformPlayerProps {
  audioUrl: string;
  onReady?: () => void;
}

export interface WaveformPlayerRef {
  seekTo: (seconds: number) => void;
  play: () => void;
  pause: () => void;
}

const WaveformPlayer = forwardRef<WaveformPlayerRef, WaveformPlayerProps>(({ audioUrl, onReady }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [duration, setDuration] = useState('0:00');

  useImperativeHandle(ref, () => ({
    seekTo: (seconds: number) => {
      if (wavesurferRef.current) {
        wavesurferRef.current.setTime(seconds);
        wavesurferRef.current.play();
        setIsPlaying(true);
      }
    },
    play: () => wavesurferRef.current?.play(),
    pause: () => wavesurferRef.current?.pause(),
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    wavesurferRef.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor: '#4b5563',
      progressColor: '#00f0ff',
      cursorColor: '#ffffff',
      barWidth: 2,
      barGap: 3,
      barRadius: 3,
      height: 96,
      normalize: true,
      minPxPerSec: 50,
      interact: true,
    });

    wavesurferRef.current.load(audioUrl);

    wavesurferRef.current.on('ready', () => {
      if (wavesurferRef.current) {
        setDuration(formatTime(wavesurferRef.current.getDuration()));
        if (onReady) onReady();
      }
    });

    wavesurferRef.current.on('audioprocess', (time) => {
      setCurrentTime(formatTime(time));
    });

    wavesurferRef.current.on('play', () => setIsPlaying(true));
    wavesurferRef.current.on('pause', () => setIsPlaying(false));
    wavesurferRef.current.on('finish', () => setIsPlaying(false));

    return () => {
      wavesurferRef.current?.destroy();
    };
  }, [audioUrl, onReady]);

  const togglePlay = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.playPause();
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secondsRemainder = Math.floor(seconds % 60);
    return `${minutes}:${secondsRemainder.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-daw-panel border border-daw-border rounded-xl p-4 shadow-lg">
      <div ref={containerRef} className="w-full mb-4 cursor-crosshair" />
      
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => wavesurferRef.current?.skip(-5)}
            className="text-daw-muted hover:text-daw-text transition-colors"
          >
            <Rewind size={20} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-daw-accent text-daw-bg hover:bg-white transition-all shadow-glow"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={() => wavesurferRef.current?.skip(5)}
            className="text-daw-muted hover:text-daw-text transition-colors"
          >
            <FastForward size={20} />
          </button>
        </div>

        <div className="font-mono text-sm text-daw-accent bg-daw-bg px-3 py-1 rounded border border-daw-border/50">
          {currentTime} <span className="text-daw-muted">/</span> {duration}
        </div>
      </div>
    </div>
  );
});

WaveformPlayer.displayName = 'WaveformPlayer';

export default WaveformPlayer;