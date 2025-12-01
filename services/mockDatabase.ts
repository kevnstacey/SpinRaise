
import { Campaign, Prize, User, SpinResult, PrizeWin, RecentWinner, SpinToken, RemoteEvent } from '../types';

// --- CONSTANTS & DEFAULTS ---

const STORAGE_KEY = 'spinraise_db_v1';
const REMOTE_EVENT_KEY = 'spinraise_remote_event';

const MOCK_KEVIN_PRIZES: Prize[] = [
  {
    id: 'k1',
    type: 'kevin',
    name: '$5 Starbucks Gift Card',
    description: 'Enjoy a coffee on us!',
    probabilityWeight: 50,
    color: '#059669', // Emerald 600
    valueEstimate: 5,
    maxQuantity: 100,
    awardedCount: 12
  },
  {
    id: 'k2',
    type: 'kevin',
    name: 'Generic Swag Bag',
    description: 'A tote bag filled with goodies.',
    probabilityWeight: 20,
    color: '#2563EB', // Blue 600
    valueEstimate: 15,
    maxQuantity: 50,
    awardedCount: 45
  },
  {
    id: 'k3',
    type: 'kevin',
    name: 'Mystery Grand Prize',
    description: 'A special surprise from our sponsors.',
    probabilityWeight: 1, // Rare
    color: '#D97706', // Amber 600
    valueEstimate: 100,
    maxQuantity: 2,
    awardedCount: 0
  }
];

const MOCK_DEMO_NONPROFIT_PRIZES: Prize[] = [
  {
    id: 'np_demo_1',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'VIP Puppy Yoga Session',
    description: 'Relax and stretch with 5 adorable puppies.',
    probabilityWeight: 5,
    color: '#DB2777', // Pink 600
    valueEstimate: 150,
    maxQuantity: 3,
    awardedCount: 1
  },
  {
    id: 'np_demo_2',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Local Winery Tasting for 4',
    description: 'A beautiful afternoon at Sunset Vineyards.',
    probabilityWeight: 10,
    color: '#7C3AED', // Violet 600
    valueEstimate: 200,
    maxQuantity: 5,
    awardedCount: 0
  },
  {
    id: 'np_demo_3',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Pro Pet Portrait',
    description: 'Studio session for your furry best friend.',
    probabilityWeight: 15,
    color: '#0891B2', // Cyan 600
    valueEstimate: 100,
    maxQuantity: 10,
    awardedCount: 2
  },
  {
    id: 'np_demo_4',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: '$50 PetSmart Gift Card',
    description: 'Spoil your pet with toys and treats.',
    probabilityWeight: 25,
    color: '#DC2626', // Red 600
    valueEstimate: 50,
    maxQuantity: 20,
    awardedCount: 5
  },
  {
    id: 'np_demo_5',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Deluxe Grooming Package',
    description: 'Full spa day for your dog.',
    probabilityWeight: 20,
    color: '#4F46E5', // Indigo 600
    valueEstimate: 80,
    maxQuantity: 8,
    awardedCount: 0
  },
  {
    id: 'np_demo_6',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Squeaky Toy Bundle',
    description: 'A basket of 5 durable squeaky toys.',
    probabilityWeight: 40,
    color: '#16A34A', // Green 600
    valueEstimate: 20,
    maxQuantity: 50,
    awardedCount: 10
  },
  {
    id: 'np_demo_7',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: '"Puppy Love" T-Shirt',
    description: 'Show your support with this exclusive tee.',
    probabilityWeight: 50,
    color: '#475569', // Slate 600
    valueEstimate: 25,
    maxQuantity: 100,
    awardedCount: 30
  },
  {
    id: 'np_demo_8',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Handmade Dog Treats',
    description: 'Organic, grain-free treats made locally.',
    probabilityWeight: 60,
    color: '#EA580C', // Orange 600
    valueEstimate: 10,
    maxQuantity: 200,
    awardedCount: 45
  },
  {
    id: 'np_demo_9',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Gala Drink Ticket',
    description: 'On the house! Enjoy a cocktail.',
    probabilityWeight: 45,
    color: '#BE185D', // Pink 700
    valueEstimate: 12,
    maxQuantity: 150,
    awardedCount: 20
  },
  {
    id: 'np_demo_10',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Early Bird 2026 Ticket',
    description: 'Secure your spot for next year.',
    probabilityWeight: 2,
    color: '#0D9488', // Teal 600
    valueEstimate: 100,
    maxQuantity: 2,
    awardedCount: 2
  },
  {
    id: 'np_demo_11',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Paw Print Sticker Pack',
    description: 'High quality vinyl stickers.',
    probabilityWeight: 70,
    color: '#9333EA', // Purple 600
    valueEstimate: 5,
    maxQuantity: 500,
    awardedCount: 10
  },
  {
    id: 'np_demo_12',
    campaignId: 'camp_001',
    type: 'nonprofit',
    name: 'Year Supply of Kibble',
    description: 'One bag a month for 12 months!',
    probabilityWeight: 1, // Super Rare
    color: '#B45309', // Amber 700
    valueEstimate: 500,
    maxQuantity: 1,
    awardedCount: 0
  }
];

