export type Currency = 'CNY' | 'USD' | 'HKD' | 'EUR' | 'JPY' | 'GBP';

export type AssetCategory = 'stock' | 'fund' | 'cryptocurrency' | 'cash' | 'other';

export interface Holding {
  id: string;
  assetName: string;
  symbol: string;
  quantity: number;
  costPrice: number;
  currentPrice: number;
  currency: Currency;
  category: AssetCategory;
  updatedAt: string;
}

export interface Account {
  id: string;
  name: string;
  type: string;
  holdings: Holding[];
  createdAt: string;
  updatedAt: string;
}

export interface AccountSummary {
  id: string;
  name: string;
  type: string;
  totalMarketValue: number;
  totalCost: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  holdingCount: number;
}

export interface HoldingSummary extends Holding {
  totalMarketValue: number;
  totalCost: number;
  profitLoss: number;
  profitLossPercent: number;
}

export interface GlobalSummary {
  totalMarketValue: number;
  totalCost: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  accountCount: number;
  holdingCount: number;
}

export interface CategoryAllocation {
  category: string;
  label: string;
  value: number;
  color: string;
}

export interface AccountAllocation {
  name: string;
  value: number;
  color: string;
}

export interface ImportResult {
  success: boolean;
  message: string;
  holdings?: Omit<Holding, 'id' | 'updatedAt'>[];
}

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  CNY: '¥',
  USD: '$',
  HKD: 'HK$',
  EUR: '€',
  JPY: '¥',
  GBP: '£',
};

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  stock: '股票',
  fund: '基金',
  cryptocurrency: '加密货币',
  cash: '现金',
  other: '其他',
};

export const CATEGORY_COLORS: Record<AssetCategory, string> = {
  stock: '#6366f1',
  fund: '#10b981',
  cryptocurrency: '#f59e0b',
  cash: '#3b82f6',
  other: '#8b5cf6',
};
