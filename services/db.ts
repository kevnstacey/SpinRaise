
import * as mockDB from './mockDatabase';
import * as firestoreDB from './firestoreDatabase';
import { IS_FIREBASE_CONNECTED } from './firebase';
import { Campaign, Prize, PrizeWin, RecentWinner, SpinResult, RemoteEvent } from '../types';

// This file acts as a "Facade" or "Adapter".
// It presents a single, unified API to the rest of the app.
// It decides whether to use the Mock DB (Local) or Firestore (Cloud) based on config.

const useRealDB = IS_FIREBASE_CONNECTED;

export const db = {
    // Subscriptions
    subscribeToUpdates: (cb: () => void) => 
        useRealDB ? firestoreDB.subscribeToUpdates(cb) : mockDB.subscribeToUpdates(cb),
    
    subscribeToRemoteEvents: (cb: (e: RemoteEvent) => void) => 
        useRealDB ? firestoreDB.subscribeToRemoteEvents(cb) : mockDB.subscribeToRemoteEvents(cb),

    // Campaign
    getCampaign: async (id: string): Promise<Campaign | null> => {
        if (useRealDB) return firestoreDB.getCampaign(id);
        return Promise.resolve(mockDB.mockCampaign);
    },
    updateCampaign: async (c: Campaign) => 
        useRealDB ? firestoreDB.updateCampaign(c) : Promise.resolve(mockDB.updateCampaign(c)),

    // Prizes
    getCampaignPrizes: async (id: string): Promise<Prize[]> => 
        useRealDB ? firestoreDB.getCampaignPrizes(id) : Promise.resolve(mockDB.getCampaignPrizes(id)),
    
    addPrize: async (p: Prize) => 
        useRealDB ? firestoreDB.addPrize(p) : Promise.resolve(mockDB.addNonprofitPrize(p)),
    
    updatePrize: async (p: Prize) => 
        useRealDB ? firestoreDB.updatePrize(p) : Promise.resolve(mockDB.updateNonprofitPrize(p)),
        
    removePrize: async (id: string) => 
        useRealDB ? firestoreDB.removePrize(id) : Promise.resolve(mockDB.removePrize(id)),

    // Wins & Spins
    getCampaignWins: async (id: string): Promise<PrizeWin[]> => 
        useRealDB ? firestoreDB.getCampaignWins(id) : Promise.resolve(mockDB.getCampaignWins(id)),
        
    getRecentWinners: async (): Promise<RecentWinner[]> => 
        useRealDB ? firestoreDB.getRecentWinners() : Promise.resolve(mockDB.getRecentWinners()),
        
    createSpinToken: async (email: string, cid: string) => 
        useRealDB ? firestoreDB.createSpinToken(email, cid) : mockDB.createSpinToken(email, cid),
        
    executeSpin: async (token: string, cid: string): Promise<SpinResult> => 
        useRealDB ? firestoreDB.executeSpin(token, cid) : mockDB.executeSpin(token, cid),
        
    redeemPrizeWin: async (id: string) => 
        useRealDB ? firestoreDB.redeemPrizeWin(id) : Promise.resolve(mockDB.redeemPrizeWin(id)),

    // Events & Utils
    triggerRemoteEvent: async (t: RemoteEvent['type'], p?: string) => 
        useRealDB ? firestoreDB.triggerRemoteEvent(t, p) : Promise.resolve(mockDB.triggerRemoteEvent(t, p)),

    // Sync Helper (Mock Only features that don't need Firestore equivalents for MVP)
    restoreDatabase: mockDB.restoreDatabase,
    getDatabaseDump: mockDB.getDatabaseDump,
    resetPrizesToDemo: mockDB.resetPrizesToDemo,
    clearAllData: async () => useRealDB ? firestoreDB.clearAllData() : mockDB.clearAllData(),
    
    // Logic Helpers (Shared)
    getScarcePrizes: mockDB.getScarcePrizes,
    getPrizeRarity: mockDB.getPrizeRarity, // Exposed helper
    simulateSpins: mockDB.simulateSpins,
    validateBypassCode: mockDB.validateBypassCode,
    generateBypassCode: mockDB.generateBypassCode,
    setForcedOutcome: mockDB.setForcedOutcome,
    getForcedOutcome: mockDB.getForcedOutcome,
};
