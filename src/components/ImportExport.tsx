import { useState, useEffect, useRef } from 'react';
import type { Account } from '../types/index';
import { getAccounts, addHolding, addAccount } from '../data/store';
import { exportToCsv, exportToJson, importFromCsv, downloadFile } from '../utils/csv';

export default function ImportExport() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [importMode, setImportMode] = useState<'csv' | 'json'>('csv');
  const [targetAccount, setTargetAccount] = useState<string>('');
  const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const refreshAccounts = () => {
    setAccounts(getAccounts());
  };

  const handleExportCsv = () => {
    const csv = exportToCsv(accounts);
    downloadFile(csv, `investtrack-export-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    const json = exportToJson(accounts);
    downloadFile(json, `investtrack-export-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportResult(null);

    try {
      const content = await file.text();
      const result = importFromCsv(content);

      if (!result.success || !result.holdings) {
        setImportResult({ success: false, message: result.message });
        setIsImporting(false);
        return;
      }

      // Determine target account
      let targetId = targetAccount;

      // If "new account" is selected, create one
      if (targetAccount === '__new__') {
        if (!newAccountName.trim()) {
          setImportResult({ success: false, message: '请输入新账户名称' });
          setIsImporting(false);
          return;
        }
        const updatedAccounts = addAccount(newAccountName.trim(), 'stock');
        const newAccount = updatedAccounts[updatedAccounts.length - 1];
        targetId = newAccount.id;
        setAccounts(updatedAccounts);
        setTargetAccount(targetId);
      }

      if (!targetId) {
        setImportResult({ success: false, message: '请选择目标账户' });
        setIsImporting(false);
        return;
      }

      // Add each holding to the target account
      let imported = 0;
      for (const holding of result.holdings) {
        addHolding(targetId, holding);
        imported++;
      }

      refreshAccounts();
      setImportResult({
        success: true,
        message: `成功导入 ${imported} 条持仓记录到目标账户`,
      });

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      setImportResult({
        success: false,
        message: `导入失败: ${error instanceof Error ? error.message : '未知错误'}`,
      });
    } finally {
      setIsImporting(false);
    }
  };

  const hasAccounts = accounts.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">导入导出</h2>
        <p className="mt-1 text-gray-500 dark:text-gray-400">导入或导出您的投资数据</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Export */}
        <div className="card">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">📤 导出数据</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              将所有账户和持仓数据导出为文件
            </p>
          </div>

          {!hasAccounts ? (
            <div className="rounded-lg bg-gray-50 py-8 text-center dark:bg-gray-700/50">
              <p className="text-gray-400">暂无数据可导出</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <h4 className="font-medium text-gray-900 dark:text-white">CSV 格式</h4>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  适用于 Excel / WPS 等表格软件打开
                </p>
                <button onClick={handleExportCsv} className="btn-primary mt-3 btn-sm">
                  ⬇️ 导出 CSV
                </button>
              </div>

              <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <h4 className="font-medium text-gray-900 dark:text-white">JSON 格式</h4>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  完整的结构化数据，适用于备份和恢复
                </p>
                <button onClick={handleExportJson} className="btn-primary mt-3 btn-sm">
                  ⬇️ 导出 JSON
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Import */}
        <div className="card">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">📥 导入数据</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              从 CSV 文件导入持仓数据
            </p>
          </div>

          <div className="space-y-4">
            {/* Import mode */}
            <div className="flex gap-2">
              <button
                onClick={() => setImportMode('csv')}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  importMode === 'csv'
                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                    : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                CSV 导入
              </button>
            </div>

            {/* Target account */}
            <div>
              <label className="label">目标账户</label>
              <select
                className="input"
                value={targetAccount}
                onChange={(e) => setTargetAccount(e.target.value)}
              >
                <option value="">-- 选择账户 --</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
                <option value="__new__">＋ 新建账户</option>
              </select>
            </div>

            {targetAccount === '__new__' && (
              <div>
                <label className="label">新账户名称</label>
                <input
                  className="input"
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  placeholder="例如：导入账户"
                />
              </div>
            )}

            {/* CSV template info */}
            <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500 dark:bg-gray-700/50 dark:text-gray-400">
              <p className="font-medium text-gray-700 dark:text-gray-300">CSV 格式说明：</p>
              <p className="mt-1">必填列：assetName(资产名称), quantity(数量), costPrice(成本价), currentPrice(当前价)</p>
              <p className="mt-0.5">可选列：symbol(代码), currency(币种), category(品种)</p>
              <p className="mt-0.5">支持中英文列名，如：资产名称, symbol</p>
            </div>

            {/* File input */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileImport}
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100 dark:text-gray-400 dark:file:bg-indigo-900/30 dark:file:text-indigo-400"
              />
            </div>

            {/* Import result */}
            {importResult && (
              <div
                className={`rounded-lg p-3 text-sm ${
                  importResult.success
                    ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                }`}
              >
                {importResult.success ? '✅ ' : '❌ '}
                {importResult.message}
              </div>
            )}

            {isImporting && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                正在导入...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Data tips */}
      <div className="card">
        <div className="flex items-start gap-3">
          <span className="text-xl">💡</span>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">数据说明</h3>
            <ul className="mt-2 space-y-1 text-sm text-gray-500 dark:text-gray-400">
              <li>• 所有数据存储在浏览器本地 (localStorage)，清除浏览器数据会丢失</li>
              <li>• 建议定期导出 JSON 格式作为备份</li>
              <li>• CSV 导入支持批量添加持仓到指定账户</li>
              <li>• 导入时可选择已有账户或创建新账户</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
