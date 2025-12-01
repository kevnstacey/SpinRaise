
// Simple synthesizer using Web Audio API to avoid external asset dependencies
// and ensure low-latency response for the wheel ticks.

import { SoundTheme } from '../types';

let audioCtx: AudioContext | null = null;
let isMuted: boolean = false;

const getAudioContext = () => {
    if (!audioCtx) {
        try {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
                audioCtx = new AudioContextClass();
            } else {
                console.warn("Web Audio API not supported in this browser.");
            }
        } catch (e) {
            console.warn("Failed to initialize AudioContext", e);
        }
    }
    return audioCtx;
};

// Call this on the first user interaction (e.g., "Start" button click)
// to unlock the AudioContext on browsers that block autoplay.
export const initAudio = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(e => console.warn("Audio resume failed", e));
    }
};

export const toggleMute = () => {
    isMuted = !isMuted;
    return isMuted;
};

export const getMuteState = () => isMuted;

export const playTickSound = (theme: SoundTheme = 'classic') => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }

        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        if (theme === 'arcade') {
            // Arcade: 8-bit blip (Square wave)
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(600, ctx.currentTime);
            oscillator.frequency.linearRampToValueAtTime(300, ctx.currentTime + 0.05);

            gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.05);
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.05);

        } else if (theme === 'soft') {
            // Soft: Gentle sine ping
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(400, ctx.currentTime);
            
            gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.08);

        } else {
            // Classic: Mechanical "Click" (Sawtooth)
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(800, ctx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);

            gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.06);
        }

    } catch (e) {
        console.error("Error playing tick sound", e);
    }
};

export const playWinSound = (theme: SoundTheme = 'classic') => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }

        if (theme === 'arcade') {
            // Arcade: High pitch arpeggio
            const notes = [600, 800, 1000, 1200, 1600];
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'square';
                osc.frequency.value = freq;
                
                const startTime = ctx.currentTime + (i * 0.08);
                gain.gain.setValueAtTime(0.1, startTime);
                gain.gain.linearRampToValueAtTime(0, startTime + 0.1);
                
                osc.start(startTime);
                osc.stop(startTime + 0.1);
            });

        } else if (theme === 'soft') {
             // Soft: Harp-like Major 7th strum
             const notes = [261.63, 329.63, 392.00, 493.88, 523.25]; // C4, E4, G4, B4, C5
             notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.value = freq;
                
                const startTime = ctx.currentTime + (i * 0.15);
                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.2, startTime + 0.1);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + 2.0);
                
                osc.start(startTime);
                osc.stop(startTime + 2.0);
             });

        } else {
            // Classic: Fanfare (Major Chord - C5, E5, G5, C6)
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'triangle';
                osc.frequency.value = freq;
                
                const startTime = ctx.currentTime + (i * 0.1);
                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.3, startTime + 0.1);
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 1.5);
                
                osc.start(startTime);
                osc.stop(startTime + 1.5);
            });
        }
    } catch (e) {
        console.error("Error playing win sound", e);
    }
};

export const playNotificationSound = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    
    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        
        // Gentle "Ping" (Sine wave)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
        console.error("Error playing notification sound", e);
    }
};

export const playHelpSound = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    
    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        
        // "Ding-Dong" (Two tone chime)
        const playTone = (freq: number, startTime: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, startTime);
            
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.5);
            
            osc.start(startTime);
            osc.stop(startTime + 1.5);
        };
        
        const now = ctx.currentTime;
        playTone(660, now); // E5
        playTone(523.25, now + 0.6); // C5
        
    } catch (e) {
        console.error("Error playing help sound", e);
    }
};

export const playApplause = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }

        // Synthesize applause using filtered white noise bursts
        const duration = 2.0;
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Fill with pink/white noise
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            data[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = data[i];
            data[i] *= 3.5; // Gain
        }

        // Create multiple bursts to simulate clapping hands
        for (let i = 0; i < 15; i++) {
             const source = ctx.createBufferSource();
             source.buffer = buffer;
             
             const gainNode = ctx.createGain();
             const bandpass = ctx.createBiquadFilter();
             bandpass.type = "bandpass";
             bandpass.frequency.value = 1000 + (Math.random() * 500);
             bandpass.Q.value = 1;

             source.connect(bandpass);
             bandpass.connect(gainNode);
             gainNode.connect(ctx.destination);

             const start = ctx.currentTime + (Math.random() * 1.5);
             gainNode.gain.setValueAtTime(0, start);
             gainNode.gain.linearRampToValueAtTime(0.1 + Math.random() * 0.1, start + 0.05);
             gainNode.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
             
             source.start(start);
             source.stop(start + 0.4);
        }

    } catch (e) {
        console.error("Error playing applause", e);
    }
};

export const playDrumroll = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        
        const duration = 2.5;
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Noise buffer
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(100, ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(300, ctx.currentTime + duration); // Brighten up
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.8, ctx.currentTime + duration - 0.2); // Swell
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        source.start(ctx.currentTime);
        source.stop(ctx.currentTime + duration);

    } catch (e) {
        console.error("Error playing drumroll", e);
    }
};

export const playAirHorn = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        
        // Multi-oscillator detuned saw
        const freqs = [350, 355, 345, 700];
        freqs.forEach(f => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sawtooth';
            osc.frequency.value = f;
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.4);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.6);
        });

    } catch (e) {
        console.error("Error playing air horn", e);
    }
};

// Helper for pink noise generation
let lastOut = 0;
