


import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminDashboard } from './pages/AdminDashboard';
import { KioskPage } from './pages/KioskPage';
import { ProjectorPage } from './pages/ProjectorPage';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { authService } from './services/authService';
import { ToastProvider } from './components/ToastSystem';
import { WifiOff } from 'lucide-react';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: React.PropsWithChildren<{}>) => {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const OfflineBanner = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    if (isOnline) return null;

    return (
        <div className="fixed top-0 left-0 w-full z-[100] bg-red-600 text-white text-center py-2 text-sm font-bold flex items-center justify-center gap-2 animate-fade-in-down">
            <WifiOff size={16} />
            You are currently offline. Changes may not be saved.
        </div>
    );
};

const App: React.FC = () => {
  return (
    <ToastProvider>
      <OfflineBanner />
      <HashRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="/kiosk" element={<KioskPage />} />
          <Route path="/projector" element={<ProjectorPage />} />
        </Routes>
      </HashRouter>
    </ToastProvider>
  );
};

export default App;