const MOCK_ARTS_CAMPAIGN_PRIZES: Prize[] = [
    {
        id: 'np_arts_1',
        campaignId: 'camp_002',
        type: 'nonprofit',
        name: 'Original Oil Painting',
        description: 'A stunning landscape by local artist Sarah Jenkins.',
        probabilityWeight: 2,
        color: '#7C3AED', // Violet 600
        valueEstimate: 450,
        maxQuantity: 1,
        awardedCount: 0
    },
    {
        id: 'np_arts_2',
        campaignId: 'camp_002',
        type: 'nonprofit',
        name: 'Pottery Workshop for 2',
        description: 'Learn to throw clay at Muddy Hands Studio.',
        probabilityWeight: 15,
        color: '#EA580C', // Orange 600
        valueEstimate: 120,
        maxQuantity: 5,
        awardedCount: 0
    },
    {
        id: 'np_arts_3',
        campaignId: 'camp_002',
        type: 'nonprofit',
        name: 'Gallery Membership',
        description: '1-year unlimited access to the Modern Art Museum.',
        probabilityWeight: 10,
        color: '#059669', // Emerald 600
        valueEstimate: 80,
        maxQuantity: 10,
        awardedCount: 0
    },
    {
        id: 'np_arts_4',
        campaignId: 'camp_002',
        type: 'nonprofit',
        name: 'Artisanal Sketchbook',
        description: 'Hand-bound leather sketchbook.',
        probabilityWeight: 30,
        color: '#9333EA', // Purple 600
        valueEstimate: 35,
        maxQuantity: 50,
        awardedCount: 0
    },
    {
        id: 'np_arts_5',
        campaignId: 'camp_002',
        type: 'nonprofit',
        name: 'Festival Totebag',
        description: 'Canvas tote with this year\'s festival design.',
        probabilityWeight: 60,
        color: '#2563EB', // Blue 600
        valueEstimate: 15,
        maxQuantity: 200,
        awardedCount: 0
    }
];

// Re-export type locally to match legacy usage if needed, or import from types
export { RecentWinner };

const DEFAULT_WINNERS: RecentWinner[] = [
    { email: 'j***@gmail.com', prizeName: 'Generic Swag Bag', timestamp: Date.now() - 100000 },
    { email: 's***@yahoo.com', prizeName: '"Puppy Love" T-Shirt', timestamp: Date.now() - 300000 },
    { email: 'm***@outlook.com', prizeName: 'Gala Drink Ticket', timestamp: Date.now() - 600000 },
];

