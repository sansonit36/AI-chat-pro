import React from 'react';
import { AnalysisSession } from '../types';

interface HistoryScreenProps {
  sessions: AnalysisSession[];
  onSelectSession: (sessionId: string) => void;
  onStartNew: () => void;
}

const HistoryScreen: React.FC<HistoryScreenProps> = ({ sessions, onSelectSession, onStartNew }) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Analysis History</h2>
        <button 
          onClick={onStartNew}
          className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          Analyze New Chart
        </button>
      </div>
      {sessions.length === 0 ? (
        <div className="text-center py-16 bg-gray-800 rounded-lg border border-gray-700">
          <p className="text-gray-400">You have no saved analysis sessions.</p>
          <p className="text-gray-500 text-sm mt-2">Start by analyzing a new chart on the dashboard.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className="w-full text-left p-4 bg-gray-800 rounded-lg border border-gray-700 hover:bg-gray-700 hover:border-teal-500 transition-all duration-200 flex items-center space-x-4"
            >
              <img src={session.imageUrl} alt="Chart thumbnail" className="w-24 h-16 object-cover rounded-md" />
              <div className="flex-grow">
                <p className="font-semibold text-white">{session.analysisResult.signalType}</p>
                <p className="text-sm text-gray-400">{session.timestamp}</p>
              </div>
              <div className="text-right">
                 <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                    session.analysisResult.confidence === 'High' ? 'bg-teal-900 text-teal-300' : 
                    session.analysisResult.confidence === 'Medium' ? 'bg-yellow-900 text-yellow-300' :
                    session.analysisResult.confidence ? 'bg-gray-700 text-gray-300' : ''
                 }`}>
                     {session.analysisResult.confidence && `${session.analysisResult.confidence} Confidence`}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryScreen;
