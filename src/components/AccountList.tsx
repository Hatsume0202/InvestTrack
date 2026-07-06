import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Account } from '../types/index';
import { getAccounts, addAccount, updateAccount, deleteAccount, resetToSampleData } from '../data/store';
import { calculateAccountSummary, formatCompact, formatPercent } from '../utils/calculations';

const ACCOUNT_TYPES = [
  { value: 'stock', label: '股票账户' },
  { value: 'fund', label: '基金账户' },
  { value: 'cryptocurrency', label: '加密货币账户' },
  { value: 'cash', label: '现金账户' },
  { value: 'other', label: '其他账户' },
];

export default function AccountList() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editAccount, setEditAccount] = useState<Account | null>(null);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('stock');
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const refreshAccounts = () => {
    setAccounts(getAccounts());
  };

  const handleAdd = () => {
    if (!newName.trim()) {
      setError('请输入账户名称');
      return;
    }
    if (editAccount) {
      updateAccount(editAccount.id, { name: newName.trim(), type: newType });
    } else {
      addAccount(newName.trim(), newType);
    }
    setShowAddModal(false);
    setEditAccount(null);
    setNewName('');
    setNewType('stock');
    setError('');
    refreshAccounts();
  };

  const handleEdit = (account: Account) => {
    setEditAccount(account);
    setNewName(account.name);
    setNewType(account.type);
    setShowAddModal(true);
    setError('');
  };

  const handleDelete = (id: string) => {
    deleteAccount(id);
    setShowDeleteConfirm(null);
    refreshAccounts();
  };

  const handleReset = () => {
    if (window.confirm('确定要重置为示例数据吗？当前所有数据将被覆盖。')) {
      resetToSampleData();
      refreshAccounts();
    }
  };

  const openAddModal = () => {
    setEditAccount(null);
    setNewName('');
    setNewType('stock');
    setShowAddModal(true);
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">账户管理</h2>
          <p className="mt-1 text-gray-500 dark:text-gray-400">管理您的所有投资账户</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset} className="btn-secondary btn-sm">
            🔄 重置示例数据
          </button>
          <button onClick={openAddModal} className="btn-primary">
            ＋ 新建账户
          </button>
        </div>
      </div>

      {accounts.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16">
          <span className="text-6xl">🏦</span>
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">还没有账户</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">创建您的第一个投资账户开始追踪</p>
          <div className="mt-6 flex gap-3">
            <button onClick={openAddModal} className="btn-primary">
              ＋ 新建账户
            </button>
            <button onClick={handleReset} className="btn-secondary">
              🔄 加载示例数据
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account, i) => {
            const summary = calculateAccountSummary(account);
            return (
              <div
                key={account.id}
                className="animate-fade-in card group"
                style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-xl dark:bg-indigo-900/30">
                      {account.type === 'stock' ? '📈' : account.type === 'fund' ? '📊' : account.type === 'cryptocurrency' ? '₿' : '💵'}
                    </div>
                    <div>
                      <Link
                        to={`/accounts/${account.id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                      >
                        {account.name}
                      </Link>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {ACCOUNT_TYPES.find((t) => t.value === account.type)?.label || account.type}
                        {' · '}{account.holdings.length} 个持仓
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => handleEdit(account)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                      title="编辑"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(account.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                      title="删除"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                  <div>
                    <p className="stat-label">总市值</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCompact(summary.totalMarketValue)}
                    </p>
                  </div>
                  <div>
                    <p className="stat-label">总盈亏</p>
                    <p className={`text-sm font-semibold ${summary.totalProfitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {summary.totalProfitLoss >= 0 ? '+' : ''}{formatCompact(summary.totalProfitLoss)}
                    </p>
                  </div>
                  <div>
                    <p className="stat-label">总成本</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{formatCompact(summary.totalCost)}</p>
                  </div>
                  <div>
                    <p className="stat-label">收益率</p>
                    <span className={`badge ${summary.totalProfitLossPercent >= 0 ? 'badge-green' : 'badge-red'}`}>
                      {formatPercent(summary.totalProfitLossPercent)}
                    </span>
                  </div>
                </div>

                {account.holdings.length > 0 && (
                  <div className="mt-3">
                    <Link
                      to={`/accounts/${account.id}`}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                      查看详情 →
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {editAccount ? '编辑账户' : '新建账户'}
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <label className="label">账户名称</label>
                <input
                  className={`input ${error ? 'input-error' : ''}`}
                  value={newName}
                  onChange={(e) => { setNewName(e.target.value); setError(''); }}
                  placeholder="例如：A股账户"
                  autoFocus
                />
                {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
              </div>

              <div>
                <label className="label">账户类型</label>
                <select
                  className="input"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                >
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => { setShowAddModal(false); setEditAccount(null); }}
                className="btn-secondary"
              >
                取消
              </button>
              <button onClick={handleAdd} className="btn-primary">
                {editAccount ? '保存' : '创建'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">确认删除</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              确定要删除此账户吗？账户内所有持仓数据将被永久删除，此操作不可撤销。
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowDeleteConfirm(null)} className="btn-secondary">
                取消
              </button>
              <button onClick={() => handleDelete(showDeleteConfirm)} className="btn-danger">
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
