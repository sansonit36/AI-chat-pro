import React, { useState } from 'react';
import { User } from '../types';
import AdminSidebar from './admin/AdminSidebar';
import AdminDashboard from './admin/AdminDashboard';
import AdminUsers from './admin/AdminUsers';
import AdminSettings from './admin/AdminSettings';

type AdminPage = 'dashboard' | 'users' | 'settings';

interface AdminPanelProps {
    user: User;
    onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ user, onLogout }) => {
    const [currentPage, setCurrentPage] = useState<AdminPage>('dashboard');

    const renderPage = () => {
        switch (currentPage) {
            case 'users':
                return <AdminUsers />;
            case 'settings':
                return <AdminSettings />;
            case 'dashboard':
            default:
                return <AdminDashboard />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
            <AdminSidebar currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={onLogout} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="py-4 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700">
                    <div className="container mx-auto px-4 lg:px-8">
                        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-yellow-500">
                           Admin Panel
                        </h1>
                    </div>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900 p-4 lg:p-8">
                    <div className="container mx-auto">
                       {renderPage()}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminPanel;