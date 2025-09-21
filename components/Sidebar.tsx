import React from 'react';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { ClockIcon } from './icons/ClockIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';
import { ArrowLeftOnRectangleIcon } from './icons/ArrowLeftOnRectangleIcon';
import { CreditCardIcon } from './icons/CreditCardIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { DocumentChartBarIcon } from './icons/DocumentChartBarIcon';
import { User } from '../types';

type Page = 'dashboard' | 'history' | 'profile' | 'billing' | 'recovery';

interface SidebarProps {
  user: User;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  onLogout: () => void;
}

const NavItem: React.FC<{
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon: Icon, label, isActive, onClick }) => (
  <li>
    <button
      onClick={onClick}
      className={`flex items-center p-2 w-full text-base font-normal rounded-lg transition duration-75 group ${
        isActive
          ? 'bg-gray-700 text-white'
          : 'text-gray-400 hover:bg-gray-700 hover:text-white'
      }`}
    >
      <Icon
        className={`w-6 h-6 transition duration-75 ${
          isActive ? 'text-teal-400' : 'text-gray-400 group-hover:text-teal-400'
        }`}
      />
      <span className="ml-3">{label}</span>
    </button>
  </li>
);

const Sidebar: React.FC<SidebarProps> = ({ user, currentPage, setCurrentPage, onLogout }) => {
  return (
    <aside className="w-64" aria-label="Sidebar">
      <div className="flex flex-col h-full overflow-y-auto bg-gray-800 border-r border-gray-700 px-3 py-4">
        <div className="mb-4 px-2">
           <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
            AI Chart Pro
          </h2>
        </div>
        <ul className="space-y-2 flex-grow">
          <NavItem
            icon={ChartBarIcon}
            label="Dashboard"
            isActive={currentPage === 'dashboard'}
            onClick={() => setCurrentPage('dashboard')}
          />
          <NavItem
            icon={ClockIcon}
            label="History"
            isActive={currentPage === 'history'}
            onClick={() => setCurrentPage('history')}
          />
          <NavItem
            icon={DocumentChartBarIcon}
            label="Recovery Plan"
            isActive={currentPage === 'recovery'}
            onClick={() => setCurrentPage('recovery')}
          />
           <NavItem
            icon={CreditCardIcon}
            label="Billing"
            isActive={currentPage === 'billing'}
            onClick={() => setCurrentPage('billing')}
          />
          <NavItem
            icon={UserCircleIcon}
            label="Profile"
            isActive={currentPage === 'profile'}
            onClick={() => setCurrentPage('profile')}
          />
        </ul>
        <div className="pt-2 mt-auto">
           {user.role === 'admin' && (
              <div className="pt-2 mb-2 border-t border-gray-700">
                 <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); window.location.reload(); }} // Simple way to switch to admin view
                    className="flex items-center p-2 w-full text-base font-normal text-gray-400 rounded-lg hover:bg-gray-700 hover:text-white group"
                 >
                    <ShieldCheckIcon className="w-6 h-6 text-gray-400 group-hover:text-teal-400 transition-colors" />
                    <span className="ml-3">Admin Panel</span>
                 </a>
              </div>
            )}
          <div className="border-t border-gray-700 pt-2">
            <button
              onClick={onLogout}
              className="flex items-center p-2 w-full text-base font-normal text-gray-400 rounded-lg hover:bg-gray-700 hover:text-white group"
            >
              <ArrowLeftOnRectangleIcon className="w-6 h-6 text-gray-400 group-hover:text-red-400 transition-colors" />
              <span className="ml-3">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;