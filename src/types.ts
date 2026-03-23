export type AssetCategory = 'cash' | 'stock' | 'bond' | 'real_estate' | 'crypto' | 'other';

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  amount: number;
  purchasePrice?: number;
  purchaseDate?: string;
  note?: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  description: string;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: AssetCategory;
}

export interface AppState {
  assets: Asset[];
  transactions: Transaction[];
  goals: Goal[];
}
