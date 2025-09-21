import React, { useState, useEffect, useCallback } from 'react';
import * as authService from '../../services/authService';
import { User, SubscriptionStatus, UserRole } from '../../types';

const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    
    const fetchUsers = useCallback(() => {
        setUsers(authService.getAllUsers());
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleSubscriptionChange = (userId: string, status: SubscriptionStatus) => {
        authService.updateUser(userId, { subscriptionStatus: status });
        fetchUsers(); // Refresh the list
    };
    
    const handleRoleChange = (userId: string, role: UserRole) => {
        authService.updateUser(userId, { role: role });
        fetchUsers(); // Refresh the list
    };

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
            <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Subscription</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Role</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User ID</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <select 
                                        value={user.subscriptionStatus}
                                        onChange={(e) => handleSubscriptionChange(user.id, e.target.value as SubscriptionStatus)}
                                        className="bg-gray-700 border border-gray-600 rounded-md p-1 text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                                        disabled={user.role === 'admin'}
                                    >
                                        <option value="Free">Free</option>
                                        <option value="Pro">Pro</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                     <select 
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                                        className="bg-gray-700 border border-gray-600 rounded-md p-1 text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                                        disabled={user.role === 'admin'}
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-mono">{user.id}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;