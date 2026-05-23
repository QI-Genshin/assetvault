// ===== AssetVault Type Definitions =====

// Asset categories for digital products
export type AssetCategory = 
  | 'phone'
  | 'laptop'
  | 'tablet'
  | 'camera'
  | 'audio'
  | 'gaming'
  | 'wearable'
  | 'accessory'
  | 'other';

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  brand: string;
  model: string;
  purchasePrice: number;
  purchaseDate: string; // ISO date string
  notes?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Transaction types
export type TransactionType = 'income' | 'expense' | 'transfer';

export type ExpenseCategory = 
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'housing'
  | 'health'
  | 'education'
  | 'digital'
  | 'other';

export type IncomeCategory = 
  | 'salary'
  | 'bonus'
  | 'investment'
  | 'gift'
  | 'other';

// Account types
export type AccountType = 
  | 'bank'
  | 'credit'
  | 'cash'
  | 'investment'
  | 'digital'
  | 'other';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  icon?: string;
  color?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Ledger (账本)
export interface Ledger {
  id: string;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  ledgerId: string; // Which ledger this transaction belongs to
  type: TransactionType;
  amount: number;
  category: ExpenseCategory | IncomeCategory;
  description: string;
  date: string; // ISO date string
  accountId?: string; // Source account for expense/transfer
  targetAccountId?: string; // Target account for transfer
  assetId?: string; // Optional link to an asset
  createdAt: string;
}

// Budget settings
export interface Budget {
  id: string;
  ledgerId: string;
  category: ExpenseCategory;
  monthlyLimit: number;
  alertThreshold: number; // Percentage (0-100) to trigger alert
}

// App state
export interface AppState {
  assets: Asset[];
  accounts: Account[];
  ledgers: Ledger[];
  activeLedgerId: string;
  transactions: Transaction[];
  budgets: Budget[];
  theme: 'dark' | 'light';
  currency: string;
}

// Category metadata
export interface CategoryMeta {
  id: string;
  label: string;
  icon: string;
  color: string;
}

export const ASSET_CATEGORIES: Record<AssetCategory, CategoryMeta> = {
  phone: { id: 'phone', label: '手机', icon: 'smartphone', color: 'accent-purple' },
  laptop: { id: 'laptop', label: '电脑', icon: 'laptop', color: 'accent-cyan' },
  tablet: { id: 'tablet', label: '平板', icon: 'tablet', color: 'accent-green' },
  camera: { id: 'camera', label: '相机', icon: 'camera', color: 'accent-orange' },
  audio: { id: 'audio', label: '音频', icon: 'headphones', color: 'accent-pink' },
  gaming: { id: 'gaming', label: '游戏', icon: 'gamepad-2', color: 'accent-yellow' },
  wearable: { id: 'wearable', label: '穿戴', icon: 'watch', color: 'accent-purple' },
  accessory: { id: 'accessory', label: '配件', icon: 'plug', color: 'accent-cyan' },
  other: { id: 'other', label: '其他', icon: 'box', color: 'text-secondary' },
};

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, CategoryMeta> = {
  food: { id: 'food', label: '餐饮', icon: 'utensils', color: 'accent-cyan' },
  transport: { id: 'transport', label: '交通', icon: 'car', color: 'accent-yellow' },
  shopping: { id: 'shopping', label: '购物', icon: 'shopping-bag', color: 'accent-pink' },
  entertainment: { id: 'entertainment', label: '娱乐', icon: 'film', color: 'accent-purple' },
  housing: { id: 'housing', label: '居住', icon: 'home', color: 'accent-green' },
  health: { id: 'health', label: '健康', icon: 'heart', color: 'accent-red' },
  education: { id: 'education', label: '教育', icon: 'book-open', color: 'accent-orange' },
  digital: { id: 'digital', label: '数码', icon: 'cpu', color: 'accent-purple' },
  other: { id: 'other', label: '其他', icon: 'more-horizontal', color: 'text-secondary' },
};

export const INCOME_CATEGORIES: Record<IncomeCategory, CategoryMeta> = {
  salary: { id: 'salary', label: '工资', icon: 'briefcase', color: 'accent-green' },
  bonus: { id: 'bonus', label: '奖金', icon: 'award', color: 'accent-yellow' },
  investment: { id: 'investment', label: '投资', icon: 'trending-up', color: 'accent-purple' },
  gift: { id: 'gift', label: '礼金', icon: 'gift', color: 'accent-pink' },
  other: { id: 'other', label: '其他', icon: 'plus-circle', color: 'text-secondary' },
};

export const ACCOUNT_TYPES: Record<AccountType, CategoryMeta> = {
  bank: { id: 'bank', label: '银行卡', icon: 'credit-card', color: 'accent-blue' },
  credit: { id: 'credit', label: '信用卡', icon: 'credit-card', color: 'accent-orange' },
  cash: { id: 'cash', label: '现金', icon: 'banknote', color: 'accent-green' },
  investment: { id: 'investment', label: '投资', icon: 'trending-up', color: 'accent-purple' },
  digital: { id: 'digital', label: '数字钱包', icon: 'wallet', color: 'accent-cyan' },
  other: { id: 'other', label: '其他', icon: 'wallet', color: 'text-secondary' },
};

// Utility functions
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatCurrency(amount: number, currency: string = 'CNY'): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatShortDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function calculateDailyCost(purchasePrice: number, purchaseDate: string): number {
  const now = new Date();
  const purchase = new Date(purchaseDate);
  const diffTime = Math.abs(now.getTime() - purchase.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return purchasePrice;
  return purchasePrice / diffDays;
}

export function getDaysSincePurchase(purchaseDate: string): number {
  const now = new Date();
  const purchase = new Date(purchaseDate);
  const diffTime = Math.abs(now.getTime() - purchase.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getCategoryMeta(categoryId: string): CategoryMeta {
  const allCategories = { ...ASSET_CATEGORIES, ...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES, ...ACCOUNT_TYPES };
  return allCategories[categoryId as keyof typeof allCategories] || {
    id: categoryId,
    label: categoryId,
    icon: 'circle',
    color: 'text-secondary',
  };
}

export function getMonthlyStats(transactions: Transaction[], year: number, month: number, ledgerId?: string) {
  let filtered = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
  
  if (ledgerId) {
    filtered = filtered.filter(t => t.ledgerId === ledgerId);
  }

  const income = filtered
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = filtered
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
    transactionCount: filtered.length,
  };
}

export function getExpenseByCategory(transactions: Transaction[], year: number, month: number, ledgerId?: string) {
  let monthlyExpenses = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d.getFullYear() === year && d.getMonth() === month;
  });
  
  if (ledgerId) {
    monthlyExpenses = monthlyExpenses.filter(t => t.ledgerId === ledgerId);
  }

  const byCategory: Record<string, number> = {};
  monthlyExpenses.forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });

  return Object.entries(byCategory)
    .map(([category, amount]) => ({
      category,
      amount,
      meta: getCategoryMeta(category),
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getTotalAssets(accounts: Account[]): number {
  return accounts.reduce((sum, account) => {
    if (account.type !== 'credit') {
      return sum + account.balance;
    }
    return sum;
  }, 0);
}

export function getTotalLiabilities(accounts: Account[]): number {
  return accounts.reduce((sum, account) => {
    if (account.type === 'credit') {
      return sum + Math.abs(account.balance);
    }
    return sum;
  }, 0);
}

export function getNetWorth(accounts: Account[]): number {
  return accounts.reduce((sum, account) => {
    if (account.type === 'credit') {
      return sum - Math.abs(account.balance);
    }
    return sum + account.balance;
  }, 0);
}
