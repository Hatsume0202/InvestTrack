import { useState } from 'react';
import type { AssetCategory, Currency, Holding } from '../types/index';

const CATEGORIES: { value: AssetCategory; label: string }[] = [
  { value: 'stock', label: '股票' },
  { value: 'fund', label: '基金' },
  { value: 'cryptocurrency', label: '加密货币' },
  { value: 'cash', label: '现金' },
  { value: 'other', label: '其他' },
];

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'CNY', label: '人民币 (CNY)' },
  { value: 'USD', label: '美元 (USD)' },
  { value: 'HKD', label: '港币 (HKD)' },
  { value: 'EUR', label: '欧元 (EUR)' },
  { value: 'JPY', label: '日元 (JPY)' },
  { value: 'GBP', label: '英镑 (GBP)' },
];

interface FormData {
  assetName: string;
  symbol: string;
  quantity: string;
  costPrice: string;
  currentPrice: string;
  currency: Currency;
  category: AssetCategory;
}

interface FormErrors {
  assetName?: string;
  symbol?: string;
  quantity?: string;
  costPrice?: string;
  currentPrice?: string;
}

interface AddHoldingFormProps {
  onSubmit: (data: Omit<Holding, 'id' | 'updatedAt'>) => void;
  onCancel: () => void;
  initialData?: Omit<Holding, 'id' | 'updatedAt'>;
}

export default function AddHoldingForm({ onSubmit, onCancel, initialData }: AddHoldingFormProps) {
  const [form, setForm] = useState<FormData>({
    assetName: initialData?.assetName || '',
    symbol: initialData?.symbol || '',
    quantity: initialData?.quantity?.toString() || '',
    costPrice: initialData?.costPrice?.toString() || '',
    currentPrice: initialData?.currentPrice?.toString() || '',
    currency: initialData?.currency || 'CNY',
    category: initialData?.category || 'stock',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.assetName.trim()) {
      newErrors.assetName = '请输入资产名称';
    }

    if (!form.symbol.trim()) {
      newErrors.symbol = '请输入代码';
    }

    const qty = parseFloat(form.quantity);
    if (isNaN(qty) || qty <= 0) {
      newErrors.quantity = '请输入有效的数量（大于0）';
    }

    const cost = parseFloat(form.costPrice);
    if (isNaN(cost) || cost < 0) {
      newErrors.costPrice = '请输入有效的成本价';
    }

    const price = parseFloat(form.currentPrice);
    if (isNaN(price) || price < 0) {
      newErrors.currentPrice = '请输入有效的当前价';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      assetName: form.assetName.trim(),
      symbol: form.symbol.trim(),
      quantity: parseFloat(form.quantity),
      costPrice: parseFloat(form.costPrice),
      currentPrice: parseFloat(form.currentPrice),
      currency: form.currency,
      category: form.category,
    });
  };

  const updateField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">资产名称 *</label>
          <input
            className={`input ${errors.assetName ? 'input-error' : ''}`}
            value={form.assetName}
            onChange={(e) => updateField('assetName', e.target.value)}
            placeholder="例如：贵州茅台"
            autoFocus
          />
          {errors.assetName && <p className="mt-1 text-xs text-red-500">{errors.assetName}</p>}
        </div>
        <div>
          <label className="label">代码 *</label>
          <input
            className={`input ${errors.symbol ? 'input-error' : ''}`}
            value={form.symbol}
            onChange={(e) => updateField('symbol', e.target.value)}
            placeholder="例如：600519"
          />
          {errors.symbol && <p className="mt-1 text-xs text-red-500">{errors.symbol}</p>}
        </div>
        <div>
          <label className="label">品种</label>
          <select
            className="input"
            value={form.category}
            onChange={(e) => updateField('category', e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">币种</label>
          <select
            className="input"
            value={form.currency}
            onChange={(e) => updateField('currency', e.target.value)}
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">数量 *</label>
          <input
            className={`input ${errors.quantity ? 'input-error' : ''}`}
            type="number"
            step="any"
            min="0"
            value={form.quantity}
            onChange={(e) => updateField('quantity', e.target.value)}
            placeholder="例如：100"
          />
          {errors.quantity && <p className="mt-1 text-xs text-red-500">{errors.quantity}</p>}
        </div>
        <div>
          <label className="label">成本价 *</label>
          <input
            className={`input ${errors.costPrice ? 'input-error' : ''}`}
            type="number"
            step="any"
            min="0"
            value={form.costPrice}
            onChange={(e) => updateField('costPrice', e.target.value)}
            placeholder="例如：1680"
          />
          {errors.costPrice && <p className="mt-1 text-xs text-red-500">{errors.costPrice}</p>}
        </div>
        <div>
          <label className="label">当前价 *</label>
          <input
            className={`input ${errors.currentPrice ? 'input-error' : ''}`}
            type="number"
            step="any"
            min="0"
            value={form.currentPrice}
            onChange={(e) => updateField('currentPrice', e.target.value)}
            placeholder="例如：1720"
          />
          {errors.currentPrice && <p className="mt-1 text-xs text-red-500">{errors.currentPrice}</p>}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          取消
        </button>
        <button type="submit" className="btn-primary">
          {initialData ? '保存修改' : '添加持仓'}
        </button>
      </div>
    </form>
  );
}
