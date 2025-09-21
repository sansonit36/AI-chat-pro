import React, { useState } from 'react';
import { DailyLog, RecoveryJourney } from '../../types';
import * as dataService from '../../services/dataService';
import { PlusCircleIcon } from '../icons/PlusCircleIcon';

interface DailyLogProps {
  journey: RecoveryJourney;
  onUpdate: () => void;
}

const DailyLogComponent: React.FC<DailyLogProps> = ({ journey, onUpdate }) => {
  const [pnl, setPnl] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: DailyLog = {
      id: new Date().toISOString(),
      date: new Date().toISOString(),
      pnl,
      notes,
    };

    const updatedJourney: RecoveryJourney = {
      ...journey,
      dailyLogs: [...journey.dailyLogs, newLog].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    };

    dataService.saveRecoveryJourney(updatedJourney);
    onUpdate(); // Re-fetch the journey in the parent component
    setPnl(0);
    setNotes('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center py-2 px-4 border border-dashed border-gray-600 rounded-md text-gray-400 hover:text-white hover:border-teal-500 transition-colors"
        >
          <PlusCircleIcon className="h-5 w-5 mr-2" />
          Add New Log Entry
        </button>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="p-4 bg-gray-900/50 rounded-lg space-y-4">
          <h3 className="font-semibold text-white">New Daily Log</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
                <label htmlFor="pnl" className="block text-sm font-medium text-gray-300">Daily P/L ($)</label>
                <input
                    type="number"
                    step="0.01"
                    name="pnl"
                    id="pnl"
                    value={pnl}
                    onChange={(e) => setPnl(parseFloat(e.target.value))}
                    required
                    className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500"
                />
            </div>
            <div className="md:col-span-2">
                 <label htmlFor="notes" className="block text-sm font-medium text-gray-300">Notes (e.g., mistakes made, lessons learned)</label>
                <input
                    type="text"
                    name="notes"
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500"
                    placeholder="Optional"
                />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700">Save Log</button>
          </div>
        </form>
      )}
      
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {journey.dailyLogs.length > 0 ? (
          journey.dailyLogs.map(log => (
            <div key={log.id} className="p-3 bg-gray-700/50 rounded-lg">
              <div className="flex justify-between items-center">
                <p className="text-sm font-semibold text-white">{new Date(log.date).toLocaleDateString()}</p>
                <p className={`font-mono font-semibold ${log.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {log.pnl >= 0 ? '+' : ''}${log.pnl.toFixed(2)}
                </p>
              </div>
              {log.notes && <p className="mt-1 text-xs text-gray-400">{log.notes}</p>}
            </div>
          ))
        ) : (
          <p className="text-center text-sm text-gray-500 py-4">No log entries yet. Add your first entry to start tracking your progress.</p>
        )}
      </div>
    </div>
  );
};

export default DailyLogComponent;