import type { AssetCategory } from './types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(dateStr));
}

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  cash: '現金・預金',
  stock: '株式・ETF',
  bond: '債券',
  real_estate: '不動産',
  crypto: '暗号資産',
  other: 'その他',
};

export const CATEGORY_COLORS: Record<AssetCategory, string> = {
  cash: '#3b82f6',
  stock: '#10b981',
  bond: '#f59e0b',
  real_estate: '#8b5cf6',
  crypto: '#f97316',
  other: '#6b7280',
};

export const INCOME_CATEGORIES = ['給与', '賞与', '配当', '副業', 'その他収入'];
export const EXPENSE_CATEGORIES = ['食費', '住居費', '光熱費', '交通費', '通信費', '医療費', '娯楽費', '教育費', '衣服費', 'その他支出'];
export const TRANSFER_CATEGORIES = ['投資', '貯蓄', '積立', 'その他'];
