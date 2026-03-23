import { useState, useMemo } from 'react';
import { Plus, Trash2, TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Transaction, TransactionType } from '../types';
import { formatCurrency, INCOME_CATEGORIES, EXPENSE_CATEGORIES, TRANSFER_CATEGORIES } from '../utils';

interface Props {
  transactions: Transaction[];
  onAdd: (tx: Omit<Transaction, 'id'>) => void;
  onDelete: (id: string) => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  income: '収入',
  expense: '支出',
  transfer: '振替',
};

function getCategories(type: TransactionType) {
  if (type === 'income') return INCOME_CATEGORIES;
  if (type === 'expense') return EXPENSE_CATEGORIES;
  return TRANSFER_CATEGORIES;
}

const emptyForm = (): Omit<Transaction, 'id'> => ({
  date: new Date().toISOString().slice(0, 10),
  type: 'expense',
  category: EXPENSE_CATEGORIES[0],
  amount: 0,
  description: '',
});

export default function Transactions({ transactions, onAdd, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');

  const filtered = filterType === 'all' ? transactions : transactions.filter(t => t.type === filterType);

  const monthlyData = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    transactions.forEach(tx => {
      const m = tx.date.slice(0, 7);
      if (!map[m]) map[m] = { income: 0, expense: 0 };
      if (tx.type === 'income') map[m].income += tx.amount;
      if (tx.type === 'expense') map[m].expense += tx.amount;
    });
    return Object.entries(map).sort().slice(-6).map(([month, v]) => ({
      month: month.slice(5) + '月',
      収入: v.income,
      支出: v.expense,
    }));
  }, [transactions]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.description || form.amount <= 0) return;
    onAdd(form);
    setForm(emptyForm());
    setShowForm(false);
  }

  function handleTypeChange(type: TransactionType) {
    setForm(f => ({ ...f, type, category: getCategories(type)[0] }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">収支管理</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> 記録を追加
        </button>
      </div>

      {/* Monthly chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-700 mb-4">月別収支</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData}>
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 10000).toFixed(0)}万`} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Bar dataKey="収入" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="支出" fill="#f87171" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'income', 'expense', 'transfer'] as const).map(t => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${filterType === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
          >
            {t === 'all' ? 'すべて' : TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-50">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">取引がありません</div>
        )}
        {filtered.map(tx => (
          <div key={tx.id} className="flex items-center gap-3 px-5 py-4">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
              ${tx.type === 'income' ? 'bg-green-100 text-green-600' : tx.type === 'expense' ? 'bg-red-100 text-red-500' : 'bg-blue-100 text-blue-500'}`}>
              {tx.type === 'income' ? <TrendingUp className="w-4 h-4" /> : tx.type === 'expense' ? <TrendingDown className="w-4 h-4" /> : <ArrowLeftRight className="w-4 h-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-800 text-sm truncate">{tx.description}</div>
              <div className="text-xs text-gray-400">{tx.date} · {tx.category}</div>
            </div>
            <div className={`font-bold text-base ${tx.type === 'income' ? 'text-green-600' : tx.type === 'expense' ? 'text-red-500' : 'text-blue-500'}`}>
              {tx.type === 'expense' ? '-' : '+'}{formatCurrency(tx.amount)}
            </div>
            <button onClick={() => onDelete(tx.id)} className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-800 mb-4">取引を追加</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">種類</label>
                <div className="flex gap-2">
                  {(['income', 'expense', 'transfer'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeChange(t)}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${form.type === t
                        ? t === 'income' ? 'bg-green-500 text-white' : t === 'expense' ? 'bg-red-400 text-white' : 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-600'}`}
                    >
                      {TYPE_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">日付</label>
                <input type="date" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">カテゴリ</label>
                <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {getCategories(form.type).map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">金額 (円)</label>
                <input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.amount || ''} onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))} min={1} required />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">説明</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm hover:bg-gray-50">
                  キャンセル
                </button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-sm hover:bg-blue-700 font-medium">
                  追加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
