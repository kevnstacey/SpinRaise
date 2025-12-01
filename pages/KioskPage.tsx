
import React, { useState, useEffect, useRef } from 'react';
import { VerticalWheel } from '../components/VerticalWheel';
import { db } from '../services/db';
import { mockCampaign as initialMockCampaign } from '../services/mockDatabase'; // fallback
import { generateRedemptionInstructions } from '../services/geminiService';
import { playWinSound, initAudio, toggleMute, getMuteState, playTickSound, playAirHorn, playApplause } from '../services/audioService';
import { SpinResult, Campaign, RecentWinner, Prize } from '../types';
import { Sparkles, Gift, Loader2, CreditCard, Heart, ArrowRight, Maximize2, Minimize2, Volume2, VolumeX, FileText, X, Keyboard, Crown, PauseCircle, Hand, HelpCircle } from 'lucide-react';
import { useToast } from '../components/ToastSystem';

// Declare canvas-confetti global type
declare global {
  interface Window {
    confetti: any;
  }
}

export const KioskPage: React.FC = () => {
  const [campaign, setCampaign] = useState<Campaign>(initialMockCampaign);
  const [step, setStep] = useState<'intro' | 'donation' | 'processing' | 'email' | 'spin' | 'result'>('intro');
  const [email, setEmail] = useState('');
  const [donationAmount, setDonationAmount] = useState<number>(0);
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [redemptionInstructions, setRedemptionInstructions] = useState<string>('');
  const [recentWinners, setRecentWinners] = useState<RecentWinner[]>([]);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(getMuteState());
  const { addToast } = useToast();
  
  // Terms State
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  
  // Cash Code State
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [bypassCode, setBypassCode] = useState('');
  
  // Attract Mode / Idle State
  const [isAttractMode, setIsAttractMode] = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const IDLE_TIMEOUT_MS = 60000; // 60 seconds

  const reset = () => {
    setStep('intro');
    setEmail('');
    setAcceptedTerms(false);
    setDonationAmount(0);
    setCurrentToken(null);
    setSpinResult(null);
    setIsSpinning(false);
    setRedemptionInstructions('');
    setBypassCode('');
  };

  // --- Idle Timer Logic ---
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    
    // Only set timer if not already in attract mode
    if (!isAttractMode) {
        idleTimerRef.current = setTimeout(() => {
            console.log("Idle timeout triggered, engaging Attract Mode...");
            setIsAttractMode(true);
            reset(); // Reset form state under the hood
        }, IDLE_TIMEOUT_MS);
    }
  };

  const handleUserActivity = () => {
      if (isAttractMode) {
          setIsAttractMode(false);
          resetIdleTimer();
      } else {
          resetIdleTimer();
      }
  };

  useEffect(() => {
    // Add event listeners for activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => window.addEventListener(event, handleUserActivity));
    
    // Initial start
    resetIdleTimer();

    return () => {
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        events.forEach(event => window.removeEventListener(event, handleUserActivity));
    };
  }, [isAttractMode, step]); 

  // Subscribe to updates for ticker AND campaign state (Pause/Resume, Branding changes)
  useEffect(() => {
    const fetchUpdates = async () => {
        const winners = await db.getRecentWinners();
        setRecentWinners(winners);
        
        const freshCampaign = await db.getCampaign(campaign.id);
        if (freshCampaign) setCampaign(freshCampaign);
        
        const freshPrizes = await db.getCampaignPrizes(campaign.id);
        setPrizes(freshPrizes);
    };
    
    fetchUpdates();
    
    // Subscribe instead of interval
    const unsubscribe = db.subscribeToUpdates(fetchUpdates);
    
    // Listen for remote reload
    const unsubscribeRemote = db.subscribeToRemoteEvents((event) => {
        if (event.type === 'reload') {
            window.location.reload();
        }
    });

    return () => {
        if (unsubscribe) unsubscribe();
        if (unsubscribeRemote) unsubscribeRemote();
    };
  }, [campaign.id]);
  
  // Keyboard shortcut for SPIN
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (step === 'spin' && !isSpinning && e.code === 'Space') {
              e.preventDefault();
              handleSpin();
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [step, isSpinning]);

  const handleStart = () => {
    initAudio(); // Unlock audio context
    setStep('donation');
  };
  
  const handleToggleMute = (e: React.MouseEvent) => {
      e.stopPropagation(); // Don't trigger idle reset logic unnecessarily if we just want to mute
      const muted = toggleMute();
      setIsMuted(muted);
      addToast(muted ? 'Sound Muted' : 'Sound Enabled', 'info', 1500);
  };
  
  const handleRequestHelp = (e: React.MouseEvent) => {
      e.stopPropagation();
      db.triggerRemoteEvent('help', 'Kiosk 1');
      addToast('Help request sent! Staff are on their way.', 'info', 5000);
  };
  
  const handleSelectDonation = (amount: number) => {
      setDonationAmount(amount);
      setStep('processing');
      // Simulate payment processing time
      setTimeout(() => {
          setStep('email');
      }, 1500);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
        addToast("Please agree to the Official Rules to continue.", 'warning');
        return;
    }
    
    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        addToast("Please enter a valid email address.", 'error');
        return;
    }

    if (email) {
      const token = await db.createSpinToken(email, campaign.id);
      setCurrentToken(token);
      setStep('spin');
    }
  };
  
  const handleCodeSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (db.validateBypassCode(bypassCode)) {
          setShowCodeModal(false);
          addToast('Code accepted! Payment skipped.', 'success');
          setStep('email'); // Go directly to email step
      } else {
          addToast('Invalid code. Please try again.', 'error');
          setBypassCode('');
      }
  };

  const handleSpin = async () => {
    if (!currentToken || isSpinning) return;

    setIsSpinning(true);
    
    // Call backend to determine winner immediately
    try {
        const result = await db.executeSpin(currentToken, campaign.id);
        
        // Set the result (Wheel component watches this to know where to land)
        setSpinResult(result);

        // While spinning, generate specific instructions
        generateRedemptionInstructions(result.prize.name).then(setRedemptionInstructions);
    } catch (e) {
        console.error(e);
        addToast("Error communicating with server", "error");
        setIsSpinning(false);
    }
  };
  
  const onWheelStop = () => {
    setIsSpinning(false);
    setStep('result');
    
    if (spinResult) {
        const rarity = db.getPrizeRarity(spinResult.prize.probabilityWeight);
        
        // Audio Logic
        if (rarity === 'legendary') {
            playAirHorn(); // Special FX
            setTimeout(() => playApplause(), 500); // Overlay applause
        } else if (rarity === 'epic') {
            playApplause();
        } else {
            playWinSound(campaign.soundTheme);
        }

        // Confetti Logic
        if (window.confetti) {
            const isJackpot = rarity === 'legendary';
            const duration = isJackpot ? 6000 : 3000;
            const end = Date.now() + duration;
            const brandColor = campaign.primaryColor;
            const shapes = campaign.confettiShape ? [campaign.confettiShape] : ['circle'];

            (function frame() {
            window.confetti({
                particleCount: isJackpot ? 12 : 7,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: isJackpot ? ['#FFD700', '#FFA500'] : [brandColor, '#fbbf24', '#ffffff'],
                shapes: shapes
            });
            window.confetti({
                particleCount: isJackpot ? 12 : 7,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: isJackpot ? ['#FFD700', '#FFA500'] : [brandColor, '#fbbf24', '#ffffff'],
                shapes: shapes
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
            }());
        }
    }
    
    // Update local winners list
    db.getRecentWinners().then(setRecentWinners);
  };

  const toggleFullscreen = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
      } else {
          document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
  };
  
  const isJackpot = spinResult ? db.getPrizeRarity(spinResult.prize.probabilityWeight) === 'legendary' : false;

  // --- RENDERS ---

  // Check if campaign is active (Paused state)
  if (!campaign.isActive) {
      return (
          <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center animate-fade-in-up">
               <div className="inline-flex items-center justify-center w-24 h-24 bg-slate-800 text-slate-400 rounded-full mb-6">
                   <PauseCircle size={48} />
               </div>
               <h1 className="text-4xl font-bold text-white mb-4">Event Paused</h1>
               <p className="text-slate-400 text-xl max-w-md">The spin wheel is currently paused. We will be back shortly!</p>
               <div className="mt-12 animate-pulse">
                   <div className="w-3 h-3 bg-slate-500 rounded-full inline-block mx-1"></div>
                   <div className="w-3 h-3 bg-slate-500 rounded-full inline-block mx-1 animation-delay-200"></div>
                   <div className="w-3 h-3 bg-slate-500 rounded-full inline-block mx-1 animation-delay-400"></div>
               </div>
          </div>
      );
  }
  
  // ATTRACT MODE SCREENSAVER
  if (isAttractMode) {
      return (
          <div 
            className="fixed inset-0 z-[100] bg-slate-900 cursor-pointer overflow-hidden" 
            onClick={() => setIsAttractMode(false)}
          >
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 opacity-90"></div>
              
              {/* Dynamic Blobs */}
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-600 rounded-full mix-blend-screen filter blur-[100px] opacity-30 animate-blob"></div>
              <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[100px] opacity-30 animate-blob animation-delay-2000"></div>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                  {campaign.logoUrl && (
                    <img 
                        src={campaign.logoUrl} 
                        alt="Logo" 
                        className="w-32 h-32 rounded-full border-4 border-white shadow-[0_0_50px_rgba(255,255,255,0.3)] mb-8 object-cover bg-white animate-bounce"
                    />
                  )}
                  
                  <h1 className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-500 to-purple-600 mb-4 tracking-tighter drop-shadow-lg">
                      WIN BIG!
                  </h1>
                  <p className="text-2xl md:text-3xl text-white font-light tracking-widest uppercase mb-12">
                      Support {campaign.name}
                  </p>
                  
                  <div className="animate-pulse flex flex-col items-center gap-4">
                      <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/20">
                          <Hand className="text-white w-10 h-10 animate-ping" />
                      </div>
                      <span className="text-white font-bold text-lg tracking-widest uppercase opacity-80">Touch Screen to Start</span>
                  </div>
              </div>
              
              {/* Floating Prizes Carousel (Simulated with CSS) */}
              <div className="absolute bottom-0 left-0 w-full py-8 overflow-hidden bg-black/30 backdrop-blur-md border-t border-white/10">
                  <div className="animate-marquee whitespace-nowrap flex gap-12 px-12">
                      {prizes.slice(0, 8).map((p, i) => (
                          <div key={i} className="flex items-center gap-4 text-white opacity-80">
                               <Gift size={24} style={{ color: p.color }} />
                               <span className="text-xl font-bold">{p.name}</span>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      );
  }

  if (step === 'intro') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Controls */}
        <div className="absolute top-4 right-4 z-50 flex gap-2">
             <button 
                onClick={handleToggleMute} 
                className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                title={isMuted ? "Unmute" : "Mute"}
            >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button 
                onClick={toggleFullscreen} 
                className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                title="Fullscreen"
            >
                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
            <button 
                onClick={handleRequestHelp} 
                className="text-slate-500 hover:text-yellow-400 p-2 rounded-full hover:bg-white/10 transition-colors"
                title="Request Help"
            >
                <HelpCircle size={20} />
            </button>
        </div>

        {/* Animated Background blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

        <div className="z-10 text-center max-w-2xl">
            {campaign.logoUrl && (
                <img src={campaign.logoUrl} alt="Logo" className="w-24 h-24 mx-auto mb-8 rounded-full border-4 border-white shadow-xl object-cover bg-white" />
            )}
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight">
              SPIN <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400" style={{ '--tw-gradient-to': campaign.primaryColor } as React.CSSProperties}>TO WIN</span>
            </h1>
            <p className="text-slate-300 text-xl md:text-2xl mb-10 font-light">
              Support <strong>{campaign.name}</strong>. Every spin wins a prize!
            </p>
            <button 
              onClick={handleStart}
              className="group relative inline-flex items-center justify-center px-12 py-6 text-2xl font-bold text-white transition-all duration-200 bg-gradient-to-r rounded-full hover:scale-105 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]"
              style={{ backgroundImage: `linear-gradient(to right, ${campaign.primaryColor}, #9333ea)` }}
            >
              Donate & Spin
              <Sparkles className="ml-3 w-6 h-6 animate-pulse" />
            </button>
            
            <div className="mt-8 text-xs text-slate-500">
                NO PURCHASE NECESSARY. See official rules for details.
            </div>
        </div>
        
        {/* Recent Winners Ticker */}
        {recentWinners.length > 0 && (
            <div className="absolute bottom-0 left-0 w-full bg-slate-950/80 backdrop-blur-md border-t border-slate-800 py-3 overflow-hidden z-20">
                <div className="animate-marquee whitespace-nowrap flex gap-12 text-slate-300 text-sm font-medium">
                    {recentWinners.concat(recentWinners).map((w, i) => (
                        <span key={i} className="flex items-center gap-2">
                             <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                             <span className="text-white font-bold">{w.email}</span> just won <span className="text-yellow-400">{w.prizeName}</span>!
                        </span>
                    ))}
                </div>
            </div>
        )}
      </div>
    );
  }

  // Donation step logic remains the same
  if (step === 'donation') {
      return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 animate-fade-in-up">
            
            {/* Cash Code Modal */}
            {showCodeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 animate-fade-in-up">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-900 text-lg">Enter Bypass Code</h3>
                            <button onClick={() => setShowCodeModal(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <form onSubmit={handleCodeSubmit}>
                            <input 
                                type="text" 
                                value={bypassCode}
                                onChange={e => setBypassCode(e.target.value)}
                                className="w-full text-center text-3xl font-mono tracking-widest border-2 border-slate-300 rounded-xl py-4 mb-6 focus:border-pink-500 focus:outline-none uppercase"
                                placeholder="000000"
                                maxLength={6}
                                autoFocus
                            />
                            <button type="submit" className="w-full py-3 bg-pink-600 text-white font-bold rounded-xl hover:bg-pink-700">
                                Verify & Continue
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <div className="w-full max-w-4xl relative">
                {/* Help Button Donation Screen */}
                <button 
                    onClick={handleRequestHelp} 
                    className="absolute top-0 right-0 text-slate-500 hover:text-yellow-400 p-2 rounded-full hover:bg-white/10 transition-colors"
                    title="Request Help"
                >
                    <HelpCircle size={24} />
                </button>

                <button onClick={() => setStep('intro')} className="text-slate-400 hover:text-white mb-8 flex items-center gap-2 transition-colors">← Back</button>
                <h2 className="text-4xl font-bold text-white mb-2 text-center">Make a Donation</h2>
                <p className="text-slate-400 text-center mb-12 text-lg">Select an amount to contribute to {campaign.name}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[campaign.spinPrice, 50, 100].map(amount => (
                        <button 
                            key={amount}
                            onClick={() => handleSelectDonation(amount)}
                            className="group relative overflow-hidden bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-pink-500 rounded-2xl p-8 text-center transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
                            style={{ borderColor: 'var(--tw-border-opacity) transparent' }}
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Heart size={64} className="text-white" />
                            </div>
                            <div className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Donate</div>
                            <div className="text-5xl font-black text-white mb-4 flex items-center justify-center">
                                <span className="text-2xl align-top mt-2 mr-1">$</span>{amount}
                            </div>
                            <div className="inline-flex items-center gap-2 font-bold text-white group-hover:text-pink-400 transition-colors">
                                Select <ArrowRight size={18} />
                            </div>
                        </button>
                    ))}
                </div>
                <div className="mt-8 flex justify-center items-center gap-8">
                    <button onClick={() => handleSelectDonation(10)} className="text-slate-500 hover:text-white underline decoration-slate-700 hover:decoration-white transition-all">
                        Donate Custom Amount
                    </button>
                    <div className="w-1 h-1 bg-slate-700 rounded-full"></div>
                    <button onClick={() => setShowCodeModal(true)} className="flex items-center gap-2 text-slate-400 hover:text-pink-400 transition-colors font-medium">
                        <Keyboard size={16} /> Have a Code?
                    </button>
                </div>
            </div>
        </div>
      );
  }
  
  // Processing step (mock)
  if (step === 'processing') {
      return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
            <div className="text-center animate-pulse">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-slate-800 rounded-full mb-6 relative">
                    <CreditCard className="text-white w-10 h-10 absolute z-10" />
                    <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-white rounded-full animate-spin"></div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Processing Donation...</h3>
                <p className="text-slate-400">Please wait while we secure your spin.</p>
                <div className="mt-4 text-3xl font-bold text-green-400">${donationAmount}.00</div>
            </div>
        </div>
      );
  }

  if (step === 'email') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 animate-fade-in-up">
        {/* Terms Modal */}
        {showTermsModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 animate-fade-in-up">
                <div className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-900">Official Rules</h3>
                        <button onClick={() => setShowTermsModal(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
                    </div>
                    <div className="p-6 overflow-y-auto whitespace-pre-wrap text-sm text-slate-600 leading-relaxed">
                        {campaign.termsAndConditions || "No rules configured."}
                    </div>
                    <div className="p-4 border-t border-slate-100 bg-slate-50">
                        <button 
                            onClick={() => {setAcceptedTerms(true); setShowTermsModal(false);}}
                            className="w-full py-3 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800"
                        >
                            I Agree
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 relative">
          <button 
                onClick={handleRequestHelp} 
                className="absolute top-4 right-4 text-slate-500 hover:text-yellow-400 p-2 rounded-full hover:bg-white/10 transition-colors"
                title="Request Help"
            >
                <HelpCircle size={20} />
            </button>
            
          <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✓</span>
              </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 text-center">Ready to Play!</h2>
          <p className="text-slate-400 text-center mb-8">Where should we send your prize?</p>
          <form onSubmit={handleEmailSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-4 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoFocus
              />
            </div>

            <div className="flex items-start gap-3">
                <input 
                    type="checkbox" 
                    id="terms"
                    checked={acceptedTerms}
                    onChange={e => setAcceptedTerms(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-slate-600 bg-slate-700 text-pink-600 focus:ring-pink-500 cursor-pointer"
                />
                <label htmlFor="terms" className="text-sm text-slate-400 cursor-pointer select-none">
                    I agree to the <button type="button" onClick={() => setShowTermsModal(true)} className="text-white underline hover:text-pink-400">Official Rules & Terms</button>.
                </label>
            </div>

            <button 
              type="submit"
              disabled={!acceptedTerms}
              className={`w-full py-4 text-xl font-bold text-white rounded-xl shadow-lg transition-all
                  ${acceptedTerms ? 'hover:opacity-90 hover:scale-[1.02]' : 'opacity-50 cursor-not-allowed'}
              `}
              style={acceptedTerms ? { backgroundColor: campaign.primaryColor } : { backgroundColor: '#475569' }}
            >
              Confirm & Spin
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Spin & Result Logic
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-y-auto">
       {/* Controls */}
        <div className="fixed top-4 right-4 z-50 flex gap-2">
             <button 
                onClick={handleToggleMute} 
                className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors bg-slate-900/50 backdrop-blur-sm"
                title={isMuted ? "Unmute" : "Mute"}
            >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button 
                onClick={toggleFullscreen} 
                className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors bg-slate-900/50 backdrop-blur-sm"
                title="Fullscreen"
            >
                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
            <button 
                onClick={handleRequestHelp} 
                className="text-slate-500 hover:text-yellow-400 p-2 rounded-full hover:bg-white/10 transition-colors bg-slate-900/50 backdrop-blur-sm"
                title="Request Help"
            >
                <HelpCircle size={20} />
            </button>
        </div>

       <div className="w-full max-w-xl relative z-10 flex flex-col items-center">
         {step === 'spin' && !isSpinning && (
            <div className="text-center mb-4 animate-bounce">
               <h2 className="text-2xl font-bold text-white">Ready to Spin!</h2>
               <p className="text-slate-400">Tap button or press Spacebar</p>
            </div>
         )}
         
         {/* Wheel Container */}
         <div className="mb-6 w-full">
           <VerticalWheel 
             prizes={prizes} 
             isSpinning={isSpinning}
             winningPrize={spinResult?.prize || null}
             onSpinComplete={onWheelStop}
             primaryColor={campaign.primaryColor}
             spinDuration={campaign.spinDuration || 8}
             soundTheme={campaign.soundTheme}
           />
         </div>

         {step === 'spin' && (
           <button 
             onClick={handleSpin}
             disabled={isSpinning}
             className={`w-full max-w-md py-6 text-3xl font-black uppercase tracking-widest rounded-2xl shadow-[0_10px_0_rgba(0,0,0,0.3)] active:shadow-none active:translate-y-[10px] transition-all
               ${isSpinning ? 'bg-slate-700 text-slate-500 cursor-not-allowed shadow-none translate-y-[10px]' : 'text-slate-900 hover:brightness-110'}
             `}
             style={!isSpinning ? { backgroundImage: 'linear-gradient(to bottom, #facc15, #ca8a04)' } : {}}
           >
             {isSpinning ? 'Good Luck...' : 'SPIN THE WHEEL!'}
           </button>
         )}

         {step === 'result' && spinResult && (
           <div className={`bg-white rounded-2xl p-8 text-center shadow-2xl animate-fade-in-up w-full max-w-md border-4 relative ${isJackpot ? 'ring-8 ring-yellow-400 ring-opacity-50 border-yellow-400' : ''}`} style={{ borderColor: isJackpot ? '#facc15' : campaign.primaryColor }}>
             <div className="absolute -top-10 left-1/2 -translate-x-1/2 inline-flex items-center justify-center w-20 h-20 rounded-full border-4 border-white shadow-md animate-bounce" style={{ backgroundColor: isJackpot ? '#facc15' : '#dcfce7', color: isJackpot ? '#713f12' : '#16a34a' }}>
               {isJackpot ? <Crown size={40} /> : <Gift size={40} />}
             </div>
             
             {isJackpot && (
                <div className="absolute -top-24 left-1/2 -translate-x-1/2 text-5xl font-black text-yellow-400 drop-shadow-[0_4px_0_rgba(0,0,0,0.5)] tracking-widest animate-pulse whitespace-nowrap">
                    JACKPOT!
                </div>
             )}

             <div className="mt-8">
                <h2 className="text-4xl font-black text-slate-900 mb-2">{isJackpot ? 'LEGENDARY WIN!' : 'YOU WON!'}</h2>
                <div className="text-2xl font-bold mb-4" style={{ color: isJackpot ? '#ca8a04' : campaign.primaryColor }}>{spinResult.prize.name}</div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-100 p-3 rounded-xl border border-slate-200 flex flex-col justify-center">
                        <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-1">Code</div>
                        <div className="font-mono text-xl font-bold text-slate-800 tracking-tight">{spinResult.redemptionCode}</div>
                    </div>
                    <div className="bg-white border-2 border-slate-100 rounded-xl p-1 flex items-center justify-center">
                         <img 
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(spinResult.redemptionCode)}`} 
                            alt="Redeem QR"
                            className="w-16 h-16" 
                        />
                    </div>
                </div>

                <div className="text-left bg-blue-50 p-4 rounded-xl text-sm text-blue-800 mb-6">
                  <strong>How to claim:</strong>
                  {redemptionInstructions ? (
                    <div className="mt-2 whitespace-pre-line text-blue-700">{redemptionInstructions}</div>
                  ) : (
                      <div className="flex items-center gap-2 mt-2"><Loader2 className="animate-spin w-4 h-4"/> Loading instructions...</div>
                  )}
                </div>

                <button onClick={reset} className="text-slate-400 hover:text-slate-600 underline font-medium">Start New Spin</button>
                
                <div className="mt-4 text-xs text-slate-300">Screen will reset automatically in 60s</div>
             </div>
           </div>
         )}
       </div>
    </div>
  );
};
