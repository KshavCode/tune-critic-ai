import React from 'react';
import { TimestampedTip } from '../types';
import { AlertTriangle, CheckCircle, Info, PlayCircle } from 'lucide-react';

interface ImprovementTipsProps {
  tips: TimestampedTip[];
  onSeek: (seconds: number) => void;
}

const ImprovementTips: React.FC<ImprovementTipsProps> = ({ tips, onSeek }) => {
  if (!tips || tips.length === 0) return <div className="text-daw-muted text-center py-4">No specific issues detected. Great job!</div>;

  const getIcon = (type: string) => {
    switch (type) {
      case 'issue': return <AlertTriangle className="text-daw-danger" size={20} />;
      case 'praise': return <CheckCircle className="text-daw-success" size={20} />;
      default: return <Info className="text-daw-accent" size={20} />;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'issue': return 'border-l-daw-danger';
      case 'praise': return 'border-l-daw-success';
      default: return 'border-l-daw-accent';
    }
  };

  return (
    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
      {tips.map((tip, index) => (
        <div 
          key={index} 
          className={`bg-daw-panel border border-daw-border ${getBorderColor(tip.type)} border-l-4 rounded-r-lg p-4 hover:bg-daw-panel/80 transition-colors group`}
        >
          <div className="flex justify-between items-start mb-1">
            <div className="flex items-center gap-2">
              {getIcon(tip.type)}
              <h4 className="font-semibold text-daw-text">{tip.title}</h4>
            </div>
            <button 
              onClick={() => onSeek(tip.seconds)}
              className="flex items-center gap-1 text-xs font-mono bg-daw-bg px-2 py-1 rounded text-daw-accent hover:text-white hover:bg-daw-accent/20 transition-all"
            >
              <PlayCircle size={12} />
              {tip.timestamp}
            </button>
          </div>
          <p className="text-sm text-daw-muted pl-7">{tip.description}</p>
        </div>
      ))}
    </div>
  );
};

export default ImprovementTips;