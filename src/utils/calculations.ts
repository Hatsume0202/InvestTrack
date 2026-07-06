import type {
  Account,
  Holding,
  HoldingSummary,
  AccountSummary,
  GlobalSummary,
  CategoryAllocation,
  AccountAllocation,
  AssetCategory,
} from '../types/index';
import { CATEGORY_COLORS, CATEGORY_LABELS, CURRENCY_SYMBOLS } from '../types/index';

export function calculateHoldingSummary(holding: Holding): HoldingSummary {
  const totalMarketValue = holding.quantity * holding.currentPrice;
  const totalCost = holding.quantity * holding.costPrice;
  const profitLoss = totalMarketValue - totalCost;
  const profitLossPercent = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;

  return {
    ...holding,
    totalMarketValue,
    totalCost,
    profitLoss,
    profitLossPercent,
  };
}

export function calculateAccountSummary(account: Account): AccountSummary {
  const holdings = account.holdings.map(calculateHoldingSummary);

  const totalMarketValue = holdings.reduce((sum, h) => sum + h.totalMarketValue, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.totalCost, 0);
  const totalProfitLoss = totalMarketValue - totalCost;
  const totalProfitLossPercent = totalCost > 0 ? (totalProfitLoss / totalCost) * 100 : 0;

  return {
    id: account.id,
    name: account.name,
    type: account.type,
    totalMarketValue,
    totalCost,
    totalProfitLoss,
    totalProfitLossPercent,
    holdingCount: account.holdings.length,
  };
}

export function calculateGlobalSummary(accounts: Account[]): GlobalSummary {
  const summaries = accounts.map(calculateAccountSummary);

  const totalMarketValue = summaries.reduce((sum, a) => sum + a.totalMarketValue, 0);
  const totalCost = summaries.reduce((sum, a) => sum + a.totalCost, 0);
  const totalProfitLoss = totalMarketValue - totalCost;
  const totalProfitLossPercent = totalCost > 0 ? (totalProfitLoss / totalCost) * 100 : 0;

  return {
    totalMarketValue,
    totalCost,
    totalProfitLoss,
    totalProfitLossPercent,
    accountCount: accounts.length,
    holdingCount: accounts.reduce((sum, a) => sum + a.holdings.length, 0),
  };
}

export function calculateCategoryAllocation(accounts: Account[]): CategoryAllocation[] {
  const categories = new Map<string, { value: number; label: string; color: string }>();

  for (const account of accounts) {
    for (const holding of account.holdings) {
      const summary = calculateHoldingSummary(holding);
      const existing = categories.get(holding.category);
      if (existing) {
        existing.value += summary.totalMarketValue;
      } else {
        categories.set(holding.category, {
          value: summary.totalMarketValue,
          label: CATEGORY_LABELS[holding.category as AssetCategory] || holding.category,
          color: CATEGORY_COLORS[holding.category as AssetCategory] || '#8b5cf6',
        });
      }
    }
  }

  return Array.from(categories.entries())
    .map(([key, val]) => ({
      category: key,
      label: val.label,
      value: val.value,
      color: val.color,
    }))
    .sort((a, b) => b.value - a.value);
}

export function calculateAccountAllocation(accounts: Account[]): AccountAllocation[] {
  const colors = [
    '#6366f1', '#10b981', '#f59e0b', '#3b82f6',
    '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6',
  ];

  return accounts.map((account, index) => {
    const summary = calculateAccountSummary(account);
    return {
      name: account.name,
      value: summary.totalMarketValue,
      color: colors[index % colors.length],
    };
  });
}

export function formatCurrency(value: number, currency: string = 'CNY'): string {
  const symbol = CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS] || '';
  const formatted = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? '-' : ''}${symbol}${formatted}`;
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function formatCompact(value: number, currency: string = 'CNY'): string {
  const symbol = CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS] || '';
  const abs = Math.abs(value);
  let formatted: string;

  if (abs >= 1_0000_0000) {
    formatted = `${(abs / 1_0000_0000).toFixed(2)}亿`;
  } else if (abs >= 1_0000) {
    formatted = `${(abs / 1_0000).toFixed(2)}万`;
  } else {
    formatted = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return `${value < 0 ? '-' : ''}${symbol}${formatted}`;
}
