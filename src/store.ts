import { useState, useCallback } from 'react';
import type { Asset, Transaction, Goal, AppState } from './types';

const STORAGE_KEY = 'asset-formation-app';

const defaultData: AppState = {
  assets: [
    { id: '1', name: '普通預金', category: 'cash', amount: 1500000, note: 'メインバンク' },
    { id: '2', name: '定期預金', category: 'cash', amount: 3000000, note: '年利0.3%' },
    { id: '3', name: 'トヨタ自動車', category: 'stock', amount: 850000, purchasePrice: 720000, purchaseDate: '2023-04-01' },
    { id: '4', name: '米国ETF (VTI)', category: 'stock', amount: 1200000, purchasePrice: 980000, purchaseDate: '2022-10-15' },
    { id: '5', name: '国債10年', category: 'bond', amount: 500000, purchasePrice: 500000, purchaseDate: '2024-01-01' },
    { id: '6', name: 'ビットコイン', category: 'crypto', amount: 300000, purchasePrice: 250000 },
  ],
  transactions: [
    { id: '1', date: '2026-03-20', type: 'income', category: '給与', amount: 380000, description: '3月分給与' },
    { id: '2', date: '2026-03-18', type: 'expense', category: '食費', amount: 45000, description: '3月食費' },
    { id: '3', date: '2026-03-15', type: 'expense', category: '住居費', amount: 90000, description: '3月家賃' },
    { id: '4', date: '2026-03-10', type: 'expense', category: '光熱費', amount: 12000, description: '電気・ガス代' },
    { id: '5', date: '2026-03-05', type: 'income', category: '配当', amount: 25000, description: 'ETF配当金' },
    { id: '6', date: '2026-03-01', type: 'expense', category: '交通費', amount: 18000, description: '定期代' },
    { id: '7', date: '2026-02-20', type: 'income', category: '給与', amount: 380000, description: '2月分給与' },
    { id: '8', date: '2026-02-15', type: 'expense', category: '食費', amount: 42000, description: '2月食費' },
    { id: '9', date: '2026-02-10', type: 'transfer', category: '投資', amount: 50000, description: 'NISA積立' },
  ],
  goals: [
    { id: '1', title: '緊急予備資金', targetAmount: 3000000, currentAmount: 1500000, deadline: '2026-12-31', category: 'cash' },
    { id: '2', title: '住宅購入頭金', targetAmount: 10000000, currentAmount: 3500000, deadline: '2029-03-31', category: 'real_estate' },
    { id: '3', title: '老後資金 (FIRE)', targetAmount: 50000000, currentAmount: 7350000, deadline: '2045-03-31', category: 'stock' },
  ],
};

function loadState(): AppState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return defaultData;
}

function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(loadState);

  const update = useCallback((updater: (s: AppState) => AppState) => {
    setState(prev => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const addAsset = useCallback((asset: Omit<Asset, 'id'>) => {
    update(s => ({ ...s, assets: [...s.assets, { ...asset, id: Date.now().toString() }] }));
  }, [update]);

  const updateAsset = useCallback((id: string, changes: Partial<Asset>) => {
    update(s => ({ ...s, assets: s.assets.map(a => a.id === id ? { ...a, ...changes } : a) }));
  }, [update]);

  const deleteAsset = useCallback((id: string) => {
    update(s => ({ ...s, assets: s.assets.filter(a => a.id !== id) }));
  }, [update]);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    update(s => ({ ...s, transactions: [{ ...tx, id: Date.now().toString() }, ...s.transactions] }));
  }, [update]);

  const deleteTransaction = useCallback((id: string) => {
    update(s => ({ ...s, transactions: s.transactions.filter(t => t.id !== id) }));
  }, [update]);

  const addGoal = useCallback((goal: Omit<Goal, 'id'>) => {
    update(s => ({ ...s, goals: [...s.goals, { ...goal, id: Date.now().toString() }] }));
  }, [update]);

  const updateGoal = useCallback((id: string, changes: Partial<Goal>) => {
    update(s => ({ ...s, goals: s.goals.map(g => g.id === id ? { ...g, ...changes } : g) }));
  }, [update]);

  const deleteGoal = useCallback((id: string) => {
    update(s => ({ ...s, goals: s.goals.filter(g => g.id !== id) }));
  }, [update]);

  return { state, addAsset, updateAsset, deleteAsset, addTransaction, deleteTransaction, addGoal, updateGoal, deleteGoal };
}
