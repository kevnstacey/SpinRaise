
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Tablet, Monitor, RotateCcw, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { db } from '../services/db';
import { authService } from '../services/authService';
import { IS_FIREBASE_CONNECTED } from '../services/firebase';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();

  const handleReset = () => {
    if (IS_FIREBASE_CONNECTED) {
        alert("Reset not available in Live Production mode.");
        return;
    }
    if (window.confirm('Reset all app data to the default demo state? This clears all winners and custom prizes.')) {
        db.resetPrizesToDemo();
        alert('App reset successfully!');
        window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-4xl w-full">
        
        {/* Header */}
        <div className="text-center mb-16">
           <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-900 rounded-3xl shadow-2xl mb-6 transform rotate-3 hover:rotate-0 transition-transform duration-500">
               <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-pink-500 to-purple-600">S</span>
           </div>
           <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-4">SpinRaise <span className="text-pink-600">MVP</span></h1>
           <p className="text-xl text-slate-500 max-w-2xl mx-auto">
             A vertical "Price-is-Right" style fundraising platform. Select a view below to begin the demo.
           </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            
            {/* Admin Card */}
            <div className="group bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl hover:border-pink-200 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <LayoutDashboard size={120} />
                </div>
                <div className="relative z-10 flex flex-col h-full">
                    <div className="w-14 h-14 bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                        <LayoutDashboard size={28} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Admin Portal</h2>
                    <p className="text-slate-500 mb-8 flex-1">
                        Configure campaigns, manage prizes, view analytics, and verify winners.
                    </p>
                    <Link 
                        to={isAuthenticated ? "/admin" : "/login"} 
                        className="inline-flex items-center justify-center gap-2 w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all group-hover:translate-x-1"
                    >
                        {isAuthenticated ? 'Go to Dashboard' : 'Login'} <ArrowRight size={18} />
                    </Link>
                </div>
            </div>

            {/* Kiosk Card */}
            <div className="group bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl hover:border-blue-200 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Tablet size={120} />
                </div>
                <div className="relative z-10 flex flex-col h-full">
                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                        <Tablet size={28} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Kiosk Mode</h2>
                    <p className="text-slate-500 mb-8 flex-1">
                        The donor-facing tablet interface. Donation flow, spin wheel, and result screen.
                    </p>
                    <Link 
                        to="/kiosk" 
                        target="_blank"
                        className="inline-flex items-center justify-center gap-2 w-full py-4 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:border-blue-500 hover:text-blue-600 transition-all"
                    >
                        Launch Kiosk <ArrowRight size={18} />
                    </Link>
                </div>
            </div>

            {/* Projector Card */}
            <div className="group bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl hover:border-purple-200 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Monitor size={120} />
                </div>
                <div className="relative z-10 flex flex-col h-full">
                    <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                        <Monitor size={28} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Projector View</h2>
                    <p className="text-slate-500 mb-8 flex-1">
                        Big-screen display for live events. Shows leaderboard, QR code, and live feed.
                    </p>
                    <Link 
                        to="/projector" 
                        target="_blank"
                        className="inline-flex items-center justify-center gap-2 w-full py-4 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:border-purple-500 hover:text-purple-600 transition-all"
                    >
                        Launch Display <ArrowRight size={18} />
                    </Link>
                </div>
            </div>

        </div>

        {/* Footer Actions */}
        <div className="flex justify-center gap-6">
            {!IS_FIREBASE_CONNECTED && (
                <button 
                    onClick={handleReset}
                    className="flex items-center gap-2 px-6 py-3 text-slate-400 hover:text-red-500 transition-colors text-sm font-medium bg-white rounded-full shadow-sm hover:shadow-md border border-transparent hover:border-red-100"
                >
                    <RotateCcw size={16} /> Reset Demo Data
                </button>
            )}
             <div className="flex items-center gap-2 px-6 py-3 text-slate-400 text-sm font-medium bg-white rounded-full shadow-sm">
                <ShieldCheck size={16} className={IS_FIREBASE_CONNECTED ? "text-green-500" : "text-yellow-500"} /> 
                {IS_FIREBASE_CONNECTED ? "System Live (Firebase)" : "Demo Mode (Local)"}
            </div>
        </div>

        <div className="mt-12 text-center text-slate-300 text-xs">
            v0.1.0 MVP Build • Powered by Google AI Studio
        </div>

      </div>
    </div>
  );
};