const DEFAULT_EMAIL_BODY = `Hi there,

Thank you so much for your generous donation to {{campaign}}. Your support helps us make a real difference!

We are thrilled to let you know that you won a prize on our Spin Wheel:

🎉 {{prize}}

To claim your prize, please present the following redemption code to our event staff:

Code: {{code}}

Thank you again for playing and supporting our cause.

Warmly,
The {{campaign}} Team`;

const DEFAULT_TERMS = `NO PURCHASE NECESSARY. Void where prohibited. 

1. Eligibility: Open to legal residents attending the event. 
2. Period: Begins and ends at the times specified at the event.
3. How to Enter: Donate to receive a spin token. Free entry available upon request at the front desk.
4. Prizes: Prizes are as listed on the wheel. No cash substitutions.
5. Privacy: Your email will be used to send prize details and updates from the organization.
6. General: By participating, you agree to these Official Rules.`;

const CAMPAIGNS: Record<string, Campaign> = {
    'camp_001': {
        id: 'camp_001',
        nonprofitId: 'np_001',
        name: 'Save the Puppies Gala',
        logoUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
        primaryColor: '#E11D48', // Rose 600
        spinPrice: 20,
        isActive: true,
        emailSubject: 'Congratulations! You won a prize from Save the Puppies Gala',
        emailBody: DEFAULT_EMAIL_BODY,
        termsAndConditions: DEFAULT_TERMS,
        spinDuration: 8,
        soundTheme: 'classic',
        confettiShape: 'circle'
    },
    'camp_002': {
        id: 'camp_002',
        nonprofitId: 'np_002',
        name: 'Downtown Arts Festival',
        logoUrl: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
        primaryColor: '#7C3AED', // Violet 600
        spinPrice: 10,
        isActive: true,
        emailSubject: 'You won Art Festival Merch!',
        emailBody: DEFAULT_EMAIL_BODY.replace('Save the Puppies Gala', 'Downtown Arts Festival'),
        termsAndConditions: DEFAULT_TERMS,
        spinDuration: 10,
        soundTheme: 'arcade',
        confettiShape: 'square'
    }
};

const EMPTY_CAMPAIGN: Campaign = {
  id: 'camp_001',
  nonprofitId: 'np_001',
  name: 'My New Campaign',
  logoUrl: '',
  primaryColor: '#000000',
  spinPrice: 20,
  isActive: true,
  emailSubject: 'You won a prize!',
  emailBody: `Hi,\n\nYou won {{prize}}!\n\nCode: {{code}}\n\nThanks,\n{{campaign}}`,
  termsAndConditions: DEFAULT_TERMS,
  spinDuration: 8,
  soundTheme: 'classic',
  confettiShape: 'circle'
};

const DEFAULT_CAMPAIGN = CAMPAIGNS['camp_001'];

// This is the "Active" campaign currently being viewed/managed
export let mockCampaign: Campaign = { ...CAMPAIGNS['camp_001'] };

// --- STATE INITIALIZATION ---

let mockPrizes: Prize[] = [];
let mockRecentWinners: RecentWinner[] = [];
let mockPrizeWins: PrizeWin[] = [];
let mockSpinTokens: SpinToken[] = []; // In-memory token storage (persisted via LS)
let activeBypassCodes: string[] = []; // New: Cash desk codes
let forcedPrizeId: string | null = null; // New: God Mode
let subscribers: (() => void)[] = [];
let remoteEventSubscribers: ((event: RemoteEvent) => void)[] = [];

