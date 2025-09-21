import React from 'react';
import { AnalysisResult } from '../types';

interface AnalysisCardsProps {
  analysis: AnalysisResult;
}

const ConfidenceTag: React.FC<{ level?: AnalysisResult['confidence'] }> = ({ level }) => {
    if (!level) return null;
    const baseClasses = "text-xs font-medium px-2.5 py-0.5 rounded-full";
    if (level === 'High') {
        return <span className={`${baseClasses} bg-teal-900 text-teal-300`}>High Confidence</span>;
    }
    if (level === 'Medium') {
        return <span className={`${baseClasses} bg-yellow-900 text-yellow-300`}>Medium Confidence</span>;
    }
    return <span className={`${baseClasses} bg-gray-700 text-gray-300`}>Low Confidence</span>;
}


const AnalysisCards: React.FC<AnalysisCardsProps> = ({ analysis }) => {
  const signalTypeClasses = {
    'Bullish': { bg: 'bg-green-500/10', text: 'text-green-300', border: 'border-green-500/30' },
    'Bearish': { bg: 'bg-red-500/10', text: 'text-red-300', border: 'border-red-500/30' },
    'Neutral/Ranging': { bg: 'bg-yellow-500/10', text: 'text-yellow-300', border: 'border-yellow-500/30' },
    'No Signal': { bg: 'bg-gray-700/20', text: 'text-gray-300', border: 'border-gray-600' },
  };

  const currentSignalClasses = signalTypeClasses[analysis.signalType];

  return (
    <div className="space-y-4">
      {analysis.aiRequest && (
        <div className="bg-blue-900/50 border border-blue-700 rounded-lg p-3">
            <h4 className="font-semibold text-blue-300">AI Pro Request</h4>
            <p className="text-gray-300 text-sm mt-1">{analysis.aiRequest}</p>
        </div>
      )}

      <div className={`bg-gray-800 rounded-lg p-4 border ${currentSignalClasses.border}`}>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold text-white">Trade Signal</h3>
          <ConfidenceTag level={analysis.confidence} />
        </div>
        
        <div className={`text-center rounded-md p-2 mb-4 ${currentSignalClasses.bg}`}>
          <p className={`text-2xl font-bold ${currentSignalClasses.text}`}>{analysis.signalType}</p>
        </div>

        {analysis.signalType !== 'No Signal' && (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div className="text-gray-400">Entry Point:</div>
              <div className="font-mono text-gray-200 text-right">{analysis.entryPoint || 'N/A'}</div>
              
              <div className="text-gray-400">Stop Loss:</div>
              <div className="font-mono text-red-400 text-right">{analysis.stopLoss || 'N/A'}</div>
              
              <div className="text-gray-400">Take Profit 1:</div>
              <div className="font-mono text-green-400 text-right">{analysis.takeProfit1 || 'N/A'}</div>

              <div className="text-gray-400">Take Profit 2:</div>
              <div className="font-mono text-green-400 text-right">{analysis.takeProfit2 || 'N/A'}</div>
            </div>
            {analysis.breakeven && (
                <div className="mt-3 pt-3 border-t border-gray-700/50 text-xs text-gray-400">
                    {analysis.breakeven}
                </div>
            )}
          </>
        )}
      </div>

      {analysis.analysisDetails.map((detail, index) => (
        <div key={index} className="bg-gray-800 rounded-lg p-3 border border-gray-700">
          <h4 className="font-semibold text-teal-400">{detail.title}</h4>
          <p className="text-gray-300 text-sm mt-1">{detail.content}</p>
        </div>
      ))}
       <div className="text-center text-xs text-gray-500 pt-1">
          This is an AI-generated analysis and not financial advice.
       </div>
    </div>
  );
};

export default AnalysisCards;