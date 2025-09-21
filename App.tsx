import React, { useState, useCallback, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import PricingPage from './components/PricingPage';
import Sidebar from './components/Sidebar';
import AnalysisScreen from './components/AnalysisScreen';
import HistoryScreen from './components/HistoryScreen';
import ProfileScreen from './components/ProfileScreen';
import RecoveryScreen from './components/RecoveryScreen';
import AdminPanel from './components/AdminPanel';
import { AnalysisSession, User } from './types';
import * as authService from './services/authService';
import * as dataService from './services/dataService';

type AuthState = 'login' | 'register';
type AppPage = 'dashboard' | 'history' | 'profile' | 'billing' | 'recovery';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(authService.getCurrentUser());
  const [authState, setAuthState] = useState<AuthState>('login');
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [activeSession, setActiveSession] = useState<AnalysisSession | null>(null);
  
  useEffect(() => {
    if (currentUser) {
      const userSessions = dataService.getSessionsForUser(currentUser.id);
      setSessions(userSessions);
      
      // Check for Stripe redirect
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('payment') === 'success' && currentUser.subscriptionStatus !== 'Pro') {
        handleSubscriptionUpdate();
        // Clean the URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } else {
      setSessions([]);
      setActiveSession(null);
    }
  }, [currentUser]);

  const handleLogin = (email: string, password: string): boolean => {
    const user = authService.login(email, password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const handleRegister = (email: string, password: string): boolean => {
    const user = authService.register(email, password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const handleLogout = useCallback(() => {
    authService.logout();
    setCurrentUser(null);
    setCurrentPage('dashboard');
  }, []);
  
  const handleSubscriptionUpdate = useCallback(() => {
    if (!currentUser) return;
    const updatedUser = authService.updateSubscriptionStatus(currentUser.id, 'Pro');
    setCurrentUser(updatedUser);
    alert('Subscription successful! You are now a Pro member.');
    setCurrentPage('profile');
  }, [currentUser]);

  const handleAddSession = useCallback((session: AnalysisSession) => {
    if (!currentUser) return;
    const newSession = { ...session, userId: currentUser.id };
    dataService.saveSession(newSession);
    const userSessions = dataService.getSessionsForUser(currentUser.id);
    setSessions(userSessions);
    setActiveSession(newSession);
    setCurrentPage('dashboard');
  }, [currentUser]);

  const handleSelectSession = useCallback((sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setActiveSession(session);
      setCurrentPage('dashboard');
    }
  }, [sessions]);

  const handleStartNew = useCallback(() => {
    setActiveSession(null);
    setCurrentPage('dashboard');
  }, []);

  if (!currentUser) {
    if (authState === 'register') {
      return <RegisterPage onRegister={handleRegister} onNavigateToLogin={() => setAuthState('login')} />;
    }
    return <LoginPage onLogin={handleLogin} onNavigateToRegister={() => setAuthState('register')} />;
  }
  
  if (currentUser.role === 'admin') {
    return <AdminPanel user={currentUser} onLogout={handleLogout} />;
  }

  if (currentUser.subscriptionStatus === 'Free') {
    return <PricingPage user={currentUser} onSubscribeRedirect={handleSubscriptionUpdate} onLogout={handleLogout} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'history':
        return <HistoryScreen sessions={sessions} onSelectSession={handleSelectSession} onStartNew={handleStartNew} />;
      case 'profile':
        return <ProfileScreen user={currentUser} onManageSubscription={() => setCurrentPage('billing')} />;
      case 'billing':
        return <PricingPage user={currentUser} onSubscribeRedirect={handleSubscriptionUpdate} onLogout={handleLogout} isManaging={true} />;
      case 'recovery':
        return <RecoveryScreen user={currentUser} />;
      case 'dashboard':
      default:
        return <AnalysisScreen activeSession={activeSession} onSaveSession={handleAddSession} key={activeSession?.id || 'new'} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
      <Sidebar user={currentUser} currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />
      <div className="flex-1 overflow-y-auto">
        <header className="py-4 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
          <div className="container mx-auto px-4 lg:px-8">
            <h1 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
              AI Chart Pro
            </h1>
          </div>
        </header>
        <main className="container mx-auto p-4 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;