// Helper to load state
const loadFromStorage = () => {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
            const parsed = JSON.parse(storedData);
            // Load prizes, if missing add defaults
            if (!parsed.prizes || parsed.prizes.length === 0) {
                 mockPrizes = [...MOCK_KEVIN_PRIZES, ...MOCK_DEMO_NONPROFIT_PRIZES, ...MOCK_ARTS_CAMPAIGN_PRIZES];
            } else {
                 mockPrizes = parsed.prizes;
            }
            
            mockRecentWinners = parsed.recentWinners || [...DEFAULT_WINNERS];
            mockPrizeWins = parsed.prizeWins || [];
            mockSpinTokens = parsed.spinTokens || [];
            activeBypassCodes = parsed.bypassCodes || [];
            forcedPrizeId = parsed.forcedPrizeId || null;
            
            // Load campaign if it exists, otherwise default to camp_001
            if (parsed.campaign) {
                 mockCampaign = { ...DEFAULT_CAMPAIGN, ...parsed.campaign };
            } else {
                 mockCampaign = { ...CAMPAIGNS['camp_001'] };
            }
    
            // Safety checks for new fields
            if (!mockCampaign.emailSubject) mockCampaign.emailSubject = DEFAULT_CAMPAIGN.emailSubject;
            if (!mockCampaign.emailBody) mockCampaign.emailBody = DEFAULT_CAMPAIGN.emailBody;
            if (!mockCampaign.termsAndConditions) mockCampaign.termsAndConditions = DEFAULT_TERMS;
            if (!mockCampaign.spinDuration) mockCampaign.spinDuration = 8;
            if (!mockCampaign.soundTheme) mockCampaign.soundTheme = 'classic';
            if (!mockCampaign.confettiShape) mockCampaign.confettiShape = 'circle';
    
        } else {
            // Fresh start
            mockPrizes = [...MOCK_KEVIN_PRIZES, ...MOCK_DEMO_NONPROFIT_PRIZES, ...MOCK_ARTS_CAMPAIGN_PRIZES];
            mockRecentWinners = [...DEFAULT_WINNERS];
            mockPrizeWins = [];
            mockSpinTokens = [];
            activeBypassCodes = [];
            forcedPrizeId = null;
            mockCampaign = { ...CAMPAIGNS['camp_001'] };
        }
    } catch (e) {
        console.warn("Failed to load from local storage", e);
        mockPrizes = [...MOCK_KEVIN_PRIZES, ...MOCK_DEMO_NONPROFIT_PRIZES, ...MOCK_ARTS_CAMPAIGN_PRIZES];
        mockRecentWinners = [...DEFAULT_WINNERS];
        mockPrizeWins = [];
        mockSpinTokens = [];
        activeBypassCodes = [];
        forcedPrizeId = null;
        mockCampaign = { ...CAMPAIGNS['camp_001'] };
    }
}

// Initial Load
loadFromStorage();

// Subscription Logic
export const subscribeToUpdates = (callback: () => void) => {
    subscribers.push(callback);
    return () => {
        subscribers = subscribers.filter(cb => cb !== callback);
    };
};

export const subscribeToRemoteEvents = (callback: (event: RemoteEvent) => void) => {
    remoteEventSubscribers.push(callback);
    return () => {
        remoteEventSubscribers = remoteEventSubscribers.filter(cb => cb !== callback);
    };
};

const notifySubscribers = () => {
    subscribers.forEach(cb => cb());
};

const notifyRemoteSubscribers = (event: RemoteEvent) => {
    remoteEventSubscribers.forEach(cb => cb(event));
};

// Listen for updates from other tabs
window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
        loadFromStorage();
        notifySubscribers();
    }
    if (e.key === REMOTE_EVENT_KEY && e.newValue) {
        try {
            const eventData = JSON.parse(e.newValue) as RemoteEvent;
            // Only trigger if recent (within 2 seconds) to avoid stale events on load
            if (Date.now() - eventData.timestamp < 2000) {
                notifyRemoteSubscribers(eventData);
            }
        } catch(err) {
            console.error(err);
        }
    }
});

const saveToStorage = () => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            prizes: mockPrizes,
            recentWinners: mockRecentWinners,
            prizeWins: mockPrizeWins,
            spinTokens: mockSpinTokens,
            bypassCodes: activeBypassCodes,
            forcedPrizeId: forcedPrizeId,
            campaign: mockCampaign
        }));
        notifySubscribers();
    } catch (e) {
        console.error("Failed to save to local storage", e);
    }
};

