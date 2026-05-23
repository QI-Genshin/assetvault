import { useState } from 'react';
import { Transaction, TransactionType, ExpenseCategory, IncomeCategory, Account, EXPENSE_CATEGORIES, INCOME_CATEGORIES, formatCurrency, ACCOUNT_TYPES } from '@/types';
import * as Icons from 'lucide-react';

interface AddTransactionModalProps {
  onClose: () => void;
  onAdd: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  accounts: Account[];
  activeLedgerId: string;
}

export function AddTransactionModal({ onClose, onAdd, accounts, activeLedgerId }: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [formData, setFormData] = useState({
    amount: '',
    category: type === 'expense' ? 'food' : 'salary',
    description: '',
    date: new Date().toISOString().split('T')[0],
    accountId: '',
  });

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  // Filter accounts: for expenses show non-credit accounts, for income show all
  const availableAccounts = type === 'expense' 
    ? accounts.filter(a => a.type !== 'credit')
    : accounts;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;
    
    onAdd({
      ledgerId: activeLedgerId,
      type,
      amount: parseFloat(formData.amount),
      category: formData.category as ExpenseCategory | IncomeCategory,
      description: formData.description,
      date: formData.date,
      accountId: formData.accountId || undefined,
    });
    onClose();
  };

  const selectedAccount = accounts.find(a => a.id === formData.accountId);
  const SelectedIcon = selectedAccount ? (Icons as any)[ACCOUNT_TYPES[selectedAccount.type]?.icon] || Icons.Wallet : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          <h2 className="text-base font-semibold">记一笔</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-elevated">
            <Icons.X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Type Toggle */}
          <div className="flex gap-2 p-1 bg-surface-elevated rounded-lg">
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
                type === 'expense'
                  ? 'bg-danger text-white shadow-md'
                  : 'text-text-secondary hover:text-foreground'
              }`}
              onClick={() => {
                setType('expense');
                setFormData(prev => ({ ...prev, category: 'food', accountId: '' }));
              }}
            >
              支出
            </button>
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
                type === 'income'
                  ? 'bg-success text-white shadow-md'
                  : 'text-text-secondary hover:text-foreground'
              }`}
              onClick={() => {
                setType('income');
                setFormData(prev => ({ ...prev, category: 'salary', accountId: '' }));
              }}
            >
              收入
            </button>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium mb-1.5">金额 <span className="text-danger">*</span></label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">¥</span>
              <input
                type="number"
                className="input pl-8 text-lg font-number"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-1.5">分类</label>
            <div className="grid grid-cols-4 gap-2">
              {Object.entries(categories).map(([key, meta]) => {
                const IconComponent = (Icons as any)[meta.icon] || Icons.Circle;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${
                      formData.category === key
                        ? `border-${meta.color} bg-${meta.color}/10 text-${meta.color}`
                        : 'border-border bg-surface-elevated text-text-secondary hover:border-border-light'
                    }`}
                    onClick={() => setFormData({ ...formData, category: key })}
                  >
                    <IconComponent className="h-5 w-5" />
                    <span className="text-xs">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account Selector */}
          <div>
            <label className="block text-sm font-medium mb-1.5">收支账户</label>
            {availableAccounts.length > 0 ? (
              <div className="space-y-2">
                <select
                  className="input"
                  value={formData.accountId}
                  onChange={e => setFormData({ ...formData, accountId: e.target.value })}
                >
                  <option value="">选择不关联账户</option>
                  {availableAccounts.map(account => {
                    const AccIcon = (Icons as any)[ACCOUNT_TYPES[account.type]?.icon] || Icons.Wallet;
                    return (
                      <option key={account.id} value={account.id}>
                        {account.name} ({formatCurrency(account.balance)})
                      </option>
                    );
                  })}
                </select>
                {selectedAccount && SelectedIcon && (
                  <div className="flex items-center gap-2 p-2 bg-surface-elevated rounded-lg">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-${ACCOUNT_TYPES[selectedAccount.type]?.color || 'primary'}/10`}>
                      <SelectedIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{selectedAccount.name}</p>
                      <p className="text-xs text-text-tertiary">{ACCOUNT_TYPES[selectedAccount.type]?.label}</p>
                    </div>
                    <p className="text-sm font-number font-medium">{formatCurrency(selectedAccount.balance)}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-surface-elevated rounded-lg border border-dashed border-border">
                <Icons.Info className="h-4 w-4 text-text-tertiary" />
                <p className="text-xs text-text-tertiary">暂无可用账户，请先在概览页添加账户</p>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1.5">备注 <span className="text-danger">*</span></label>
            <input
              type="text"
              className="input"
              placeholder="例如：午餐、打车..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium mb-1.5">日期</label>
            <input
              type="date"
              className="input"
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            className={`w-full btn btn-lg mt-4 ${
              type === 'expense' ? 'btn-danger' : 'bg-success text-white hover:bg-success/90 shadow-md'
            }`}
          >
            <Icons.Plus className="h-5 w-5" />
            确认{type === 'expense' ? '支出' : '收入'}
          </button>
        </form>
      </div>
    </div>
  );
}
