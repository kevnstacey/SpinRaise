
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/db';
import { mockCampaign } from '../services/mockDatabase'; // fallback defaults
import { playNotificationSound, playApplause, playDrumroll, playAirHorn, initAudio } from '../services/audioService';
import { Trophy, Gift, TrendingUp, Sparkles, Maximize2, Minimize2, Megaphone, Crown, Flame, AlertCircle } from 'lucide-react';
import { Prize, RecentWinner } from '../types';

// Declare canvas-confetti global type
declare global {
  interface Window {
    confetti: any;
  }
}

export const ProjectorPage: React.FC = () => {
  const [winners, setWinners] = useState<RecentWinner[]>([]);
  const [totalRaised, setTotalRaised] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const [scarcePrizes, setScarcePrizes] = useState<Prize[]>([]);
  const [showQR, setShowQR] = useState(true);
  const [campaign, setCampaign] = useState(mockCampaign);
  
  // Track previous winners length to trigger effects
  const prevWinnersLengthRef = useRef(0);

  // Subscribe to real-time updates & remote events
  useEffect(() => {
    // Request audio unlock on mount
    const unlockAudio = () => initAudio();
    window.addEventListener('click', unlockAudio);

    const fetchData = async () => {
        const freshWinners = await db.getRecentWinners();
        const freshCampaign = await db.getCampaign(mockCampaign.id);
        const prizes = await db.getCampaignPrizes(mockCampaign.id);
        
        if (freshCampaign) setCampaign(freshCampaign);

        // Detect new winner
        if (freshWinners.length > prevWinnersLengthRef.current && prevWinnersLengthRef.current > 0) {
             const newest = freshWinners[0];
             const prizeMatch = prizes.find(p => p.name === newest.prizeName);
             const isJackpot = prizeMatch ? db.getPrizeRarity(prizeMatch.probabilityWeight) === 'legendary' : false;

             if (isJackpot) {
                 playAirHorn();
             } else {
                 playNotificationSound();
             }
             fireConfetti();
        }
        prevWinnersLengthRef.current = freshWinners.length;

        setWinners(freshWinners.slice(0, 8)); // Top 8 most recent
        
        const spins = prizes.reduce((sum, p) => sum + p.awardedCount, 0);
        setTotalRaised(spins * (freshCampaign?.spinPrice || 20));

        // Update scarce prizes
        setScarcePrizes(db.getScarcePrizes(mockCampaign.id));
    };

    fetchData(); // Initial load
    
    // Subscriptions
    const unsubscribeData = db.subscribeToUpdates(fetchData);
    
    const unsubscribeRemote = db.subscribeToRemoteEvents((event) => {
        console.log("Remote Event Received:", event);
        if (event.type === 'confetti') {
            fireConfetti();
        } else if (event.type === 'applause') {
            playApplause();
            fireConfetti();
        } else if (event.type === 'drumroll') {
            playDrumroll();
        } else if (event.type === 'airhorn') {
            playAirHorn();
        } else if (event.type === 'announcement' && event.payload) {
            setAnnouncement(event.payload);
            playNotificationSound();
            // Auto hide after 10s
            setTimeout(() => setAnnouncement(null), 10000);
        } else if (event.type === 'clear') {
            setAnnouncement(null);
        } else if (event.type === 'reload') {
            window.location.reload();
        }
    });
    
    // Cycle QR and Scarce Prizes
    const cycleInterval = setInterval(() => {
        setShowQR(prev => !prev);
    }, 10000); // 10 seconds per view

    return () => {
        if (unsubscribeData) unsubscribeData();
        if (unsubscribeRemote) unsubscribeRemote();
        window.removeEventListener('click', unlockAudio);
        clearInterval(cycleInterval);
    };
  }, []);

  const fireConfetti = () => {
    if (window.confetti) {
        const shapes = campaign.confettiShape ? [campaign.confettiShape] : ['circle'];
        window.confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: [campaign.primaryColor, '#fbbf24', '#ffffff'],
            shapes: shapes
        });
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const kioskUrl = window.location.href.replace('/projector', '/kiosk');
  
  // Decide what to show on left side
  const showScarcityWidget = !showQR && scarcePrizes.length > 0;

  // Use state campaign instead of mock
  const displayCampaign = campaign;

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden font-sans relative flex flex-col">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden z-0">
             <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
             <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        </div>

        {/* Announcement Overlay */}
        {announcement && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in-up">
                <div className="bg-white text-slate-900 p-12 rounded-3xl max-w-4xl text-center shadow-2xl border-8" style={{ borderColor: displayCampaign.primaryColor }}>
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-yellow-400 text-yellow-900 rounded-full mb-8 animate-bounce shadow-lg">
                        <Megaphone size={48} />
                    </div>
                    <h2 className="text-6xl font-black mb-6 uppercase tracking-tight">{announcement}</h2>
                    <p className="text-2xl text-slate-500 font-medium">Attention please</p>
                </div>
            </div>
        )}

        {/* Controls */}
        <div className="absolute top-4 right-4 z-50 opacity-0 hover:opacity-100 transition-opacity">
            <button onClick={toggleFullscreen} className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white/50 hover:text-white">
                {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
            </button>
        </div>

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between px-12 py-8 border-b border-white/10 bg-slate-900/50 backdrop-blur-md">
            <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white rounded-2xl p-1 shadow-lg">
                    {displayCampaign.logoUrl ? (
                         <img src={displayCampaign.logoUrl} className="w-full h-full object-cover rounded-xl" alt="Logo"/>
                    ) : (
                         <div className="w-full h-full bg-slate-200 rounded-xl flex items-center justify-center text-slate-400 font-bold text-2xl">Logo</div>
                    )}
                </div>
                <div>
                    <h1 className="text-4xl font-black tracking-tight">{displayCampaign.name}</h1>
                    <div className="text-xl text-slate-300 font-light flex items-center gap-2">
                        <Sparkles className="text-yellow-400 w-5 h-5" /> Live Fundraising Event
                    </div>
                </div>
            </div>
            
            <div className="text-right">
                <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Raised</div>
                <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600 flex items-center gap-2">
                    ${totalRaised.toLocaleString()}
                </div>
            </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10 flex-1 flex p-12 gap-12">
            {/* Left: CTA & QR */}
            <div className="w-1/3 flex flex-col justify-center">
                {showScarcityWidget ? (
                     <div className="bg-red-900/40 border-4 border-red-500 p-8 rounded-3xl shadow-[0_0_60px_-15px_rgba(239,68,68,0.5)] animate-fade-in-up">
                         <div className="flex items-center gap-3 text-red-500 mb-6 border-b border-red-500/30 pb-4">
                             <Flame size={40} className="animate-pulse" />
                             <h2 className="text-4xl font-black uppercase tracking-tight text-white">Hot Prizes</h2>
                         </div>
                         <div className="space-y-4">
                             {scarcePrizes.slice(0, 3).map(p => (
                                 <div key={p.id} className="bg-red-500/10 rounded-xl p-4 border border-red-500/20">
                                     <div className="text-xl font-bold text-white mb-1">{p.name}</div>
                                     <div className="flex justify-between items-center">
                                          <div className="text-red-400 text-sm uppercase font-bold tracking-wider">Running Low</div>
                                          <div className="bg-red-600 text-white font-bold px-3 py-1 rounded-full text-sm animate-pulse">
                                              Only {(p.maxQuantity || 0) - p.awardedCount} Left!
                                          </div>
                                     </div>
                                 </div>
                             ))}
                         </div>
                         <div className="mt-6 text-center text-red-300 font-medium">
                             Spin now before they're gone!
                         </div>
                     </div>
                ) : (
                    <div className="bg-white p-6 rounded-3xl shadow-[0_0_60px_-15px_rgba(255,255,255,0.3)] transform rotate-1 transition-transform duration-500 hover:rotate-0 animate-fade-in-down">
                         <div className="bg-slate-900 rounded-2xl overflow-hidden border-4 border-slate-100 relative">
                            <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(kioskUrl)}`} 
                                alt="Scan to Play" 
                                className="w-full h-auto"
                            />
                         </div>
                         <div className="text-center mt-6">
                             <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter mb-2">Scan to Win</h2>
                             <p className="text-xl font-medium text-slate-500">Donate & Spin on your phone!</p>
                         </div>
                    </div>
                )}
            </div>

            {/* Right: Winners Feed */}
            <div className="w-2/3 flex flex-col">
                <div className="flex items-center gap-4 mb-8">
                     <Trophy className="text-yellow-400 w-10 h-10" />
                     <h2 className="text-4xl font-bold text-white">Recent Winners</h2>
                </div>
                
                <div className="flex-1 relative">
                    <div className="space-y-4">
                        {winners.length === 0 ? (
                            <div className="text-slate-500 text-2xl italic">Waiting for the first winner...</div>
                        ) : (
                            winners.map((winner, idx) => {
                                // Rarity Lookup not available here directly without full prize list, 
                                // but we can infer based on our subscription logic or simplify visual for demo
                                const isJackpot = false; // Simplified for Projector view without deep prize fetch
                                
                                return (
                                    <div 
                                        key={`${winner.email}-${winner.timestamp}`}
                                        className={`flex items-center gap-6 p-6 rounded-2xl animate-fade-in-down border transition-all
                                            ${isJackpot ? 'bg-gradient-to-r from-yellow-900/40 to-yellow-600/20 border-yellow-500/50 shadow-[0_0_30px_-5px_rgba(250,204,21,0.3)]' : 'bg-slate-800/50 backdrop-blur-sm border-white/5'}
                                        `}
                                        style={{ animationDelay: `${idx * 100}ms` }}
                                    >
                                        <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl shadow-inner text-white relative overflow-hidden
                                            ${isJackpot ? 'bg-yellow-500 text-yellow-900' : (idx === 0 ? 'bg-amber-400 text-amber-900' : 'bg-slate-700')}
                                        `}>
                                            {isJackpot ? <Crown size={32} /> : (idx === 0 ? <Trophy size={28} /> : <Gift size={28} />)}
                                            {isJackpot && <div className="absolute inset-0 bg-white/30 animate-pulse"></div>}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-baseline gap-3 mb-1">
                                                <span className="text-2xl font-bold text-white">{winner.email}</span>
                                                <span className="text-slate-400 text-sm">just won</span>
                                            </div>
                                            <div className={`text-3xl font-bold flex items-center gap-2 ${isJackpot ? 'text-yellow-400 drop-shadow-md' : ''}`} style={{ color: isJackpot ? '#facc15' : displayCampaign.primaryColor }}>
                                                {winner.prizeName}
                                            </div>
                                        </div>
                                        <div className="text-slate-500 font-mono text-sm">
                                            {Math.floor((Date.now() - winner.timestamp) / 60000)}m ago
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </main>
        
        {/* Ticker Footer */}
        <div className="bg-yellow-400 text-yellow-950 font-bold py-3 overflow-hidden whitespace-nowrap z-20">
             <div className="animate-marquee inline-flex gap-16 text-xl uppercase tracking-widest">
                 {[1,2,3,4].map(i => (
                     <span key={i} className="flex items-center gap-4">
                        <Sparkles size={20} /> Every spin guarantees a prize! <span className="w-2 h-2 rounded-full bg-black/20"></span> Support {displayCampaign.name} <Sparkles size={20} />
                     </span>
                 ))}
             </div>
        </div>
    </div>
  );
};
