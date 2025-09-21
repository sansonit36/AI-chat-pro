import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ChatWindow from './ChatWindow';
import { analyzeChart, continueConversation } from '../services/geminiService';
import { Message, AnalysisResult, AnalysisSession } from '../types';
import Spinner from './Spinner';
import AnalysisCards from './AnalysisCards';
import ChartOverlay from './ChartOverlay';
import UploadScreen from './UploadScreen';

interface AnalysisScreenProps {
  activeSession: AnalysisSession | null;
  onSaveSession: (session: Omit<AnalysisSession, 'userId'>) => void;
}

const AnalysisScreen: React.FC<AnalysisScreenProps> = ({ activeSession, onSaveSession }) => {
  const [session, setSession] = useState<AnalysisSession | null>(activeSession);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSession(activeSession);
  }, [activeSession]);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsAnalyzing(true);
    setError(null);
    setSession(null);
    try {
      const analysis = await analyzeChart(file);
      const newSession: Omit<AnalysisSession, 'userId'> = {
        id: new Date().toISOString(),
        timestamp: new Date().toLocaleString(),
        imageFile: file,
        imageUrl: URL.createObjectURL(file),
        analysisResult: analysis,
        chatHistory: [
          { role: 'model', content: 'Here is the analysis of your chart. Feel free to ask any follow-up questions.' }
        ]
      };
      // We pass the session without userId, App.tsx will add it
      onSaveSession(newSession);
    } catch (err) {
      setError('Failed to analyze the chart. The AI may not have been able to interpret the image or the returned data was malformed. Please try again with a clearer chart.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [onSaveSession]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!session) return;

    const userMessage: Message = { role: 'user', content: message };
    const newHistory = [...session.chatHistory, userMessage];
    setSession(prev => prev ? { ...prev, chatHistory: newHistory } : null);
    setIsLoading(true);
    setError(null);

    try {
      const modelResponse = await continueConversation(session.imageFile, newHistory, session.analysisResult);
      setSession(prev => {
        if (!prev) return null;
        const finalHistory: Message[] = [...newHistory, { role: 'model', content: modelResponse }];
        return { ...prev, chatHistory: finalHistory };
      });
    } catch (err) {
      setError('Failed to get a response. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <Spinner />
        <p className="mt-4 text-gray-400 text-lg">AI Pro is analyzing your chart...</p>
        <p className="text-gray-500">This may take a moment.</p>
      </div>
    );
  }

  if (!session) {
    return <UploadScreen onImageUpload={handleImageUpload} error={error} />;
  }
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:h-[calc(100vh-120px)]">
      <div className="lg:col-span-3 flex flex-col space-y-4">
        <ChartOverlay imageUrl={session.imageUrl} analysis={session.analysisResult} />
      </div>
      <div className="lg:col-span-2 flex flex-col h-full">
        <div className="flex flex-col space-y-4 h-full">
          <div className="flex-shrink-0">
            <AnalysisCards analysis={session.analysisResult} />
          </div>
          <div className="flex-grow flex flex-col bg-gray-800 rounded-lg border border-gray-700 min-h-0">
            <ChatWindow
              messages={session.chatHistory}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisScreen;
