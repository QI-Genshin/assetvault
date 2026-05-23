import { Transaction, Account, EXPENSE_CATEGORIES, INCOME_CATEGORIES, ACCOUNT_TYPES, formatCurrency, formatDate } from '@/types';
import * as Icons from 'lucide-react';

interface TransactionItemProps {
  transaction: Transaction;
  accounts: Account[];
  onClick?: () => void;
}

export function TransactionItem({ transaction, accounts, onClick }: TransactionItemProps) {
  const categories = transaction.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const category = categories[transaction.category as keyof typeof categories];
  const IconComponent = (Icons as any)[category?.icon || 'circle'] || Icons.Circle;
  
  // Find associated account
  const account = transaction.accountId ? accounts.find(a => a.id === transaction.accountId) : null;
  const AccountIcon = account ? (Icons as any)[ACCOUNT_TYPES[account.type]?.icon] || Icons.Wallet : null;

  return (
    <div className="transaction-row" onClick={onClick}>
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className={`transaction-icon bg-${category?.color || 'text-secondary'}/10 text-${category?.color || 'text-secondary'}`}>
          <IconComponent className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{transaction.description}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-text-tertiary">{formatDate(transaction.date)}</p>
            {account && (
              <>
                <span className="text-text-tertiary text-xs">·</span>
                <div className="flex items-center gap-1">
                  {AccountIcon && <AccountIcon className="h-3 w-3 text-text-tertiary" />}
                  <span className="text-xs text-text-tertiary">{account.name}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <span className={`font-number ${
        transaction.type === 'income' ? 'transaction-amount-income' : 'transaction-amount-expense'
      }`}>
        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
      </span>
    </div>
  );
}
