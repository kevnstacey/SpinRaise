import { db } from './firebase';
import { 
    collection, 
    doc, 
    getDocs, 
    getDoc, 
    setDoc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    orderBy, 
    limit, 
    onSnapshot,
    runTransaction,
    Timestamp 
} from 'firebase/firestore';
import { Campaign, Prize, PrizeWin, RecentWinner, SpinResult, SpinToken, RemoteEvent } from '../types';
import { generateRedemptionCode } from './mockDatabase'; // Reuse helper

// --- COLLECTIONS ---
const CAMPAIGNS_COL = 'campaigns';
const PRIZES_COL = 'prizes';
const WINS_COL = 'wins';
const EVENTS_COL = 'events';

// --- SUBSCRIPTIONS ---
export const subscribeToUpdates = (callback: () => void) => {
    if (!db) return () => {};
    
    // In Firestore, we listen to specific queries. 
    // For this MVP, we'll listen to the 'wins' collection as a "heartbeat" 
    // to tell the app something changed.
    const q = query(collection(db, WINS_COL), orderBy('wonAt', 'desc'), limit(1));
    
    // Added error handling to prevent "Uncaught Error in snapshot listener"
    const unsubscribe = onSnapshot(q, 
        () => {
            callback();
        }, 
        (error) => {
            console.warn("Firestore 'wins' subscription failed:", error.message);
            // This usually happens if Security Rules block read, or collection doesn't exist yet
        }
    );
    return unsubscribe;
};

export const subscribeToRemoteEvents = (callback: (event: RemoteEvent) => void) => {
    if (!db) return () => {};

    const q = query(collection(db, EVENTS_COL), orderBy('timestamp', 'desc'), limit(1));
    
    const unsubscribe = onSnapshot(q, 
        (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    // Only trigger if event is very recent (avoid firing old events on reload)
                    if (Date.now() - data.timestamp < 10000) {
                        callback(data as RemoteEvent);
                    }
                }
            });
        }, 
        (error) => {
            console.warn("Firestore 'events' subscription failed:", error.message);
        }
    );
    return unsubscribe;
};

// --- CAMPAIGNS ---
export const updateCampaign = async (campaign: Campaign) => {
    const ref = doc(db, CAMPAIGNS_COL, campaign.id);
    await setDoc(ref, campaign, { merge: true });
};

export const getCampaign = async (id: string): Promise<Campaign | null> => {
    const ref = doc(db, CAMPAIGNS_COL, id);
    try {
        const snap = await getDoc(ref);
        if (snap.exists()) return snap.data() as Campaign;
    } catch (e) {
        console.warn("Failed to fetch campaign", e);
    }
    return null;
};

// --- PRIZES ---
export const getCampaignPrizes = async (campaignId: string): Promise<Prize[]> => {
    const q = query(collection(db, PRIZES_COL), where('campaignId', '==', campaignId));
    const snap = await getDocs(q);
    const prizes = snap.docs.map(d => d.data() as Prize);
    
    // Also fetch Kevin prizes (Global)
    const kQ = query(collection(db, PRIZES_COL), where('type', '==', 'kevin'));
    const kSnap = await getDocs(kQ);
    const kPrizes = kSnap.docs.map(d => d.data() as Prize);
    
    return [...kPrizes, ...prizes];
};

export const addPrize = async (prize: Prize) => {
    const ref = doc(db, PRIZES_COL, prize.id);
    await setDoc(ref, prize);
};

export const updatePrize = async (prize: Prize) => {
    const ref = doc(db, PRIZES_COL, prize.id);
    await updateDoc(ref, { ...prize });
};

export const removePrize = async (prizeId: string) => {
    await deleteDoc(doc(db, PRIZES_COL, prizeId));
};

// --- WINNERS ---
export const getCampaignWins = async (campaignId: string): Promise<PrizeWin[]> => {
    try {
        const q = query(collection(db, WINS_COL), where('campaignId', '==', campaignId));
        const snap = await getDocs(q);
        return snap.docs.map(d => d.data() as PrizeWin).sort((a,b) => b.wonAt - a.wonAt);
    } catch (e) {
        console.warn("Failed to fetch wins", e);
        return [];
    }
};

