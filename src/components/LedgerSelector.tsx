import { Ledger } from '@/types';
import * as Icons from 'lucide-react';

interface LedgerSelectorProps {
  ledgers: Ledger[];
  activeLedgerId: string;
  onSelect: (ledgerId: string) => void;
  onAdd: () => void;
}

export function LedgerSelector({ ledgers, activeLedgerId, onSelect, onAdd }: LedgerSelectorProps) {
  const activeLedger = ledgers.find(l => l.id === activeLedgerId);
  const IconComponent = (Icons as any)[activeLedger?.icon || 'book'] || Icons.Book;

  return (
    <div className="relative">
      <details className="group">
        <summary className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-elevated cursor-pointer list-none hover:bg-border transition-colors">
          <IconComponent className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">{activeLedger?.name || '选择账本'}</span>
          <Icons.ChevronDown className="h-4 w-4 text-text-tertiary group-open:rotate-180 transition-transform" />
        </summary>
        <div className="absolute top-full left-0 mt-1 w-48 rounded-lg bg-surface-elevated border border-border shadow-lg overflow-hidden z-50">
          {ledgers.map(ledger => {
            const LIcon = (Icons as any)[ledger.icon] || Icons.Book;
            return (
              <button
                key={ledger.id}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-border transition-colors ${
                  ledger.id === activeLedgerId ? 'bg-primary/10 text-primary' : 'text-foreground'
                }`}
                onClick={() => onSelect(ledger.id)}
              >
                <LIcon className="h-4 w-4" />
                <span className="flex-1 text-left">{ledger.name}</span>
                {ledger.isDefault && <span className="text-xs text-text-tertiary">默认</span>}
              </button>
            );
          })}
          <button
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-primary hover:bg-border transition-colors border-t border-border"
            onClick={onAdd}
          >
            <Icons.Plus className="h-4 w-4" />
            <span>新建账本</span>
          </button>
        </div>
      </details>
    </div>
  );
}
