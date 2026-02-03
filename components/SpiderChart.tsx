import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { SonicCharacteristic } from '../types';

interface SpiderChartProps {
  data: SonicCharacteristic[];
}

const SpiderChart: React.FC<SpiderChartProps> = ({ data }) => {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#2a2e37" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
          />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Track"
            dataKey="A"
            stroke="#7000ff"
            strokeWidth={3}
            fill="#7000ff"
            fillOpacity={0.3}
          />
          {/* Optional: Add a 'Reference' radar if data existed */}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SpiderChart;