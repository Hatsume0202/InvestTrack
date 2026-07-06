import { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Pie, Doughnut } from 'react-chartjs-2';
import type { Account } from '../types/index';
import { getAccounts } from '../data/store';
import {
  calculateCategoryAllocation,
  calculateAccountAllocation,
  calculateGlobalSummary,
  calculateAccountSummary,
  formatCompact,
  formatPercent,
} from '../utils/calculations';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AssetAllocation() {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const globalSummary = useMemo(() => calculateGlobalSummary(accounts), [accounts]);
  const categoryData = useMemo(() => calculateCategoryAllocation(accounts), [accounts]);
  const accountData = useMemo(() => calculateAccountAllocation(accounts), [accounts]);

  const categoryChartData = {
    labels: categoryData.map((c) => c.label),
    datasets: [
      {
        data: categoryData.map((c) => c.value),
        backgroundColor: categoryData.map((c) => c.color),
        borderColor: categoryData.map((c) => c.color),
        borderWidth: 2,
        hoverOffset: 20,
      },
    ],
  };

  const accountChartData = {
    labels: accountData.map((a) => a.name),
    datasets: [
      {
        data: accountData.map((a) => a.value),
        backgroundColor: accountData.map((a) => a.color),
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 20,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 16,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 12,
          },
          color: document.documentElement.classList.contains('dark') ? '#d1d5db' : '#6b7280',
        },
      },
      tooltip: {
        backgroundColor: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
        titleColor: document.documentElement.classList.contains('dark') ? '#f3f4f6' : '#111827',
        bodyColor: document.documentElement.classList.contains('dark') ? '#d1d5db' : '#6b7280',
        borderColor: document.documentElement.classList.contains('dark') ? '#374151' : '#e5e7eb',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: function (context: { label: string; parsed: number; dataset: { data: number[] } }) {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percent = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : '0';
            const value = formatCompact(context.parsed);
            return `${context.label}: ${value} (${percent}%)`;
          },
        },
      },
    },
  };

  if (accounts.length === 0 || globalSummary.holdingCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-6xl">📊</span>
        <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">暂无数据</h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">添加持仓后即可查看资产配置图表</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">资产配置</h2>
        <p className="mt-1 text-gray-500 dark:text-gray-400">可视化您的投资组合分布</p>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="stat-label">总资产</p>
          <p className="stat-value text-gray-900 dark:text-white">{formatCompact(globalSummary.totalMarketValue)}</p>
        </div>
        <div className="card">
          <p className="stat-label">持仓总数</p>
          <p className="stat-value text-gray-900 dark:text-white">{globalSummary.holdingCount}</p>
        </div>
        <div className="card">
          <p className="stat-label">账户数量</p>
          <p className="stat-value text-gray-900 dark:text-white">{globalSummary.accountCount}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">资产类别分布</h3>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">按品种分类的资产比例</p>
          {categoryData.length > 0 ? (
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                <Pie data={categoryChartData} options={chartOptions} />
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-gray-400">暂无分类数据</p>
          )}
        </div>

        <div className="card">
          <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">各账户占比</h3>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">各账户资产占总资产比例</p>
          {accountData.length > 0 ? (
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                <Doughnut data={accountChartData} options={chartOptions} />
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-gray-400">暂无账户数据</p>
          )}
        </div>
      </div>

      {/* Details table */}
      <div className="card">
        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">分类详情</h3>
        {categoryData.length > 0 ? (
          <div className="space-y-3">
            {categoryData.map((cat) => {
              const percent = globalSummary.totalMarketValue > 0
                ? (cat.value / globalSummary.totalMarketValue) * 100
                : 0;
              return (
                <div key={cat.category} className="animate-fade-in">
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-gray-700 dark:text-gray-300">{cat.label}</span>
                    </div>
                    <span className="text-gray-500 dark:text-gray-400">
                      {formatCompact(cat.value)} ({percent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-400">暂无数据</p>
        )}
      </div>

      {/* Account details */}
      <div className="card">
        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">各账户资产详情</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">账户</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">总市值</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">占总资产</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">持仓数</th>
                <th className="pb-3 font-medium text-gray-500 dark:text-gray-400">收益率</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => {
                const s = calculateAccountSummary(acc);
                const pct = globalSummary.totalMarketValue > 0
                  ? (s.totalMarketValue / globalSummary.totalMarketValue) * 100
                  : 0;
                return (
                  <tr
                    key={acc.id}
                    className="border-b border-gray-100 dark:border-gray-700/50"
                  >
                    <td className="py-3 font-medium text-gray-900 dark:text-white">{acc.name}</td>
                    <td className="py-3">{formatCompact(s.totalMarketValue)}</td>
                    <td className="py-3 text-gray-500 dark:text-gray-400">{pct.toFixed(1)}%</td>
                    <td className="py-3 text-gray-500 dark:text-gray-400">{s.holdingCount}</td>
                    <td className="py-3">
                      <span className={`badge ${s.totalProfitLossPercent >= 0 ? 'badge-green' : 'badge-red'}`}>
                        {formatPercent(s.totalProfitLossPercent)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
