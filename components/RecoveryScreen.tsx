import React, { useState, useEffect, useCallback } from 'react';
import { User, RecoveryJourney } from '../types';
import * as dataService from '../services/dataService';
import RecoveryForm from './recovery/RecoveryForm';
import RecoveryDashboard from './recovery/RecoveryDashboard';
import Spinner from './Spinner';

interface RecoveryScreenProps {
  user: User;
}

const RecoveryScreen: React.FC<RecoveryScreenProps> = ({ user }) => {
  const [journey, setJourney] = useState<RecoveryJourney | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadJourney = useCallback(() => {
    const existingJourney = dataService.getRecoveryJourneyForUser(user.id);
    setJourney(existingJourney);
    setIsLoading(false);
  }, [user.id]);

  useEffect(() => {
    loadJourney();
  }, [loadJourney]);

  const handleJourneyStarted = useCallback((newJourney: RecoveryJourney) => {
    dataService.saveRecoveryJourney(newJourney);
    setJourney(newJourney);
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white">Loss Recovery Coach</h2>
        <p className="mt-2 text-lg text-gray-400 max-w-3xl mx-auto">
          {journey 
            ? "Your personalized dashboard for rebuilding capital and confidence."
            : "Let's create a personalized, AI-powered plan to get you back on track."
          }
        </p>
      </div>

      {journey ? (
        <RecoveryDashboard journey={journey} onUpdate={loadJourney} />
      ) : (
        <RecoveryForm user={user} onJourneyStarted={handleJourneyStarted} />
      )}
    </div>
  );
};

export default RecoveryScreen;