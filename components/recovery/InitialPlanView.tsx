import React from 'react';
import { RecoveryJourney } from '../../types';

interface InitialPlanViewProps {
  journey: RecoveryJourney;
}

const InitialPlanView: React.FC<InitialPlanViewProps> = ({ journey }) => {
  const { initialPlan, planInput, dailyLogs } = journey;

  // Calculate current capital
  const totalPnl = dailyLogs.reduce((acc, log) => acc + log.pnl, 0);
  const currentCapital = planInput.currentCapital + totalPnl;

  // Extract risk percentage from rules
  const getRiskPerTrade = () => {
    const riskRule = initialPlan.riskManagement.rules.find(
        (rule) => rule.toLowerCase().includes('% of your capital per trade')
    );
    // Default to 1% if no specific rule is found
    if (!riskRule) return { percentage: 1, amount: currentCapital * 0.01 }; 

    const match = riskRule.match(/(\d+(\.\d+)?)%/);
    const percentage = match ? parseFloat(match[1]) : 1;
    const amount = (currentCapital * percentage) / 100;

    return { percentage, amount };
  };

  const riskPerTrade = getRiskPerTrade();

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/50 rounded-lg p-4">
        <h3 className="text-xl font-bold text-teal-400">{initialPlan.mindsetAndPsychology.title}</h3>
        <p className="mt-2 text-gray-300 whitespace-pre-wrap">{initialPlan.mindsetAndPsychology.content}</p>
      </div>

      <div className="bg-gray-900/50 rounded-lg p-4">
        <h3 className="text-xl font-bold text-red-400">{initialPlan.riskManagement.title}</h3>
        <ul className="mt-2 space-y-1 text-gray-300 list-disc list-inside">
          {initialPlan.riskManagement.rules.map((rule, index) => <li key={index}>{rule}</li>)}
        </ul>
        <div className="mt-4 p-4 bg-gray-800 border border-red-500/50 rounded-lg text-center">
            <p className="text-sm font-medium text-gray-400">Based on your current capital of ${currentCapital.toFixed(2)}, your max risk per trade is:</p>
            <p className="text-3xl font-bold text-red-300 mt-1">${riskPerTrade.amount.toFixed(2)}</p>
            <p className="text-xs text-gray-500">({riskPerTrade.percentage}% of capital)</p>
        </div>
      </div>
      
      <div className="bg-gray-900/50 rounded-lg p-4">
        <h3 className="text-xl font-bold text-blue-400">{initialPlan.strategyAdjustments.title}</h3>
        <p className="mt-2 text-gray-300 whitespace-pre-wrap">{initialPlan.strategyAdjustments.content}</p>
      </div>

      <div>
        <h3 className="text-xl font-bold text-white mb-4">12-Month Growth Projections</h3>
        <div className="overflow-x-auto rounded-lg border border-gray-700">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700/50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Month</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Starting Capital</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Projected Return</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Ending Capital</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {initialPlan.growthProjections.map((proj) => (
                <tr key={proj.month} className="hover:bg-gray-700/30">
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{proj.month}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400 font-mono">{proj.startingCapital}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-green-400 font-mono">{proj.projectedReturn}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-white font-mono">{proj.endingCapital}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default InitialPlanView;
