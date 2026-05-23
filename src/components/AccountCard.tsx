import { Account, ACCOUNT_TYPES, formatCurrency } from '@/types';
import * as Icons from 'lucide-react';

interface AccountCardProps {
  account: Account;
  onClick?: () => void;
}

export function AccountCard({ account, onClick }: AccountCardProps) {
  const typeMeta = ACCOUNT_TYPES[account.type];
  const IconComponent = (Icons as any)[typeMeta.icon] || Icons.Wallet;
  const isCredit = account.type === 'credit';

  return (
    <div className="card p-4 active-scale cursor-pointer" onClick={onClick}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${typeMeta.color}/10 text-${typeMeta.color}`}>
            <IconComponent className="h-6 w-6" />
          </div>
          <div>
            <p className="font-medium">{account.name}</p>
            <p className="text-xs text-text-secondary">{typeMeta.label}</p>
          </div>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-xs text-text-secondary mb-1">
          {isCredit ? '欠款金额' : '账户余额'}
        </p>
        <p className={`text-xl font-bold font-number ${isCredit ? 'text-danger' : 'text-foreground'}`}>
          {formatCurrency(Math.abs(account.balance))}
        </p>
      </div>
    </div>
  );
}
