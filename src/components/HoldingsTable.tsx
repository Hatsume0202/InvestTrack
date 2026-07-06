import type { HoldingSummary } from '../types/index';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface HoldingsTableProps {
  holdings: HoldingSummary[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function HoldingsTable({ holdings, onEdit, onDelete }: HoldingsTableProps) {
  if (holdings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <span className="text-4xl">📭</span>
        <p className="mt-3 text-gray-500 dark:text-gray-400">暂无持仓数据</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">点击上方「添加持仓」按钮添加</p>
      </div>
    );
  }

  const typeLabels: Record<string, string> = {
    stock: '股票',
    fund: '基金',
    cryptocurrency: '加密货币',
    cash: '现金',
    other: '其他',
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">资产名称</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">代码</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">品种</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">数量</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">成本价</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">当前价</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">总市值</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">总成本</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">盈亏</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">收益率</th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">操作</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((h, i) => (
            <tr
              key={h.id}
              className="animate-fade-in border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-700/30"
              style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
            >
              <td className="py-3 font-medium text-gray-900 dark:text-white">{h.assetName}</td>
              <td className="py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{h.symbol}</td>
              <td className="py-3">
                <span className="badge-blue">{typeLabels[h.category] || h.category}</span>
              </td>
              <td className="py-3 text-gray-600 dark:text-gray-400">{h.quantity}</td>
              <td className="py-3 text-gray-600 dark:text-gray-400">
                {formatCurrency(h.costPrice, h.currency)}
              </td>
              <td className="py-3 font-medium text-gray-900 dark:text-white">
                {formatCurrency(h.currentPrice, h.currency)}
              </td>
              <td className="py-3 font-medium text-gray-900 dark:text-white">
                {formatCurrency(h.totalMarketValue, h.currency)}
              </td>
              <td className="py-3 text-gray-600 dark:text-gray-400">
                {formatCurrency(h.totalCost, h.currency)}
              </td>
              <td className={`py-3 font-medium ${
                h.profitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {h.profitLoss >= 0 ? '+' : ''}{formatCurrency(h.profitLoss, h.currency)}
              </td>
              <td className="py-3">
                <span className={`badge ${h.profitLossPercent >= 0 ? 'badge-green' : 'badge-red'}`}>
                  {formatPercent(h.profitLossPercent)}
                </span>
              </td>
              <td className="py-3">
                <div className="flex gap-1">
                  <button
                    onClick={() => onEdit(h.id)}
                    className="rounded p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                    title="编辑"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDelete(h.id)}
                    className="rounded p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    title="删除"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