// --- SERVICE FUNCTIONS ---

export const getPrizeRarity = (probabilityWeight: number): 'legendary' | 'epic' | 'rare' | 'common' => {
    if (probabilityWeight <= 2) return 'legendary';
    if (probabilityWeight <= 5) return 'epic';
    if (probabilityWeight <= 20) return 'rare';
    return 'common';
};

export const switchCampaign = (campaignId: string) => {
    const target = CAMPAIGNS[campaignId];
    if (target) {
        mockCampaign = { ...target };
        saveToStorage();
    }
};

export const updateCampaign = (campaign: Campaign) => {
    mockCampaign = { ...campaign };
    saveToStorage();
};

export const getCampaignPrizes = (campaignId: string): Prize[] => {
  return mockPrizes.filter(p => p.type === 'kevin' || p.campaignId === campaignId);
};

export const getScarcePrizes = (campaignId: string): Prize[] => {
    return getCampaignPrizes(campaignId)
        .filter(p => p.maxQuantity !== undefined && p.maxQuantity !== null && p.awardedCount < p.maxQuantity) // In stock
        .filter(p => p.valueEstimate && p.valueEstimate > 50) // High value
        .filter(p => {
             const remaining = (p.maxQuantity || 0) - p.awardedCount;
             return remaining <= 3; // Running low
        })
        .sort((a,b) => (b.valueEstimate || 0) - (a.valueEstimate || 0));
};

export const addNonprofitPrize = (prize: Prize) => {
  mockPrizes.push(prize);
  saveToStorage();
};

export const updateNonprofitPrize = (prize: Prize) => {
    const index = mockPrizes.findIndex(p => p.id === prize.id);
    if (index !== -1) {
        mockPrizes[index] = prize;
        saveToStorage();
    }
};

export const removePrize = (prizeId: string) => {
  mockPrizes = mockPrizes.filter(p => p.id !== prizeId);
  saveToStorage();
};

export const resetPrizesToDemo = () => {
    mockPrizes = JSON.parse(JSON.stringify([...MOCK_KEVIN_PRIZES, ...MOCK_DEMO_NONPROFIT_PRIZES, ...MOCK_ARTS_CAMPAIGN_PRIZES]));
    mockRecentWinners = [...DEFAULT_WINNERS];
    mockPrizeWins = [];
    mockSpinTokens = [];
    activeBypassCodes = [];
    forcedPrizeId = null;
    // Reset to Puppies by default
    mockCampaign = { ...CAMPAIGNS['camp_001'] }; 
    saveToStorage();
};

export const clearAllData = () => {
    // Keep Kevin prizes, but remove all nonprofit prizes, winners, and reset campaign settings
    mockPrizes = JSON.parse(JSON.stringify([...MOCK_KEVIN_PRIZES]));
    mockRecentWinners = [];
    mockPrizeWins = [];
    mockSpinTokens = [];
    activeBypassCodes = [];
    forcedPrizeId = null;
    mockCampaign = { ...EMPTY_CAMPAIGN };
    saveToStorage();
};

// --- DATABASE BACKUP & RESTORE ---

export const getDatabaseDump = () => {
    return localStorage.getItem(STORAGE_KEY) || JSON.stringify({});
};

export const restoreDatabase = (jsonString: string) => {
    try {
        const data = JSON.parse(jsonString);
        // Basic validation
        if (!data.prizes || !data.campaign) throw new Error("Invalid backup file format");
        
        localStorage.setItem(STORAGE_KEY, jsonString);
        loadFromStorage();
        notifySubscribers();
        
        // Trigger a reload event to force other tabs to refresh fully if needed
        triggerRemoteEvent('reload');
        return true;
    } catch (e) {
        console.error("Restore failed:", e);
        return false;
    }
};


export const getRecentWinners = (): RecentWinner[] => {
    return [...mockRecentWinners].sort((a,b) => b.timestamp - a.timestamp);
};

