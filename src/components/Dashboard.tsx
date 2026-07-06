import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Account, AccountSummary, HoldingSummary } from '../types/index';
import { getAccounts } from '../data/store';
import {
  calculateGlobalSummary,
  calculateAccountSummary,
  calculateHoldingSummary,
  formatPercent,
  formatCompact,
} from '../utils/calculations';

function StatCard({
  title,
  value,
  change,
  changeLabel,
  gradient,
  icon,
  delay,
}: {
  title: string;
  value: string;
  change?: { value: string; positive: boolean };
  changeLabel?: string;
  gradient: string;
  icon: string;
  delay: number;
}) {
  return (
    <div
      className="card-gradient animate-fade-in"
      style={{
        background: gradient,
        animationDelay: `${delay}ms`,
        animationFillMode: 'both',
      }}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-white/80">{title}</p>
          <span className="text-xl">{icon}</span>
        </div>
        <p className="stat-value mt-2 text-white">{value}</p>
        {change && (
          <p className="mt-1 flex items-center gap-1 text-sm text-white/80">
            <span className={change.positive ? 'text-green-300' : 'text-red-300'}>
              {change.positive ? '▲' : '▼'} {change.value}
            </span>
            {changeLabel && <span>{changeLabel}</span>}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [recentHoldings, setRecentHoldings] = useState<HoldingSummary[]>([]);

  useEffect(() => {
    const data = getAccounts();
    setAccounts(data);

    // Get top holdings by absolute profit/loss
    const allHoldings: HoldingSummary[] = [];
    for (const account of data) {
      for (const holding of account.holdings) {
        allHoldings.push(calculateHoldingSummary(holding));
      }
    }
    allHoldings.sort((a, b) => Math.abs(b.profitLoss) - Math.abs(a.profitLoss));
    setRecentHoldings(allHoldings.slice(0, 5));
  }, []);

  const global = useMemo(() => calculateGlobalSummary(accounts), [accounts]);
  const accountSummaries = useMemo(
    () => accounts.map(calculateAccountSummary),
    [accounts],
  );

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-6xl">📭</span>
        <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">还没有账户</h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">点击下方按钮创建您的第一个投资账户</p>
        <Link to="/accounts" className="btn-primary mt-6">
          💼 前往账户管理
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">投资仪表盘</h2>
        <p className="mt-1 text-gray-500 dark:text-gray-400">您的投资组合总览</p>
      </div>

      {/* Overview cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="总资产"
          value={formatCompact(global.totalMarketValue)}
          change={{
            value: formatPercent(global.totalProfitLossPercent),
            positive: global.totalProfitLoss >= 0,
          }}
          changeLabel="总收益率"
          gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
          icon="💰"
          delay={0}
        />
        <StatCard
          title="总收益"
          value={`${global.totalProfitLoss >= 0 ? '+' : ''}${formatCompact(global.totalProfitLoss)}`}
          change={{
            value: formatCompact(Math.abs(global.totalProfitLoss)),
            positive: global.totalProfitLoss >= 0,
          }}
          changeLabel={global.totalProfitLoss >= 0 ? '盈利' : '亏损'}
          gradient={global.totalProfitLoss >= 0 ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)'}
          icon={global.totalProfitLoss >= 0 ? '📈' : '📉'}
          delay={100}
        />
        <StatCard
          title="总投入"
          value={formatCompact(global.totalCost)}
          gradient="linear-gradient(135deg, #3b82f6, #2563eb)"
          icon="💳"
          delay={200}
        />
        <StatCard
          title="账户数量"
          value={String(global.accountCount)}
          change={{
            value: String(global.holdingCount),
            positive: true,
          }}
          changeLabel="总持仓"
          gradient="linear-gradient(135deg, #f59e0b, #d97706)"
          icon="📋"
          delay={300}
        />
      </div>

      {/* Account summaries */}
      <div className="card">
        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">账户概览</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">账户</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">持仓数</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">总市值</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">总成本</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">盈亏</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">收益率</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400"></th>
              </tr>
            </thead>
            <tbody>
              {accountSummaries.map((summary: AccountSummary, i: number) => (
                <tr
                  key={summary.id}
                  className="animate-fade-in border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-700/30"
                  style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
                >
                  <td className="py-3">
                    <Link
                      to={`/accounts/${summary.id}`}
                      className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                      {summary.name}
                    </Link>
                  </td>
                  <td className="py-3 text-gray-600 dark:text-gray-400">{summary.holdingCount}</td>
                  <td className="py-3 font-medium">{formatCompact(summary.totalMarketValue)}</td>
                  <td className="py-3 text-gray-600 dark:text-gray-400">{formatCompact(summary.totalCost)}</td>
                  <td className={`py-3 font-medium ${summary.totalProfitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {summary.totalProfitLoss >= 0 ? '+' : ''}{formatCompact(summary.totalProfitLoss)}
                  </td>
                  <td className="py-3">
                    <span className={`badge ${summary.totalProfitLossPercent >= 0 ? 'badge-green' : 'badge-red'}`}>
                      {formatPercent(summary.totalProfitLossPercent)}
                    </span>
                  </td>
                  <td className="py-3">
                    <Link
                      to={`/accounts/${summary.id}`}
                      className="text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                      详情 →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Holdings with biggest impact */}
      {recentHoldings.length > 0 && (
        <div className="card">
          <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">持仓变动 TOP 5</h3>
          <div className="space-y-3">
            {recentHoldings.map((h: HoldingSummary, i: number) => (
              <div
                key={h.id}
                className="animate-fade-in flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50"
                style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${
                    h.profitLoss >= 0 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {h.profitLoss >= 0 ? '📈' : '📉'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{h.assetName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {h.symbol} · {h.quantity} 股 · {formatCompact(h.totalCost)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${h.profitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {h.profitLoss >= 0 ? '+' : ''}{formatCompact(h.profitLoss)}
                  </p>
                  <p className={`text-xs ${h.profitLossPercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatPercent(h.profitLossPercent)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