export const getRecentWinners = async (): Promise<RecentWinner[]> => {
    try {
        const q = query(collection(db, WINS_COL), orderBy('wonAt', 'desc'), limit(10));
        const snap = await getDocs(q);
        return snap.docs.map(d => {
            const data = d.data() as PrizeWin;
            // Mask Email
            const parts = data.email.split('@');
            const masked = parts[0].substring(0,3) + '***@' + parts[1];
            return {
                email: masked,
                prizeName: data.prizeName,
                timestamp: data.wonAt
            };
        });
    } catch (e) {
        // Fallback for empty collections or missing indexes
        return [];
    }
};

export const redeemPrizeWin = async (winId: string) => {
    const ref = doc(db, WINS_COL, winId);
    await updateDoc(ref, { isRedeemed: true, redeemedAt: Date.now() });
};

// --- SPIN LOGIC (TRANSACTIONAL) ---
export const executeSpin = async (tokenStr: string, campaignId: string): Promise<SpinResult> => {
    // NOTE: In a real production app, this logic should be in a Cloud Function
    // to prevent client-side manipulation. For this MVP, we run it here but use
    // Firestore Transactions to ensure inventory integrity.
    
    return await runTransaction(db, async (transaction) => {
        // 1. Get all prizes
        const q = query(collection(db, PRIZES_COL)); // Ideally filter by campaign + kevin
        const prizeSnap = await getDocs(q);
        const allPrizes = prizeSnap.docs.map(d => d.data() as Prize).filter(p => p.type === 'kevin' || p.campaignId === campaignId);
        
        // 2. Filter available
        const available = allPrizes.filter(p => {
             if (p.maxQuantity === undefined || p.maxQuantity === null) return true;
             return p.awardedCount < p.maxQuantity;
        });
        
        if (available.length === 0) throw new Error("No prizes available");

        // 3. Weighted Random
        const totalWeight = available.reduce((sum, p) => sum + p.probabilityWeight, 0);
        let random = Math.random() * totalWeight;
        let selectedPrize = available[available.length - 1];
        
        for (const prize of available) {
            if (random < prize.probabilityWeight) {
                selectedPrize = prize;
                break;
            }
            random -= prize.probabilityWeight;
        }
        
        // 4. Update Inventory
        const prizeRef = doc(db, PRIZES_COL, selectedPrize.id);
        transaction.update(prizeRef, { awardedCount: selectedPrize.awardedCount + 1 });
        
        // 5. Create Win Record
        const winId = `win_${Date.now()}`;
        const redemptionCode = generateRedemptionCode(selectedPrize.name);
        const winRecord: PrizeWin = {
            id: winId,
            campaignId,
            prizeId: selectedPrize.id,
            prizeName: selectedPrize.name,
            email: 'user@example.com', // In real app, fetch from Token
            wonAt: Date.now(),
            redemptionCode,
            isRedeemed: false
        };
        const winRef = doc(db, WINS_COL, winId);
        transaction.set(winRef, winRecord);
        
        return {
            prize: selectedPrize,
            redemptionCode,
            tokenUsed: tokenStr
        };
    });
};

export const createSpinToken = async (email: string, campaignId: string): Promise<string> => {
    // In pure Firestore client-side, we just mock a token ID or store it in a 'tokens' collection
    return `token_${Date.now()}`; 
};

// --- REMOTE EVENTS ---
export const triggerRemoteEvent = async (type: RemoteEvent['type'], payload?: string) => {
    const event: RemoteEvent = { type, timestamp: Date.now(), payload };
    await setDoc(doc(collection(db, EVENTS_COL)), event);
};

// --- UTILS ---
export const clearAllData = async () => {
    // Dangerous! 
    console.warn("Clear Data not fully implemented for Firestore to prevent accidents.");
};