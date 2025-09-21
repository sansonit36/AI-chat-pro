import React, { useState } from 'react';
import { RecoveryJourney } from '../../types';
import RecoveryStats from './RecoveryStats';
import DailyLog from './DailyLog';
import RecoveryChat from './RecoveryChat';
import InitialPlanView from './InitialPlanView';

interface RecoveryDashboardProps {
  journey: RecoveryJourney;
  onUpdate: () => void;
}

type ActiveTab = 'chat' | 'log' | 'plan';

const RecoveryDashboard: React.FC<RecoveryDashboardProps> = ({ journey, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');

  const TabButton: React.FC<{ tabName: ActiveTab; label: string }> = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeTab === tabName
          ? 'bg-teal-600 text-white'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <RecoveryStats journey={journey} />
      
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="p-4 border-b border-gray-700">
          <nav className="flex space-x-2" aria-label="Tabs">
            <TabButton tabName="chat" label="AI Coach Chat" />
            <TabButton tabName="log" label="Daily P/L Log" />
            <TabButton tabName="plan" label="View Initial Plan" />
          </nav>
        </div>
        <div className="p-4">
          {activeTab === 'chat' && <RecoveryChat journey={journey} onUpdate={onUpdate} />}
          {activeTab === 'log' && <DailyLog journey={journey} onUpdate={onUpdate} />}
          {activeTab === 'plan' && <InitialPlanView journey={journey} />}
        </div>
      </div>
    </div>
  );
};

export default RecoveryDashboard;