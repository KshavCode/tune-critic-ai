import React, { useCallback, useState } from 'react';
import { UploadCloud, Music } from 'lucide-react';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelected }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndUpload(files[0]);
    }
  }, [onFileSelected]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndUpload(e.target.files[0]);
    }
  };

  const validateAndUpload = (file: File) => {
    // Simple validation: check if it's audio
    if (file.type.startsWith('audio/') || file.name.endsWith('.wav') || file.name.endsWith('.aiff') || file.name.endsWith('.flac')) {
      onFileSelected(file);
    } else {
      alert('Please upload a valid audio file (MP3, WAV, AIFF, FLAC).');
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative overflow-hidden rounded-xl border-2 border-dashed transition-all duration-300
        flex flex-col items-center justify-center p-12 text-center cursor-pointer group
        ${isDragging 
          ? 'border-daw-accent bg-daw-accent/10 scale-[1.02]' 
          : 'border-daw-border bg-daw-panel hover:border-daw-accent/50 hover:bg-daw-panel/80'}
      `}
    >
      <input
        type="file"
        accept="audio/*,.wav,.aiff,.flac"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      
      <div className="z-0 pointer-events-none transform transition-transform duration-300 group-hover:-translate-y-2">
        <div className={`
          w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center
          bg-daw-bg border border-daw-border shadow-2xl
          ${isDragging ? 'text-daw-accent' : 'text-daw-muted group-hover:text-daw-text'}
        `}>
          {isDragging ? <Music className="w-10 h-10 animate-bounce" /> : <UploadCloud className="w-10 h-10" />}
        </div>
        
        <h3 className="text-xl font-bold text-daw-text mb-2">
          {isDragging ? 'Drop it like it\'s hot' : 'Drag & Drop your track'}
        </h3>
        <p className="text-daw-muted max-w-sm mx-auto text-sm">
          Supports WAV, MP3, AIFF, and FLAC. 
          <br /><span className="text-xs opacity-70">Max file size recommended: 20MB for this demo.</span>
        </p>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-daw-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default UploadZone;