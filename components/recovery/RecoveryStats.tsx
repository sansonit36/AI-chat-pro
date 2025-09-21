import React from 'react';
import { RecoveryJourney } from '../../types';

interface RecoveryStatsProps {
  journey: RecoveryJourney;
}

const StatCard: React.FC<{ title: string; value: string; colorClass?: string; }> = ({ title, value, colorClass = 'text-white' }) => (
    <div className="bg-gray-800/50 p-4 rounded-lg">
        <h3 className="text-sm font-medium text-gray-400">{title}</h3>
        <p className={`mt-1 text-2xl font-semibold ${colorClass}`}>{value}</p>
    </div>
);

const RecoveryStats: React.FC<RecoveryStatsProps> = ({ journey }) => {
    const { planInput, dailyLogs } = journey;
    const totalPnl = dailyLogs.reduce((acc, log) => acc + log.pnl, 0);
    const lossToRecover = planInput.initialCapital - planInput.currentCapital;
    const currentCapital = planInput.currentCapital + totalPnl;
    const pnlColor = totalPnl >= 0 ? 'text-green-400' : 'text-red-400';

    let recoveredPercent = 0;
    if (lossToRecover > 0 && totalPnl > 0) {
        recoveredPercent = Math.min((totalPnl / lossToRecover) * 100, 100);
    }
    
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard 
                title="Current Capital" 
                value={`$${currentCapital.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}
            />
            <StatCard 
                title="P/L Since Plan Start" 
                value={`${totalPnl >= 0 ? '+' : ''}$${totalPnl.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} 
                colorClass={pnlColor}
            />
             <StatCard 
                title="Loss to Recover" 
                value={`$${lossToRecover.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}
            />
            <StatCard 
                title="% of Loss Recovered" 
                value={`${recoveredPercent.toFixed(1)}%`}
                colorClass="text-teal-400"
            />
        </div>
    );
};

export default RecoveryStats;