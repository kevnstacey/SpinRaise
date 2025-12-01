
import React, { useEffect, useRef, useMemo } from 'react';
import { Prize, SoundTheme } from '../types';
import { playTickSound } from '../services/audioService';
import { getPrizeRarity } from '../services/mockDatabase';
import { Star, Crown, Lock } from 'lucide-react';

interface VerticalWheelProps {
  prizes: Prize[];
  winningPrize: Prize | null;
  isSpinning: boolean;
  onSpinComplete: () => void;
  primaryColor: string;
  spinDuration?: number; // Optional spin duration in seconds
  soundTheme?: SoundTheme;
}

const ITEM_HEIGHT = 140; 
const VISIBLE_ITEMS = 5; 
const REPEAT_COUNT = 50; 

export const VerticalWheel: React.FC<VerticalWheelProps> = ({ 
  prizes, 
  winningPrize, 
  isSpinning, 
  onSpinComplete,
  primaryColor,
  spinDuration = 8, // Default to 8s
  soundTheme = 'classic'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastTickRef = useRef<number>(0);
  
  // Optimized list generation
  const displayPrizes = useMemo(() => {
    if (prizes.length === 0) return [];
    // Creating a very large flat array
    return new Array(REPEAT_COUNT).fill(prizes).flat();
  }, [prizes]);

  useEffect(() => {
    if (isSpinning && winningPrize && prizes.length > 0) {
      const winnerIndexBase = prizes.findIndex(p => p.id === winningPrize.id);
      
      // Target a set deep in the repetition list (e.g. 45th iteration)
      const targetSetIndex = REPEAT_COUNT - 5; 
      const finalIndex = (targetSetIndex * prizes.length) + winnerIndexBase;

      const viewportHeight = ITEM_HEIGHT * VISIBLE_ITEMS;
      const viewportCenter = viewportHeight / 2;
      
      const itemTop = finalIndex * ITEM_HEIGHT;
      const itemCenter = itemTop + (ITEM_HEIGHT / 2);
      
      const translatePx = itemCenter - viewportCenter;

      const durationMs = spinDuration * 1000;

      if (containerRef.current) {
          // Reset momentarily
          containerRef.current.style.transition = 'none';
          containerRef.current.style.transform = `translateY(0px)`;
          
          // Force reflow
          void containerRef.current.offsetHeight; 

          // Animate with custom duration
          containerRef.current.style.transition = `transform ${spinDuration}s cubic-bezier(0.12, 0.8, 0.05, 1.0)`; 
          containerRef.current.style.transform = `translateY(-${translatePx}px)`;
      }

      // Audio Ticker Logic using requestAnimationFrame
      let animationFrameId: number;
      const startTime = performance.now();
      lastTickRef.current = 0;

      const checkTicks = () => {
         if (!containerRef.current) return;
         
         // Get current transform value safely
         let currentY = 0;
         
         try {
             const style = window.getComputedStyle(containerRef.current);
             if (style && style.transform && style.transform !== 'none') {
                 // Try standard DOMMatrix first, fallback to WebKitCSSMatrix
                 try {
                     const matrix = new DOMMatrix(style.transform);
                     currentY = Math.abs(matrix.m42);
                 } catch (e) {
                     try {
                        const matrix = new WebKitCSSMatrix(style.transform);
                        currentY = Math.abs(matrix.m42);
                     } catch (e2) {
                         // Fallback parsing if matrix classes unavailable
                         const match = style.transform.match(/matrix.*\((.+)\)/);
                         if (match) {
                             const values = match[1].split(', ');
                             if (values[5]) {
                                currentY = Math.abs(parseFloat(values[5]));
                             }
                         }
                     }
                 }
             }
         } catch(e) {
             // Ignore parsing errors, just don't play sound
         }
         
         // Calculate which item index is currently passing the center
         const centerPoint = currentY + (ITEM_HEIGHT * VISIBLE_ITEMS / 2);
         const currentItemIndex = Math.floor(centerPoint / ITEM_HEIGHT);

         if (currentItemIndex > lastTickRef.current) {
             playTickSound(soundTheme as SoundTheme);
             lastTickRef.current = currentItemIndex;
         }

         if (performance.now() - startTime < durationMs) {
             animationFrameId = requestAnimationFrame(checkTicks);
         }
      };
      
      animationFrameId = requestAnimationFrame(checkTicks);

      const timer = setTimeout(() => {
        cancelAnimationFrame(animationFrameId);
        onSpinComplete();
      }, durationMs + 200); // Small buffer

      return () => {
        clearTimeout(timer);
        cancelAnimationFrame(animationFrameId);
      };
    } else if (!isSpinning && !winningPrize) {
      // Reset
      if (containerRef.current) {
        containerRef.current.style.transition = 'none';
        containerRef.current.style.transform = 'translateY(0px)';
      }
    }
  }, [isSpinning, winningPrize, prizes, onSpinComplete, spinDuration, soundTheme]);

  if (prizes.length === 0) return <div className="text-center p-4 text-white">No prizes configured.</div>;

  return (
    <div className="relative w-full max-w-md mx-auto perspective-1000 transform scale-75 md:scale-100 origin-center transition-transform duration-300">
        {/* Wheel Casing/Frame */}
        <div 
          className="relative overflow-hidden rounded-lg bg-slate-900 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8)] border-[6px] ring-4"
          style={{ borderColor: '#1e293b', '--tw-ring-color': `${primaryColor}80` } as React.CSSProperties} // Tailwind slate-800
        >
            {/* Outer Branding Ring */}
            <div className="absolute inset-0 border-[3px] opacity-30 pointer-events-none z-30 rounded-md" style={{ borderColor: primaryColor }}></div>

            {/* Side Rails (Decorative) */}
            <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-slate-700 to-slate-800 z-30 border-r border-slate-900/50"></div>
            <div className="absolute right-0 top-0 bottom-0 w-3 bg-gradient-to-l from-slate-700 to-slate-800 z-30 border-l border-slate-900/50"></div>

            {/* Pointers (Left & Right) */}
            <div className="absolute top-1/2 left-0 w-full z-40 -translate-y-1/2 flex justify-between items-center px-1 pointer-events-none">
                {/* Left Pointer */}
                <div className="relative filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] -ml-2">
                    <div className="w-12 h-10 clip-path-triangle-right border-y-2 border-l-2 border-red-900 transition-colors duration-500" style={{ backgroundColor: primaryColor }}></div>
                    <div className="absolute top-1/2 left-2 w-2 h-2 rounded-full bg-black/30 -translate-y-1/2"></div>
                </div>
                {/* Right Pointer */}
                <div className="relative filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] -mr-2">
                     <div className="w-12 h-10 clip-path-triangle-left border-y-2 border-r-2 border-red-900 transition-colors duration-500" style={{ backgroundColor: primaryColor }}></div>
                     <div className="absolute top-1/2 right-2 w-2 h-2 rounded-full bg-black/30 -translate-y-1/2"></div>
                </div>
            </div>

            {/* Glass Center Magnifier/Highlight */}
            <div className="absolute top-1/2 left-0 w-full h-[140px] -translate-y-1/2 z-20 pointer-events-none 
              bg-white/5 border-y border-white/20 shadow-[inset_0_0_20px_rgba(255,255,255,0.1)] backdrop-blur-[0.5px]">
            </div>

            {/* 3D Cylinder Shading Overlay */}
            <div className="absolute inset-0 pointer-events-none z-20 bg-gradient-to-b from-black/90 via-transparent to-black/90"></div>

            {/* The Moving Strip */}
            <div 
              className="overflow-hidden bg-slate-900"
              style={{ height: `${ITEM_HEIGHT * VISIBLE_ITEMS}px` }}
            >
                <div 
                  ref={containerRef}
                  className="will-change-transform"
                  style={{ transform: 'translateY(0px)' }}
                >
                {displayPrizes.map((prize, idx) => {
                    const rarity = getPrizeRarity(prize.probabilityWeight);
                    const isLegendary = rarity === 'legendary';
                    const isEpic = rarity === 'epic';
                    const isSoldOut = (prize.maxQuantity !== undefined && prize.maxQuantity !== null) && prize.awardedCount >= prize.maxQuantity;

                    return (
                        <div 
                          key={`${prize.id}-${idx}`}
                          style={{ height: `${ITEM_HEIGHT}px`, backgroundColor: isSoldOut ? '#334155' : (isLegendary ? '#000000' : (isEpic ? '#1e1b4b' : prize.color)) }}
                          className="relative flex items-center justify-center border-b border-black/30 text-white overflow-hidden transition-colors duration-300"
                        >
                            {/* Panel Bevel Effect (Inner Glow/Shadow) */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/20 pointer-events-none z-10"></div>
                            
                            {/* Textured Pattern */}
                            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] mix-blend-overlay z-0"></div>

                            {/* Legendary Gold Shine */}
                            {isLegendary && !isSoldOut && (
                                <div className="absolute inset-0 bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700 opacity-80 z-0"></div>
                            )}
                            
                            {/* Epic Purple Sheen */}
                            {isEpic && !isSoldOut && (
                                <div className="absolute inset-0 bg-gradient-to-r from-purple-900 via-purple-600 to-purple-900 opacity-60 z-0"></div>
                            )}

                            {/* Sold Out Overlay */}
                            {isSoldOut && (
                                <div className="absolute inset-0 bg-slate-900/80 z-10 flex items-center justify-center pointer-events-none">
                                    <div className="border-4 border-red-500/50 text-red-500/50 font-black text-4xl uppercase tracking-widest px-4 py-2 rotate-[-12deg] rounded-lg">
                                        SOLD OUT
                                    </div>
                                </div>
                            )}

                            <div className={`relative z-10 text-center px-8 w-full transform transition-transform ${isSoldOut ? 'opacity-40 grayscale' : ''}`}>
                                 {/* Rarity Badges */}
                                 <div className="absolute top-2 right-4 flex gap-1">
                                     {isLegendary && !isSoldOut && (
                                        <div className="bg-black/80 text-yellow-400 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border border-yellow-400/50 shadow-sm flex items-center gap-1 animate-pulse">
                                            <Crown size={10} fill="currentColor" /> JACKPOT
                                        </div>
                                     )}
                                     {isEpic && !isSoldOut && (
                                        <div className="bg-black/60 text-purple-200 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-purple-400/30 shadow-sm flex items-center gap-1">
                                            <Star size={10} /> EPIC
                                        </div>
                                     )}
                                     {prize.type === 'kevin' && !isSoldOut && (
                                        <div className="bg-black/40 text-white/80 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-white/20 shadow-sm">
                                            Bonus
                                        </div>
                                     )}
                                     {isSoldOut && (
                                         <div className="bg-red-900/80 text-white text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-red-500/50 shadow-sm flex items-center gap-1">
                                            <Lock size={10} /> Empty
                                         </div>
                                     )}
                                 </div>

                                <div className={`font-black text-2xl md:text-3xl uppercase leading-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.5)] text-shadow-sm tracking-tight mb-1 ${isLegendary && !isSoldOut ? 'text-black drop-shadow-none' : 'text-white'}`}>
                                    {prize.name}
                                </div>
                                
                                {/* Value Tag */}
                                <div className={`inline-flex items-center gap-1 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-inner border border-white/5 ${isLegendary && !isSoldOut ? 'text-black/80 border-black/10 bg-white/20' : 'text-white/90'}`}>
                                    {prize.valueEstimate ? `$${prize.valueEstimate}` : 'Priceless'}
                                </div>
                            </div>
                        </div>
                    );
                })}
                </div>
            </div>
        </div>
        
        {/* Floor Reflection/Glow */}
        <div 
          className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[80%] h-8 blur-2xl rounded-full pointer-events-none transition-colors duration-500"
          style={{ backgroundColor: primaryColor, opacity: 0.2 }}
        ></div>
        
        <style>{`
          .clip-path-triangle-right {
            clip-path: polygon(100% 50%, 0 0, 0 100%);
          }
          .clip-path-triangle-left {
            clip-path: polygon(0 50%, 100% 0, 100% 100%);
          }
          .text-shadow-sm {
            text-shadow: 0 1px 2px rgba(0,0,0,0.5);
          }
        `}</style>
    </div>
  );
};
