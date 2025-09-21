import React from 'react';
import { User } from '../types';

interface ProfileScreenProps {
  user: User;
  onManageSubscription: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onManageSubscription }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">User Profile</h2>
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-8 max-w-2xl mx-auto">
        <div className="space-y-6">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-400 mb-1">Email</label>
            <p className="text-lg text-white">{user.email}</p>
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-400 mb-1">Subscription Plan</label>
            <p className={`text-lg font-semibold ${user.subscriptionStatus === 'Pro' ? 'text-teal-400' : 'text-yellow-400'}`}>
              {user.subscriptionStatus}
            </p>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-700">
            <button 
              onClick={onManageSubscription}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                Manage Subscription
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
