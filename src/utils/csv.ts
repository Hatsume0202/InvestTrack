import Papa from 'papaparse';
import type { Account, Holding, ImportResult, AssetCategory, Currency } from '../types/index';
import { calculateHoldingSummary } from './calculations';

const VALID_CATEGORIES: AssetCategory[] = ['stock', 'fund', 'cryptocurrency', 'cash', 'other'];
const VALID_CURRENCIES: Currency[] = ['CNY', 'USD', 'HKD', 'EUR', 'JPY', 'GBP'];

interface CsvRow {
  assetName?: string;
  symbol?: string;
  quantity?: string;
  costPrice?: string;
  currentPrice?: string;
  currency?: string;
  category?: string;
}

export function exportToCsv(accounts: Account[]): string {
  const rows: Record<string, string | number>[] = [];

  for (const account of accounts) {
    for (const holding of account.holdings) {
      const summary = calculateHoldingSummary(holding);
      rows.push({
        账户名称: account.name,
        账户类型: account.type,
        资产名称: holding.assetName,
        代码: holding.symbol,
        数量: holding.quantity,
        成本价: holding.costPrice,
        当前价: holding.currentPrice,
        币种: holding.currency,
        品种: holding.category,
        总市值: summary.totalMarketValue,
        总成本: summary.totalCost,
        盈亏: summary.profitLoss,
        盈亏百分比: summary.profitLossPercent,
        更新时间: holding.updatedAt,
      });
    }
  }

  return Papa.unparse(rows);
}

export function exportToJson(accounts: Account[]): string {
  return JSON.stringify(accounts, null, 2);
}

export function importFromCsv(csvContent: string): ImportResult {
  try {
    const result = Papa.parse<CsvRow>(csvContent, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h: string) => h.trim(),
    });

    if (result.errors.length > 0 && result.data.length === 0) {
      return {
        success: false,
        message: `CSV 解析错误: ${result.errors[0].message}`,
      };
    }

    if (result.data.length === 0) {
      return {
        success: false,
        message: 'CSV 文件为空或格式不正确',
      };
    }

    const holdings: Omit<Holding, 'id' | 'updatedAt'>[] = [];
    const errors: string[] = [];

    // Map different possible column names
    const findField = (row: CsvRow, names: string[]): string | undefined => {
      const keys = Object.keys(row);
      for (const name of names) {
        const found = keys.find((k) => k.toLowerCase() === name.toLowerCase());
        if (found) return row[found as keyof CsvRow];
        // Also try matching without special chars
        const normalized = keys.find(
          (k) => k.replace(/[_\s]/g, '').toLowerCase() === name.replace(/[_\s]/g, '').toLowerCase(),
        );
        if (normalized) return row[normalized as keyof CsvRow];
      }
      return undefined;
    };

    for (let i = 0; i < result.data.length; i++) {
      const row = result.data[i];
      const rowNum = i + 2; // +2 because 1-indexed + header row

      const assetName = findField(row, ['assetName', 'asset_name', '资产名称', '名称', 'name']);
      const symbol = findField(row, ['symbol', '代码', 'ticker']);
      const quantityStr = findField(row, ['quantity', '数量', 'shares', 'amount']);
      const costPriceStr = findField(row, ['costPrice', 'cost_price', '成本价', 'cost', 'costPrice']);
      const currentPriceStr = findField(row, ['currentPrice', 'current_price', '当前价', 'currentPrice', 'price']);
      const currencyStr = findField(row, ['currency', '币种', '货币']);
      const categoryStr = findField(row, ['category', '品种', '类别', 'type']);

      if (!assetName) {
        errors.push(`第 ${rowNum} 行: 缺少资产名称`);
        continue;
      }

      const quantity = parseFloat(quantityStr || '');
      if (isNaN(quantity) || quantity <= 0) {
        errors.push(`第 ${rowNum} 行: 数量无效 ("${quantityStr}")`);
        continue;
      }

      const costPrice = parseFloat(costPriceStr || '');
      if (isNaN(costPrice) || costPrice < 0) {
        errors.push(`第 ${rowNum} 行: 成本价无效 ("${costPriceStr}")`);
        continue;
      }

      const currentPrice = parseFloat(currentPriceStr || '');
      if (isNaN(currentPrice) || currentPrice < 0) {
        errors.push(`第 ${rowNum} 行: 当前价无效 ("${currentPriceStr}")`);
        continue;
      }

      const currency = currencyStr && VALID_CURRENCIES.includes(currencyStr as Currency)
        ? (currencyStr as Currency)
        : 'CNY';

      const category = categoryStr && VALID_CATEGORIES.includes(categoryStr as AssetCategory)
        ? (categoryStr as AssetCategory)
        : 'other';

      holdings.push({
        assetName,
        symbol: symbol || assetName,
        quantity,
        costPrice,
        currentPrice,
        currency,
        category,
      });
    }

    if (holdings.length === 0) {
      return {
        success: false,
        message: `没有有效的持仓数据可导入。${errors.length > 0 ? `错误: ${errors.join('; ')}` : ''}`,
      };
    }

    let message = `成功解析 ${holdings.length} 条持仓记录`;
    if (errors.length > 0) {
      message += `，${errors.length} 条跳过 (${errors.join('; ')})`;
    }

    return {
      success: true,
      message,
      holdings,
    };
  } catch (error) {
    return {
      success: false,
      message: `导入失败: ${error instanceof Error ? error.message : '未知错误'}`,
    };
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
