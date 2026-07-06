import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Account, Holding } from '../types/index';
import { getAccounts, addHolding, updateHolding, deleteHolding } from '../data/store';
import { calculateAccountSummary, calculateHoldingSummary, formatCompact, formatPercent } from '../utils/calculations';
import HoldingsTable from './HoldingsTable';
import AddHoldingForm from './AddHoldingForm';

export default function AccountDetail() {
  const { accountId } = useParams<{ accountId: string }>();
  const [account, setAccount] = useState<Account | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editHoldingId, setEditHoldingId] = useState<string | null>(null);

  useEffect(() => {
    if (accountId) {
      const accounts = getAccounts();
      const found = accounts.find((a) => a.id === accountId);
      setAccount(found || null);
    }
  }, [accountId]);

  const refreshAccount = () => {
    if (accountId) {
      const accounts = getAccounts();
      const found = accounts.find((a) => a.id === accountId);
      setAccount(found || null);
    }
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-6xl">🔍</span>
        <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">账户未找到</h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">请检查链接是否正确</p>
        <Link to="/accounts" className="btn-primary mt-6">
          ← 返回账户列表
        </Link>
      </div>
    );
  }

  const handleAddHolding = (data: Omit<Holding, 'id' | 'updatedAt'>) => {
    addHolding(account.id, data);
    setShowAddForm(false);
    refreshAccount();
  };

  const handleEditHolding = (holdingId: string) => {
    setEditHoldingId(holdingId);
    setShowAddForm(true);
  };

  const handleUpdateHolding = (data: Omit<Holding, 'id' | 'updatedAt'>) => {
    if (editHoldingId) {
      updateHolding(account.id, editHoldingId, data);
      setShowAddForm(false);
      setEditHoldingId(null);
      refreshAccount();
    }
  };

  const handleDeleteHolding = (holdingId: string) => {
    if (window.confirm('确定要删除此持仓吗？')) {
      deleteHolding(account.id, holdingId);
      refreshAccount();
    }
  };

  const summary = calculateAccountSummary(account);
  const holdingSummaries = account.holdings.map(calculateHoldingSummary);

  const editHoldingData = editHoldingId
    ? account.holdings.find((h) => h.id === editHoldingId)
    : null;

  const typeLabels: Record<string, string> = {
    stock: '股票账户',
    fund: '基金账户',
    cryptocurrency: '加密货币账户',
    cash: '现金账户',
    other: '其他账户',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/accounts" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              账户管理
            </Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white">{account.name}</span>
          </div>
          <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{account.name}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {typeLabels[account.type] || account.type}
            {' · '}创建于 {new Date(account.createdAt).toLocaleDateString('zh-CN')}
          </p>
        </div>
        <Link to="/accounts" className="btn-secondary btn-sm">
          ← 返回
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card">
          <p className="stat-label">总市值</p>
          <p className="stat-value text-gray-900 dark:text-white">{formatCompact(summary.totalMarketValue)}</p>
        </div>
        <div className="card">
          <p className="stat-label">总成本</p>
          <p className="stat-value text-gray-900 dark:text-white">{formatCompact(summary.totalCost)}</p>
        </div>
        <div className="card">
          <p className="stat-label">总盈亏</p>
          <p className={`stat-value ${summary.totalProfitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {summary.totalProfitLoss >= 0 ? '+' : ''}{formatCompact(summary.totalProfitLoss)}
          </p>
        </div>
        <div className="card">
          <p className="stat-label">收益率</p>
          <p className="stat-value">
            <span className={`badge text-base ${summary.totalProfitLossPercent >= 0 ? 'badge-green' : 'badge-red'}`}>
              {formatPercent(summary.totalProfitLossPercent)}
            </span>
          </p>
        </div>
      </div>

      {/* Holdings section */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            持仓列表 ({account.holdings.length})
          </h3>
          <button
            onClick={() => {
              setEditHoldingId(null);
              setShowAddForm(!showAddForm);
            }}
            className="btn-primary btn-sm"
          >
            {showAddForm ? '✕ 关闭' : '＋ 添加持仓'}
          </button>
        </div>

        {showAddForm && (
          <div className="mb-6 rounded-lg border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-900/20">
            <h4 className="mb-3 text-sm font-semibold text-indigo-700 dark:text-indigo-400">
              {editHoldingData ? '编辑持仓' : '添加新持仓'}
            </h4>
            <AddHoldingForm
              onSubmit={editHoldingData ? handleUpdateHolding : handleAddHolding}
              onCancel={() => {
                setShowAddForm(false);
                setEditHoldingId(null);
              }}
              initialData={editHoldingData ? {
                assetName: editHoldingData.assetName,
                symbol: editHoldingData.symbol,
                quantity: editHoldingData.quantity,
                costPrice: editHoldingData.costPrice,
                currentPrice: editHoldingData.currentPrice,
                currency: editHoldingData.currency,
                category: editHoldingData.category,
              } : undefined}
            />
          </div>
        )}

        <HoldingsTable
          holdings={holdingSummaries}
          onEdit={handleEditHolding}
          onDelete={handleDeleteHolding}
        />
      </div>
    </div>
  );
}
