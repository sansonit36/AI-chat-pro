import React from 'react';
import { AnalysisResult } from '../types';

interface ChartOverlayProps {
  imageUrl: string;
  analysis: AnalysisResult;
}

interface OverlayLineProps {
  y: number;
  label: string;
  price: string;
  color: 'blue' | 'red' | 'green';
}

const OverlayLine: React.FC<OverlayLineProps> = ({ y, label, price, color }) => {
  const colorClasses = {
    blue: { border: 'border-blue-400', bg: 'bg-blue-500/80', text: 'text-blue-100' },
    red: { border: 'border-red-400', bg: 'bg-red-500/80', text: 'text-red-100' },
    green: { border: 'border-green-400', bg: 'bg-green-500/80', text: 'text-green-100' },
  };

  const boundedY = Math.max(2, Math.min(y, 98));

  return (
    <div className="absolute w-full" style={{ top: `${boundedY}%` }}>
      <div className={`w-full border-t-2 border-dashed ${colorClasses[color].border}`} style={{ transform: 'translateY(-1px)' }}></div>
      <div 
        className={`absolute left-2 -translate-y-1/2 px-2 py-0.5 rounded-md text-xs font-bold shadow-lg ${colorClasses[color].bg} ${colorClasses[color].text}`}
      >
        <span>{label}: </span>
        <span className="font-mono">{price}</span>
      </div>
    </div>
  );
};


const ChartOverlay: React.FC<ChartOverlayProps> = ({ imageUrl, analysis }) => {
    return (
      <div className="relative rounded-lg overflow-hidden shadow-lg border border-gray-700 bg-gray-800 flex-grow min-h-0">
        <img src={imageUrl} alt="Forex Chart" className="object-contain w-full h-full" />
        {analysis.signalType !== 'No Signal' && (
            <div className="absolute inset-0 pointer-events-none">
                {analysis.entryPointY && analysis.entryPoint && <OverlayLine y={analysis.entryPointY} label="Entry" price={analysis.entryPoint} color="blue" />}
                {analysis.stopLossY && analysis.stopLoss && <OverlayLine y={analysis.stopLossY} label="Stop Loss" price={analysis.stopLoss} color="red" />}
                {analysis.takeProfit1Y && analysis.takeProfit1 && <OverlayLine y={analysis.takeProfit1Y} label="TP 1" price={analysis.takeProfit1} color="green" />}
                {analysis.takeProfit2Y && analysis.takeProfit2 && <OverlayLine y={analysis.takeProfit2Y} label="TP 2" price={analysis.takeProfit2} color="green" />}
            </div>
        )}
      </div>
    );
  };
  
  export default ChartOverlay;
