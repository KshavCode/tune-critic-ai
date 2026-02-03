export interface SonicCharacteristic {
  subject: string;
  A: number;
  fullMark: number;
}

export interface TimestampedTip {
  timestamp: string; // "MM:SS"
  seconds: number;
  title: string;
  description: string;
  type: 'issue' | 'suggestion' | 'praise';
}

export interface AnalysisResult {
  trackName: string;
  score: number;
  genre: string;
  bpm: number;
  key: string;
  danceability: number;
  energy: number;
  valence: number;
  loudness: string; // e.g., "-11 LUFS"
  stereoWidth: string; // e.g., "120%"
  sonicCharacteristics: SonicCharacteristic[];
  tips: TimestampedTip[];
  summary: string;
}

export interface AppState {
  file: File | null;
  audioUrl: string | null;
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;
}