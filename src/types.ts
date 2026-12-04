export type Language = 'bn' | 'en';

export type PageType = 'home' | 'invest' | 'account' | 'team' | 'tasks';

export interface VIPPackage {
  id: string;
  name: string;
  icon: string;
  ads: number;
  days: number;
  durationText?: string;
  price: number;
  daily: number;
  total: number;
  popular?: boolean;
}

export interface InvestmentRecord {
  id: string;
  amount: number;
  dailyProfit: number;
  totalProfit: number;
  days: number;
  createdAt: string;
  collectedAmount: number;
  lastCollectedDate?: string;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'vip_unlock' | 'fd_invest' | 'ad_earning' | 'referral_bonus';
  title: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending' | 'rejected';
  method?: 'bkash' | 'nagad' | 'balance';
  trxId?: string;
  accountNumber?: string;
}

export interface UserProfile {
  username: string;
  phone: string;
  balance: number;
  currentVip: string | null;
  vipExpiryDate?: string;
  todayIncome: number;
  yesterdayIncome: number;
  monthIncome: number;
  totalIncome: number;
  referralCode: string;
  teamMembers: number;
  teamCommission: number;
  adsCompletedToday: number;
  isAdmin?: boolean;
  role?: 'admin' | 'user';
}

export interface AdTask {
  id: string;
  title: string;
  sponsor: string;
  category: string;
  reward: number;
  duration: number; // in seconds
  description: string;
  url?: string;
  tag: string;
}

export interface WinnerItem {
  id: string;
  name: string;
  phone: string;
  prize: string;
  prizeAmount?: string;
  imageUrl?: string;
  category: string;
  timeAgo: string;
  date: string;
}

export interface LiveUser {
  id: string;
  phone: string;
  name: string;
  joinedTime: string;
  vipTier?: string;
  location?: string;
}
