
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { Lock, ArrowRight, AlertCircle, Shield } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (authService.login(password)) {
      navigate('/admin');
    } else {
      setError('Invalid password.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 p-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-pink-600 rounded-xl text-white font-bold text-2xl shadow-lg mb-4">
            S
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SpinRaise Admin</h1>
          <p className="text-slate-400 text-sm mt-1">Please log in to manage your campaign.</p>
        </div>

        {/* Form */}
        <div className="p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className={`block w-full pl-10 pr-3 py-3 border ${error ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-pink-500'} rounded-xl focus:outline-none focus:ring-2 transition-all`}
                  placeholder="Enter password"
                  autoFocus
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 mt-2 text-sm text-red-600 animate-fade-in-down">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg hover:shadow-xl transform active:scale-95"
            >
              Access Dashboard
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="mt-8 border-t border-slate-100 pt-6 space-y-3">
             <div className="flex items-center justify-between text-xs text-slate-500">
               <span>Nonprofit Admin:</span>
               <span className="font-mono bg-slate-100 px-2 py-1 rounded text-slate-700 select-all">admin</span>
             </div>
             <div className="flex items-center justify-between text-xs text-slate-500">
               <span className="flex items-center gap-1"><Shield size={10}/> Platform Owner:</span>
               <span className="font-mono bg-slate-100 px-2 py-1 rounded text-slate-700 select-all">super</span>
             </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 text-center">
        <a href="#/kiosk" className="text-slate-500 hover:text-pink-600 text-sm font-medium transition-colors">
          Go to Kiosk Mode (Donor View) &rarr;
        </a>
      </div>
    </div>
  );
};
