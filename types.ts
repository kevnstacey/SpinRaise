
export type UserRole = 'super_admin' | 'nonprofit_admin' | 'donor';

export interface User {
  uid: string;
  email: string;
  role: UserRole;
  nonprofitId?: string; // If nonprofit_admin
}

export type PrizeType = 'kevin' | 'nonprofit';

export interface Prize {
  id: string;
  campaignId?: string; // If 'nonprofit' type
  type: PrizeType;
  name: string;
  description: string;
  valueEstimate?: number;
  probabilityWeight: number; // Higher number = more likely
  maxQuantity?: number; // Null means infinite
  awardedCount: number;
  color: string; // Hex code for wheel segment
}

export type SoundTheme = 'classic' | 'arcade' | 'soft';
export type ConfettiShape = 'square' | 'circle' | 'star';

export interface Campaign {
  id: string;
  nonprofitId: string;
  name: string;
  logoUrl?: string;
  primaryColor: string;
  spinPrice: number;
  isActive: boolean;
  emailSubject?: string;
  emailBody?: string;
  termsAndConditions?: string;
  spinDuration?: number; // in seconds
  soundTheme?: SoundTheme;
  confettiShape?: ConfettiShape;
}

export interface SpinResult {
  prize: Prize;
  redemptionCode: string;
  tokenUsed: string;
}

export interface SpinToken {
  id: string;
  email: string;
  used: boolean;
}

export interface PrizeWin {
  id: string;
  campaignId: string;
  prizeId: string;
  prizeName: string;
  email: string;
  wonAt: number; // timestamp
  redemptionCode: string;
  isRedeemed: boolean;
  redeemedAt?: number;
}

export interface RecentWinner {
  email: string;
  prizeName: string;
  timestamp: number;
}

export interface RemoteEvent {
    type: 'confetti' | 'applause' | 'drumroll' | 'airhorn' | 'announcement' | 'clear' | 'help' | 'reload';
    timestamp: number;
    payload?: string;
}
