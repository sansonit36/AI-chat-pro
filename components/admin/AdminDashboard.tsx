import React, { useState, useEffect } from 'react';
import * as authService from '../../services/authService';
import * as dataService from '../../services/dataService';
import { User } from '../../types';

const StatCard: React.FC<{ title: string; value: number | string; }> = ({ title, value }) => (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
        <h3 className="text-sm font-medium text-gray-400">{title}</h3>
        <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
    </div>
);


const AdminDashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [recoveryJourneyCount, setRecoveryJourneyCount] = useState(0);

    useEffect(() => {
        setUsers(authService.getAllUsers());
        setRecoveryJourneyCount(dataService.getAllRecoveryJourneys().length);
    }, []);

    const proUsers = users.filter(u => u.subscriptionStatus === 'Pro').length;
    const freeUsers = users.length - proUsers;

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-6">Admin Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={users.length} />
                <StatCard title="Pro Subscribers" value={proUsers} />
                <StatCard title="Free Users" value={freeUsers} />
                <StatCard title="Active Recovery Journeys" value={recoveryJourneyCount} />
            </div>
        </div>
    );
};

export default AdminDashboard;