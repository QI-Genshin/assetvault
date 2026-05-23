import { useState } from 'react';
import { Account, formatCurrency, getTotalAssets, getTotalLiabilities, getNetWorth, ACCOUNT_TYPES } from '@/types';
import { AccountCard } from '@/components/AccountCard';
import * as Icons from 'lucide-react';

interface OverviewPageProps {
  accounts: Account[];
  onAddAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateAccount: (id: string, updates: Partial<Account>) => void;
  onDeleteAccount: (id: string) => void;
}

export function OverviewPage({ accounts, onAddAccount, onUpdateAccount, onDeleteAccount }: OverviewPageProps) {
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);

  const totalAssetValue = getTotalAssets(accounts);
  const totalLiabilities = getTotalLiabilities(accounts);
  const netWorth = getNetWorth(accounts);

  // Group accounts by type
  const accountsByType = accounts.reduce((groups, account) => {
    if (!groups[account.type]) {
      groups[account.type] = [];
    }
    groups[account.type].push(account);
    return groups;
  }, {} as Record<string, Account[]>);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold">资产概览</h1>
          <p className="text-sm text-text-secondary mt-0.5">你的财务状况一目了然</p>
        </div>
      </header>

      {/* Net Worth Card */}
      <div className="px-4 py-4">
        <div className="card p-6 bg-gradient-primary text-center">
          <p className="text-sm text-white/80 mb-2">净资产</p>
          <p className="text-4xl font-bold text-white font-number">{formatCurrency(netWorth)}</p>
          <div className="flex justify-center gap-6 mt-4">
            <div>
              <p className="text-xs text-white/60">流动资产</p>
              <p className="text-lg font-semibold text-white font-number">{formatCurrency(totalAssetValue)}</p>
            </div>
            <div>
              <p className="text-xs text-white/60">负债</p>
              <p className="text-lg font-semibold text-white/80 font-number">{formatCurrency(totalLiabilities)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Accounts by Type */}
      <div className="px-4 py-2 space-y-4">
        {Object.entries(ACCOUNT_TYPES).map(([type, meta]) => {
          const typeAccounts = accountsByType[type];
          if (!typeAccounts || typeAccounts.length === 0) return null;
          
          const IconComponent = (Icons as any)[meta.icon] || Icons.Wallet;
          const typeBalance = typeAccounts.reduce((sum, a) => 
            a.type === 'credit' ? sum - Math.abs(a.balance) : sum + a.balance, 0
          );

          return (
            <div key={type}>
              <div className="flex items-center justify-between px-1 mb-2">
                <div className="flex items-center gap-2">
                  <IconComponent className="h-4 w-4 text-text-secondary" />
                  <span className="text-sm font-medium">{meta.label}</span>
                </div>
                <span className={`text-sm font-number font-medium ${typeBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatCurrency(typeBalance)}
                </span>
              </div>
              <div className="space-y-2">
                {typeAccounts.map(account => (
                  <AccountCard
                    key={account.id}
                    account={account}
                    onClick={() => setSelectedAccount(account)}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {accounts.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Icons.Wallet className="h-8 w-8" />
            </div>
            <p className="empty-state-title">暂无账户</p>
            <p className="empty-state-desc">点击右下角按钮添加你的第一个账户</p>
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        className="fab"
        onClick={() => setShowAddAccount(true)}
      >
        <Icons.Plus className="h-6 w-6" />
      </button>

      {/* Add Account Modal */}
      {showAddAccount && (
        <AddAccountModal
          onClose={() => setShowAddAccount(false)}
          onAdd={(account) => {
            onAddAccount(account);
            setShowAddAccount(false);
          }}
        />
      )}

      {/* Edit Account Modal */}
      {selectedAccount && (
        <EditAccountModal
          account={selectedAccount}
          onClose={() => setSelectedAccount(null)}
          onUpdate={(updates) => {
            onUpdateAccount(selectedAccount.id, updates);
            setSelectedAccount({ ...selectedAccount, ...updates });
          }}
          onDelete={() => {
            onDeleteAccount(selectedAccount.id);
            setSelectedAccount(null);
          }}
        />
      )}
    </div>
  );
}

// Add Account Modal
function AddAccountModal({ onClose, onAdd }: { onClose: () => void; onAdd: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'bank' as Account['type'],
    balance: '0',
    currency: 'CNY',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    onAdd({
      ...formData,
      balance: parseFloat(formData.balance),
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          <h2 className="text-base font-semibold">添加账户</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-elevated">
            <Icons.X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">账户名称</label>
            <input
              type="text"
              className="input"
              placeholder="例如：招商银行储蓄卡"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">账户类型</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ACCOUNT_TYPES).map(([key, meta]) => {
                const IconComponent = (Icons as any)[meta.icon] || Icons.Wallet;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${
                      formData.type === key
                        ? `border-${meta.color} bg-${meta.color}/10 text-${meta.color}`
                        : 'border-border bg-surface-elevated text-text-secondary hover:border-border-light'
                    }`}
                    onClick={() => setFormData({ ...formData, type: key as Account['type'] })}
                  >
                    <IconComponent className="h-5 w-5" />
                    <span className="text-xs">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">初始余额</label>
            <input
              type="number"
              className="input"
              placeholder="0"
              step="0.01"
              value={formData.balance}
              onChange={e => setFormData({ ...formData, balance: e.target.value })}
            />
          </div>
          <button type="submit" className="w-full btn btn-primary btn-lg mt-4">
            添加账户
          </button>
        </form>
      </div>
    </div>
  );
}

// Edit Account Modal
function EditAccountModal({ account, onClose, onUpdate, onDelete }: {
  account: Account;
  onClose: () => void;
  onUpdate: (updates: Partial<Account>) => void;
  onDelete: () => void;
}) {
  const [formData, setFormData] = useState({
    name: account.name,
    balance: account.balance.toString(),
  });

  const typeMeta = ACCOUNT_TYPES[account.type];
  const IconComponent = (Icons as any)[typeMeta.icon] || Icons.Wallet;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      name: formData.name,
      balance: parseFloat(formData.balance),
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          <h2 className="text-base font-semibold">编辑账户</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-elevated">
            <Icons.X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-surface-elevated rounded-lg">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${typeMeta.color}/10 text-${typeMeta.color}`}>
              <IconComponent className="h-6 w-6" />
            </div>
            <div>
              <p className="font-medium">{typeMeta.label}</p>
              <p className="text-xs text-text-secondary">账户类型不可修改</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">账户名称</label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">当前余额</label>
            <input
              type="number"
              className="input"
              value={formData.balance}
              onChange={e => setFormData({ ...formData, balance: e.target.value })}
              step="0.01"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onDelete} className="flex-1 btn btn-danger btn-md">
              <Icons.Trash2 className="h-4 w-4" />
              删除
            </button>
            <button type="submit" className="flex-1 btn btn-primary btn-md">
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
