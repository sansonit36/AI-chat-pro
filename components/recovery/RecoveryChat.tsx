import React, { useState, useRef, useEffect } from 'react';
import { RecoveryJourney, Message } from '../../types';
import { continueRecoveryConversation } from '../../services/geminiService';
import * as dataService from '../../services/dataService';
import { PaperAirplaneIcon } from '../icons/PaperAirplaneIcon';
import { ArrowUpTrayIcon } from '../icons/ArrowUpTrayIcon';
import Spinner from '../Spinner';

interface RecoveryChatProps {
  journey: RecoveryJourney;
  onUpdate: () => void;
}

const RecoveryChat: React.FC<RecoveryChatProps> = ({ journey, onUpdate }) => {
  const [input, setInput] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [journey.chatHistory]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    const updatedHistory = [...journey.chatHistory, userMessage];
    
    // Optimistically update UI
    const tempJourney = { ...journey, chatHistory: updatedHistory };
    dataService.saveRecoveryJourney(tempJourney);
    onUpdate();

    setIsLoading(true);
    setError(null);
    setInput('');
    setImageFile(null);

    try {
      const modelResponse = await continueRecoveryConversation(journey, input.trim(), imageFile || undefined);
      // Fix: Explicitly create a Message object to ensure correct typing for the 'role' property.
      const modelMessage: Message = { role: 'model', content: modelResponse };
      const finalHistory = [...updatedHistory, modelMessage];
      dataService.saveRecoveryJourney({ ...journey, chatHistory: finalHistory });
      onUpdate();
    } catch (err) {
      console.error(err);
      setError('Failed to get a response. Please try again.');
      // Optionally revert optimistic update or add an error message to chat
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage();
  };

  return (
    <div className="flex flex-col h-[60vh]">
      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {journey.chatHistory.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-lg lg:max-w-xl px-4 py-2 rounded-lg shadow whitespace-pre-wrap ${message.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
              {message.content}
            </div>
          </div>
        ))}
        {isLoading && (
           <div className="flex justify-start">
             <div className="bg-gray-700 text-gray-200 px-4 py-2 rounded-lg shadow flex items-center">
                <Spinner />
                <span className="ml-2 animate-pulse">Coach is thinking...</span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700 bg-gray-800">
        {error && <p className="text-red-400 text-xs text-center mb-2">{error}</p>}
        {imageFile && (
            <div className="mb-2 p-2 bg-gray-700 rounded-md text-sm text-gray-300 flex justify-between items-center">
                <span>Selected: {imageFile.name}</span>
                <button onClick={() => setImageFile(null)} className="text-red-400 hover:text-red-300 text-xs">Remove</button>
            </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-400 hover:text-white bg-gray-700 rounded-full transition-colors"
          >
            <ArrowUpTrayIcon className="h-5 w-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg"
          />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e as unknown as React.FormEvent); }}
            placeholder="Ask your coach a question..."
            className="flex-grow bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none max-h-32"
            rows={1}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-teal-600 text-white p-2 rounded-full disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-teal-700 transition-colors"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default RecoveryChat;
