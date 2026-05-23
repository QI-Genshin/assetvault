import { useState, useEffect, useCallback } from 'react';
import { Asset, Transaction, Budget, Account, Ledger, AppState, generateId } from '@/types';

const STORAGE_KEY = 'assetvault_data';

const defaultLedger: Ledger = {
  id: 'default',
  name: '默认账本',
  icon: 'book',
  color: 'primary',
  isDefault: true,
  createdAt: new Date().toISOString(),
};

const defaultState: AppState = {
  assets: [],
  accounts: [],
  ledgers: [defaultLedger],
  activeLedgerId: 'default',
  transactions: [],
  budgets: [],
  theme: 'dark',
  currency: 'CNY',
};

function loadState(): AppState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Ensure ledgers array exists
      if (!parsed.ledgers || parsed.ledgers.length === 0) {
        parsed.ledgers = [defaultLedger];
      }
      if (!parsed.accounts) {
        parsed.accounts = [];
      }
      if (!parsed.activeLedgerId) {
        parsed.activeLedgerId = 'default';
      }
      return { ...defaultState, ...parsed };
    }
  } catch (e) {
    console.error('Failed to load state:', e);
  }
  return defaultState;
}

function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state:', e);
  }
}

export function useStore() {
  const [state, setState] = useState<AppState>(loadState);

  // Persist state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Asset operations
  const addAsset = useCallback((asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newAsset: Asset = {
      ...asset,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    setState(prev => ({ ...prev, assets: [newAsset, ...prev.assets] }));
    return newAsset;
  }, []);

  const updateAsset = useCallback((id: string, updates: Partial<Asset>) => {
    setState(prev => ({
      ...prev,
      assets: prev.assets.map(a => 
        a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
      ),
    }));
  }, []);

  const deleteAsset = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      assets: prev.assets.filter(a => a.id !== id),
      transactions: prev.transactions.filter(t => t.assetId !== id),
    }));
  }, []);

  // Account operations
  const addAccount = useCallback((account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newAccount: Account = {
      ...account,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    setState(prev => ({ ...prev, accounts: [...prev.accounts, newAccount] }));
    return newAccount;
  }, []);

  const updateAccount = useCallback((id: string, updates: Partial<Account>) => {
    setState(prev => ({
      ...prev,
      accounts: prev.accounts.map(a =>
        a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
      ),
    }));
  }, []);

  const deleteAccount = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      accounts: prev.accounts.filter(a => a.id !== id),
      transactions: prev.transactions.map(t => {
        if (t.accountId === id) return { ...t, accountId: undefined };
        if (t.targetAccountId === id) return { ...t, targetAccountId: undefined };
        return t;
      }),
    }));
  }, []);

  // Ledger operations
  const addLedger = useCallback((ledger: Omit<Ledger, 'id' | 'createdAt'>) => {
    const newLedger: Ledger = {
      ...ledger,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState(prev => ({ ...prev, ledgers: [...prev.ledgers, newLedger] }));
    return newLedger;
  }, []);

  const updateLedger = useCallback((id: string, updates: Partial<Ledger>) => {
    setState(prev => ({
      ...prev,
      ledgers: prev.ledgers.map(l => l.id === id ? { ...l, ...updates } : l),
    }));
  }, []);

  const deleteLedger = useCallback((id: string) => {
    setState(prev => {
      // Don't allow deleting default ledger
      const ledger = prev.ledgers.find(l => l.id === id);
      if (ledger?.isDefault) return prev;
      
      return {
        ...prev,
        ledgers: prev.ledgers.filter(l => l.id !== id),
        transactions: prev.transactions.filter(t => t.ledgerId !== id),
        activeLedgerId: prev.activeLedgerId === id ? 'default' : prev.activeLedgerId,
      };
    });
  }, []);

  const setActiveLedger = useCallback((ledgerId: string) => {
    setState(prev => ({ ...prev, activeLedgerId: ledgerId }));
  }, []);

  // Transaction operations
  const addTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState(prev => {
      let updatedAccounts = prev.accounts;
      
      // Update account balance if linked
      if (transaction.accountId && transaction.type === 'expense') {
        updatedAccounts = updatedAccounts.map(a =>
          a.id === transaction.accountId
            ? { ...a, balance: a.balance - transaction.amount, updatedAt: new Date().toISOString() }
            : a
        );
      } else if (transaction.accountId && transaction.type === 'income') {
        updatedAccounts = updatedAccounts.map(a =>
          a.id === transaction.accountId
            ? { ...a, balance: a.balance + transaction.amount, updatedAt: new Date().toISOString() }
            : a
        );
      } else if (transaction.type === 'transfer' && transaction.accountId && transaction.targetAccountId) {
        updatedAccounts = updatedAccounts.map(a => {
          if (a.id === transaction.accountId) {
            return { ...a, balance: a.balance - transaction.amount, updatedAt: new Date().toISOString() };
          }
          if (a.id === transaction.targetAccountId) {
            return { ...a, balance: a.balance + transaction.amount, updatedAt: new Date().toISOString() };
          }
          return a;
        });
      }
      
      return {
        ...prev,
        transactions: [newTransaction, ...prev.transactions],
        accounts: updatedAccounts,
      };
    });
    return newTransaction;
  }, []);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.map(t =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id),
    }));
  }, []);

  // Get transactions for active ledger
  const getActiveLedgerTransactions = useCallback(() => {
    return state.transactions.filter(t => t.ledgerId === state.activeLedgerId);
  }, [state.transactions, state.activeLedgerId]);

  // Theme toggle
  const toggleTheme = useCallback(() => {
    setState(prev => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  return {
    state,
    addAsset,
    updateAsset,
    deleteAsset,
    addAccount,
    updateAccount,
    deleteAccount,
    addLedger,
    updateLedger,
    deleteLedger,
    setActiveLedger,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getActiveLedgerTransactions,
    toggleTheme,
  };
}
