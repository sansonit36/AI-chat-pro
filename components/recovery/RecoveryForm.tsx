import React, { useState } from 'react';
import { RecoveryJourney, RecoveryPlanInput, User } from '../../types';
import { generateRecoveryPlan } from '../../services/geminiService';
import Spinner from '../Spinner';

interface RecoveryFormProps {
  user: User;
  onJourneyStarted: (journey: RecoveryJourney) => void;
}

const RecoveryForm: React.FC<RecoveryFormProps> = ({ user, onJourneyStarted }) => {
  const [formData, setFormData] = useState<RecoveryPlanInput>({
    initialCapital: 10000,
    currentCapital: 5000,
    experienceLevel: 'Intermediate',
    reasonForLoss: 'Over-trading and poor risk management.',
    recoveryTimeframe: '12-18 months',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const plan = await generateRecoveryPlan(formData);
      
      const newJourney: RecoveryJourney = {
        id: new Date().toISOString(),
        userId: user.id,
        startDate: new Date().toISOString(),
        planInput: formData,
        initialPlan: plan,
        dailyLogs: [],
        chatHistory: [
          { role: 'model', content: "Welcome to your Recovery Journey. I've created this initial plan for you. I'm here to help you stick to it. Let's start by logging your trades daily and discussing your progress. You can do this!" }
        ],
      };
      
      onJourneyStarted(newJourney);
    } catch (err) {
      console.error(err);
      setError('Failed to generate the recovery plan. The AI may be experiencing high load. Please try again in a moment.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
        <div className="flex flex-col items-center justify-center p-8 bg-gray-800 rounded-lg border border-gray-700">
            <Spinner />
            <p className="mt-4 text-lg text-gray-300">Generating Your Personalized Recovery Plan...</p>
            <p className="text-gray-500">This involves a deep analysis and may take a few moments.</p>
        </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="p-8 bg-gray-800 rounded-lg border border-gray-700 space-y-6">
        <p className="text-center text-gray-300">
            Please provide some details about your situation. The more accurate the information, the better your personalized plan will be.
        </p>
        
        {error && <p className="text-red-400 text-sm text-center bg-red-900/50 p-3 rounded-md">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="initialCapital" className="block text-sm font-medium text-gray-300">Initial Capital ($)</label>
            <input type="number" name="initialCapital" id="initialCapital" value={formData.initialCapital} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500"/>
          </div>
          <div>
            <label htmlFor="currentCapital" className="block text-sm font-medium text-gray-300">Current Capital ($)</label>
            <input type="number" name="currentCapital" id="currentCapital" value={formData.currentCapital} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500"/>
          </div>
        </div>

        <div>
            <label htmlFor="experienceLevel" className="block text-sm font-medium text-gray-300">Trading Experience</label>
            <select name="experienceLevel" id="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
            </select>
        </div>
        
        <div>
            <label htmlFor="reasonForLoss" className="block text-sm font-medium text-gray-300">What was the primary reason for your loss?</label>
            <textarea name="reasonForLoss" id="reasonForLoss" rows={3} value={formData.reasonForLoss} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500 resize-none"/>
        </div>
        
        <div>
            <label htmlFor="recoveryTimeframe" className="block text-sm font-medium text-gray-300">What is your desired (but realistic) timeframe for recovery?</label>
            <input type="text" name="recoveryTimeframe" id="recoveryTimeframe" value={formData.recoveryTimeframe} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500"/>
        </div>

        <div className="pt-4">
            <button type="submit" disabled={isLoading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-teal-500 disabled:bg-gray-600">
                Generate My Recovery Plan
            </button>
        </div>
        <p className="text-center text-xs text-gray-500 pt-2">
            This is an AI-generated plan and not financial advice. It should be used as a guide for building discipline and a structured approach to trading.
        </p>
      </form>
    </div>
  );
};

export default RecoveryForm;