export const getCampaignWins = (campaignId: string): PrizeWin[] => {
    return mockPrizeWins
      .filter(w => w.campaignId === campaignId)
      .sort((a, b) => b.wonAt - a.wonAt);
};

export const redeemPrizeWin = (winId: string) => {
    const index = mockPrizeWins.findIndex(w => w.id === winId);
    if (index !== -1) {
        mockPrizeWins[index].isRedeemed = true;
        mockPrizeWins[index].redeemedAt = Date.now();
        saveToStorage();
    }
};

export const createSpinToken = async (email: string, campaignId: string): Promise<string> => {
  const tokenStr = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const newToken: SpinToken = {
      id: tokenStr,
      email: email,
      used: false
  };
  mockSpinTokens.push(newToken);
  saveToStorage();
  return tokenStr;
};

// --- CASH / BYPASS CODE LOGIC ---

export const generateBypassCode = (): string => {
    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    activeBypassCodes.push(code);
    saveToStorage();
    return code;
};

export const validateBypassCode = (code: string): boolean => {
    const idx = activeBypassCodes.indexOf(code);
    if (idx !== -1) {
        activeBypassCodes.splice(idx, 1); // Consume the code (one-time use)
        saveToStorage();
        return true;
    }
    return false;
};

// --- GOD MODE (RIGGING) ---

export const setForcedOutcome = (prizeId: string | null) => {
    forcedPrizeId = prizeId;
    saveToStorage();
};

export const getForcedOutcome = () => forcedPrizeId;


// --- REMOTE DIRECTOR LOGIC ---

export const triggerRemoteEvent = (type: RemoteEvent['type'], payload?: string) => {
    const event: RemoteEvent = {
        type,
        timestamp: Date.now(),
        payload
    };
    localStorage.setItem(REMOTE_EVENT_KEY, JSON.stringify(event));
    // Trigger local subscribers too (if projector is in same tab/context, though unlikely)
    notifyRemoteSubscribers(event);
};


// --- SIMULATION LOGIC ---

export const simulateSpins = (campaignId: string, spinCount: number): Record<string, number> => {
    const results: Record<string, number> = {};
    const prizes = getCampaignPrizes(campaignId);
    
    // Create a temporary copy of prizes to track stock during simulation without affecting real DB
    let simPrizes = JSON.parse(JSON.stringify(prizes)) as Prize[];
    
    for (let i = 0; i < spinCount; i++) {
        // 1. Filter available
        let availablePrizes = simPrizes.filter(p => {
            if (p.maxQuantity === undefined || p.maxQuantity === null) return true;
            return p.awardedCount < p.maxQuantity;
        });
        
        // Fallback
        if (availablePrizes.length === 0) continue; // Should effectively not happen in sim unless low stock

        // 2. Weighted Random
        const totalWeight = availablePrizes.reduce((sum, p) => sum + p.probabilityWeight, 0);
        let random = Math.random() * totalWeight;
        let selectedPrize = availablePrizes[availablePrizes.length - 1]; 
        
        for (const prize of availablePrizes) {
            if (random < prize.probabilityWeight) {
                selectedPrize = prize;
                break;
            }
            random -= prize.probabilityWeight;
        }

        // 3. Update Sim Stock
        selectedPrize.awardedCount++;
        
        // 4. Record
        results[selectedPrize.id] = (results[selectedPrize.id] || 0) + 1;
    }
    
    return results;
};


