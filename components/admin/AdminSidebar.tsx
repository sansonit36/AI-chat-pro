import React from 'react';
import { ChartBarIcon } from '../icons/ChartBarIcon';
import { UsersIcon } from '../icons/UsersIcon';
import { Cog6ToothIcon } from '../icons/Cog6ToothIcon';
import { ArrowLeftOnRectangleIcon } from '../icons/ArrowLeftOnRectangleIcon';

type Page = 'dashboard' | 'users' | 'settings';

interface AdminSidebarProps {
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
          isActive ? 'text-red-400' : 'text-gray-400 group-hover:text-red-400'
        }`}
      />
      <span className="ml-3">{label}</span>
    </button>
  </li>
);

const AdminSidebar: React.FC<AdminSidebarProps> = ({ currentPage, setCurrentPage, onLogout }) => {
  return (
    <aside className="w-64" aria-label="Admin Sidebar">
      <div className="flex flex-col h-full overflow-y-auto bg-gray-800 border-r border-gray-700 px-3 py-4">
        <div className="mb-4 px-2">
           <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-yellow-500">
            AI Chart Pro
          </h2>
          <p className="text-xs text-red-400 font-semibold tracking-wider uppercase">Admin</p>
        </div>
        <ul className="space-y-2 flex-grow">
          <NavItem
            icon={ChartBarIcon}
            label="Dashboard"
            isActive={currentPage === 'dashboard'}
            onClick={() => setCurrentPage('dashboard')}
          />
          <NavItem
            icon={UsersIcon}
            label="Users"
            isActive={currentPage === 'users'}
            onClick={() => setCurrentPage('users')}
          />
           <NavItem
            icon={Cog6ToothIcon}
            label="Settings"
            isActive={currentPage === 'settings'}
            onClick={() => setCurrentPage('settings')}
          />
        </ul>
        <div className="pt-2 mt-2 border-t border-gray-700">
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); window.location.reload(); }}
            className="flex items-center p-2 w-full text-base font-normal text-gray-400 rounded-lg hover:bg-gray-700 hover:text-white group mb-2"
          >
            <span className="ml-3">Exit Admin View</span>
          </a>
          <button
            onClick={onLogout}
            className="flex items-center p-2 w-full text-base font-normal text-gray-400 rounded-lg hover:bg-gray-700 hover:text-white group"
          >
            <ArrowLeftOnRectangleIcon className="w-6 h-6 text-gray-400 group-hover:text-red-400 transition-colors" />
            <span className="ml-3">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;