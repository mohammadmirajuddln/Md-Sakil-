import { VIPPackage, AdTask } from '../types';

export const VIP_PACKAGES: VIPPackage[] = [
  { id: 'a1', name: 'A1', icon: 'crown', ads: 2, days: 180, durationText: '৬ মাস', price: 3000, daily: 100.00, total: 18000.00, popular: true },
  { id: 'a2', name: 'A2', icon: 'award', ads: 4, days: 180, durationText: '৬ মাস', price: 9000, daily: 400.00, total: 72000.00, popular: false },
  { id: 'a3', name: 'A3', icon: 'zap', ads: 8, days: 180, durationText: '৬ মাস', price: 23500, daily: 1100.00, total: 198000.00, popular: false },
  { id: 'a4', name: 'A4', icon: 'sparkles', ads: 12, days: 180, durationText: '৬ মাস', price: 52000, daily: 2500.00, total: 450000.00, popular: false },
  { id: 'a5', name: 'A5', icon: 'gem', ads: 16, days: 180, durationText: '৬ মাস', price: 70000, daily: 3400.00, total: 612000.00, popular: false },
  { id: 'a6', name: 'A6', icon: 'feather', ads: 20, days: 180, durationText: '৬ মাস', price: 90000, daily: 4500.00, total: 810000.00, popular: false },
  { id: 'a7', name: 'A7', icon: 'shield', ads: 25, days: 180, durationText: '৬ মাস', price: 140000, daily: 7200.00, total: 1296000.00, popular: false },
  { id: 'a8', name: 'A8', icon: 'flame', ads: 30, days: 180, durationText: '৬ মাস', price: 200000, daily: 10500.00, total: 1890000.00, popular: false },
  { id: 'a9', name: 'A9', icon: 'star', ads: 40, days: 180, durationText: '৬ মাস', price: 300000, daily: 16000.00, total: 2880000.00, popular: false },
  { id: 'a10', name: 'A10', icon: 'trophy', ads: 50, days: 180, durationText: '৬ মাস', price: 450000, daily: 25000.00, total: 4500000.00, popular: false }
];

export const SPONSORED_ADS: AdTask[] = [
  {
    id: 'ad-1',
    title: 'Daraz Bangladesh Mega Shopping Festival',
    sponsor: 'Daraz Bangladesh',
    category: 'E-Commerce',
    reward: 50.00,
    duration: 5,
    description: 'Explore verified deals, flash sales, up to 70% voucher discounts across top smartphone and electronics brands in Bangladesh.',
    tag: 'Mega Deal'
  },
  {
    id: 'ad-2',
    title: 'bKash Send Money & Cashback Offer',
    sponsor: 'bKash Limited',
    category: 'Fintech',
    reward: 50.00,
    duration: 5,
    description: 'Get instant cashback on bill pay, merchant payments, and priority send money across 5 Priyo numbers with 0 fee.',
    tag: 'Fintech Special'
  },
  {
    id: 'ad-3',
    title: 'Walton Smart Inverter Refrigerator & TV',
    sponsor: 'Walton Hi-Tech',
    category: 'Electronics',
    reward: 100.00,
    duration: 5,
    description: 'Save electricity up to 70% with intelligent inverter technology and 12-year compressor replacement warranty.',
    tag: 'Official Warranty'
  },
  {
    id: 'ad-4',
    title: 'Nagad Dak Bivag Mega Lakhpati Campaign',
    sponsor: 'Nagad BD',
    category: 'Fintech',
    reward: 100.00,
    duration: 5,
    description: 'Lowest cashout rate in Bangladesh. Recharging and paying utility bills now gives you chance to win BMW and bikes.',
    tag: 'Top Offer'
  },
  {
    id: 'ad-5',
    title: 'Grameenphone Super 4G Fast Pack',
    sponsor: 'Grameenphone Ltd',
    category: 'Telecom',
    reward: 150.00,
    duration: 5,
    description: 'Experience lightning fast internet with 30GB high-speed 4G data pack valid for 30 days plus unlimited social pack.',
    tag: '4G Data'
  },
  {
    id: 'ad-6',
    title: 'Aarong Handcrafted Silk & Festive Wear',
    sponsor: 'BRAC Aarong',
    category: 'Fashion',
    reward: 150.00,
    duration: 5,
    description: 'Discover ethnic Bangladeshi craftsmanship, traditional sarees, panjabis and artisan home decor collections.',
    tag: 'Artisan Collection'
  }
];

export const INITIAL_TRANSACTIONS: any[] = [];