export const executeSpin = async (tokenStr: string, campaignId: string): Promise<SpinResult> => {
  // Validate Token (Simulated)
  const tokenIndex = mockSpinTokens.findIndex(t => t.id === tokenStr);
  let userEmail = `guest_${Math.floor(Math.random()*1000)}@example.com`; // Fallback
  
  if (tokenIndex !== -1) {
      if (mockSpinTokens[tokenIndex].used) {
          console.warn("Token already used!");
          // In a real app we would throw an error, but for demo idempotency we might just proceed or return error
      }
      mockSpinTokens[tokenIndex].used = true;
      userEmail = mockSpinTokens[tokenIndex].email;
      saveToStorage(); // This triggers subscribers
  } else {
      console.warn("Token not found, using fallback email");
  }

  let selectedPrize: Prize | undefined = undefined;

  // 0. GOD MODE CHECK
  if (forcedPrizeId) {
      const forced = mockPrizes.find(p => p.id === forcedPrizeId);
      // Ensure forced prize is valid for this campaign and in stock
      if (forced && (forced.type === 'kevin' || forced.campaignId === campaignId)) {
          if (forced.maxQuantity === undefined || forced.maxQuantity === null || forced.awardedCount < forced.maxQuantity) {
              selectedPrize = forced;
              forcedPrizeId = null; // Clear trigger
              console.log("GOD MODE ACTIVATED: Forced win for", forced.name);
          }
      }
  }

  // 1. Standard Logic if no forced prize
  if (!selectedPrize) {
      let availablePrizes = getCampaignPrizes(campaignId).filter(p => {
        if (p.maxQuantity === undefined || p.maxQuantity === null) return true;
        return p.awardedCount < p.maxQuantity;
      });

      // Fallback: If EVERYTHING is sold out (rare, but possible), add a "Digital High Five" infinite prize
      if (availablePrizes.length === 0) {
          availablePrizes.push({
              id: 'fallback_prize',
              type: 'kevin',
              name: 'Heartfelt Thank You',
              description: 'Your donation means the world to us!',
              probabilityWeight: 100,
              color: '#CBD5E1',
              valueEstimate: 0,
              awardedCount: 0
          });
      }
      
      // 2. Weighted Random Logic
      const totalWeight = availablePrizes.reduce((sum, p) => sum + p.probabilityWeight, 0);
      let random = Math.random() * totalWeight;
      
      selectedPrize = availablePrizes[availablePrizes.length - 1]; 
      
      for (const prize of availablePrizes) {
        if (random < prize.probabilityWeight) {
          selectedPrize = prize;
          break;
        }
        random -= prize.probabilityWeight;
      }
  }

  // 3. Increment Awarded Count in "Database"
  const dbIndex = mockPrizes.findIndex(p => p.id === selectedPrize!.id);
  if (dbIndex !== -1) {
      mockPrizes[dbIndex].awardedCount += 1;
      selectedPrize = mockPrizes[dbIndex]; // Update local ref
  }

  // 4. Record Winner (Ticker) - Mask email for public display
  const maskedEmailPart = userEmail.split('@')[0];
  const maskedEmail = `${maskedEmailPart.substring(0, 3)}***@${userEmail.split('@')[1]}`;
  
  mockRecentWinners.unshift({
      email: maskedEmail,
      prizeName: selectedPrize!.name,
      timestamp: Date.now()
  });
  if (mockRecentWinners.length > 20) mockRecentWinners.pop();

  // 5. Create Full Win Record (Admin Log) - Use Real Email
  const redemptionCode = generateRedemptionCode(selectedPrize!.name);
  
  const winRecord: PrizeWin = {
      id: `win_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      campaignId,
      prizeId: selectedPrize!.id,
      prizeName: selectedPrize!.name,
      email: userEmail, 
      wonAt: Date.now(),
      redemptionCode,
      isRedeemed: false
  };
  mockPrizeWins.push(winRecord);

  saveToStorage(); // This triggers subscribers

  // Simulate Network Delay (Reduced from 800ms)
  await new Promise(resolve => setTimeout(resolve, 300));

  return {
    prize: selectedPrize!,
    redemptionCode,
    tokenUsed: tokenStr
  };
};

export const generateRedemptionCode = (prizeName: string) => {
    return `WIN-${prizeName.substring(0, 3).replace(/[^a-zA-Z]/g, '').toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
};
