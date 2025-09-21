export interface Message {
  role: 'user' | 'model';
  content: string;
}

export interface AnalysisDetail {
  title: string;
  content: string;
}

export interface AnalysisResult {
  signalType: 'Bullish' | 'Bearish' | 'Neutral/Ranging' | 'No Signal';
  confidence?: 'High' | 'Medium' | 'Low';
  entryPoint?: string;
  stopLoss?: string;
  takeProfit1?: string;
  takeProfit2?: string;
  breakeven?: string;
  analysisDetails: AnalysisDetail[];
  aiRequest?: string; // AI can request a new chart with specific indicators
  entryPointY?: number;
  stopLossY?: number;
  takeProfit1Y?: number;
  takeProfit2Y?: number;
}

export interface AnalysisSession {
  id: string;
  userId: string;
  timestamp: string;
  imageFile: File;
  imageUrl: string;
  analysisResult: AnalysisResult;
  chatHistory: Message[];
}

export type SubscriptionStatus = 'Free' | 'Pro';
export type UserRole = 'user' | 'admin';

export interface User {
    id: string;
    email: string;
    passwordHash: string; // This will be a simple string for simulation
    subscriptionStatus: SubscriptionStatus;
    role: UserRole;
}

export interface AppSettings {
    stripePublicKey: string;
    stripeSecretKey: string;
    stripeMode: 'demo' | 'live';
    demoPriceId: string;
    livePriceId: string;
}

// Types for Loss Recovery Helper
export interface RecoveryPlanInput {
  initialCapital: number;
  currentCapital: number;
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  reasonForLoss: string;
  recoveryTimeframe: string;
}

export interface GrowthProjection {
  month: number;
  startingCapital: string;
  projectedReturn: string;
  endingCapital: string;
}

export interface RecoveryPlan {
  mindsetAndPsychology: {
    title: string;
    content: string;
  };
  riskManagement: {
    title: string;
    rules: string[];
  };
  strategyAdjustments: {
    title: string;
    content: string;
  };
  growthProjections: GrowthProjection[];
}

export interface DailyLog {
  id: string;
  date: string; // ISO string
  pnl: number;
  notes: string;
}

export interface RecoveryJourney {
  id: string;
  userId: string;
  startDate: string; // ISO string
  initialPlan: RecoveryPlan;
  planInput: RecoveryPlanInput;
  dailyLogs: DailyLog[];
  chatHistory: Message[];
}