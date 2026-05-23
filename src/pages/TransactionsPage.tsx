import { useState, useMemo } from 'react';
import { Transaction, Account, Ledger, getMonthlyStats } from '@/types';
import { TransactionItem } from '@/components/TransactionItem';
import { AddTransactionModal } from '@/components/AddTransactionModal';
import { MonthlyChart } from '@/components/MonthlyChart';
import { LedgerSelector } from '@/components/LedgerSelector';
import * as Icons from 'lucide-react';

interface TransactionsPageProps {
  transactions: Transaction[];
  accounts: Account[];
  ledgers: Ledger[];
  activeLedgerId: string;
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  onDeleteTransaction: (id: string) => void;
  setActiveLedger: (ledgerId: string) => void;
  onAddLedger: () => void;
}

type ViewMode = 'list' | 'chart';

export function TransactionsPage({
  transactions,
  accounts,
  ledgers,
  activeLedgerId,
  onAddTransaction,
  onDeleteTransaction,
  setActiveLedger,
  onAddLedger,
}: TransactionsPageProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');

  // Filter transactions by active ledger
  const ledgerTransactions = useMemo(() => 
    transactions.filter(t => t.ledgerId === activeLedgerId),
    [transactions, activeLedgerId]
  );

  // Current month stats
  const now = new Date();
  const monthlyStats = useMemo(() => 
    getMonthlyStats(ledgerTransactions, now.getFullYear(), now.getMonth()),
    [ledgerTransactions, now]
  );

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    let filtered = [...ledgerTransactions];
    if (selectedType !== 'all') {
      filtered = filtered.filter(t => t.type === selectedType);
    }
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [ledgerTransactions, selectedType]);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold">记账</h1>
              <p className="text-sm text-text-secondary mt-0.5">管理你的收支明细</p>
            </div>
            <div className="flex gap-1 p-1 bg-surface-elevated rounded-lg">
              <button
                className={`p-2 rounded-md transition-all ${
                  viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary'
                }`}
                onClick={() => setViewMode('list')}
              >
                <Icons.List className="h-4 w-4" />
              </button>
              <button
                className={`p-2 rounded-md transition-all ${
                  viewMode === 'chart' ? 'bg-primary text-white' : 'text-text-secondary'
                }`}
                onClick={() => setViewMode('chart')}
              >
                <Icons.PieChart className="h-4 w-4" />
              </button>
            </div>
          </div>
          <LedgerSelector
            ledgers={ledgers}
            activeLedgerId={activeLedgerId}
            onSelect={setActiveLedger}
            onAdd={onAddLedger}
          />
        </div>
      </header>

      {viewMode === 'chart' ? (
        /* Chart View */
        <div className="px-4 py-4">
          <MonthlyChart transactions={ledgerTransactions} />
        </div>
      ) : (
        <>
          {/* Monthly Summary */}
          <div className="px-4 py-4">
            <div className="card p-4 bg-gradient-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-text-secondary">本月概览</span>
                <span className="text-xs text-text-tertiary">
                  {now.getFullYear()}年{now.getMonth() + 1}月
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-text-tertiary mb-1">收入</p>
                  <p className="text-lg font-bold text-success font-number">
                    ¥{monthlyStats.income.toFixed(0)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary mb-1">支出</p>
                  <p className="text-lg font-bold text-danger font-number">
                    ¥{monthlyStats.expense.toFixed(0)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary mb-1">结余</p>
                  <p className={`text-lg font-bold font-number ${monthlyStats.balance >= 0 ? 'text-primary' : 'text-danger'}`}>
                    ¥{monthlyStats.balance.toFixed(0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="px-4 pb-2">
            <div className="flex gap-2">
              {(['all', 'expense', 'income'] as const).map(type => (
                <button
                  key={type}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedType === type
                      ? type === 'income'
                        ? 'bg-success text-white'
                        : type === 'expense'
                        ? 'bg-danger text-white'
                        : 'bg-primary text-white'
                      : 'bg-surface text-text-secondary hover:bg-surface-elevated'
                  }`}
                  onClick={() => setSelectedType(type)}
                >
                  {type === 'all' ? '全部' : type === 'income' ? '收入' : '支出'}
                </button>
              ))}
            </div>
          </div>

          {/* Transaction List */}
          <div className="px-4 py-2">
            {filteredTransactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Icons.Receipt className="h-8 w-8" />
                </div>
                <p className="empty-state-title">暂无记录</p>
                <p className="empty-state-desc">点击右下角按钮开始记账</p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredTransactions.map(transaction => (
                  <TransactionItem
                    key={transaction.id}
                    transaction={transaction}
                    accounts={accounts}
                    onClick={() => {
                      if (confirm('确定要删除这条记录吗？')) {
                        onDeleteTransaction(transaction.id);
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* FAB */}
      <button
        className="fab"
        onClick={() => setShowAddModal(true)}
      >
        <Icons.Plus className="h-6 w-6" />
      </button>

      {/* Add Modal */}
      {showAddModal && (
        <AddTransactionModal
          onClose={() => setShowAddModal(false)}
          onAdd={onAddTransaction}
          accounts={accounts}
          activeLedgerId={activeLedgerId}
        />
      )}
    </div>
  );
}
