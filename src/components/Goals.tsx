import { useState } from 'react';
import { Plus, Edit2, Trash2, Target, CheckCircle } from 'lucide-react';
import type { Goal, AssetCategory } from '../types';
import { formatCurrency, CATEGORY_LABELS, CATEGORY_COLORS } from '../utils';

interface Props {
  goals: Goal[];
  totalAssets: number;
  onAdd: (goal: Omit<Goal, 'id'>) => void;
  onUpdate: (id: string, changes: Partial<Goal>) => void;
  onDelete: (id: string) => void;
}

const CATEGORIES: AssetCategory[] = ['cash', 'stock', 'bond', 'real_estate', 'crypto', 'other'];

const emptyForm = (): Omit<Goal, 'id'> => ({
  title: '',
  targetAmount: 0,
  currentAmount: 0,
  deadline: '',
  category: 'cash',
});

export default function Goals({ goals, totalAssets, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || form.targetAmount <= 0) return;
    if (editId) {
      onUpdate(editId, form);
      setEditId(null);
    } else {
      onAdd(form);
    }
    setForm(emptyForm());
    setShowForm(false);
  }

  function startEdit(goal: Goal) {
    setForm({ title: goal.title, targetAmount: goal.targetAmount, currentAmount: goal.currentAmount, deadline: goal.deadline, category: goal.category });
    setEditId(goal.id);
    setShowForm(true);
  }

  function daysLeft(deadline: string) {
    const diff = new Date(deadline).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">目標管理</h1>
          <p className="text-sm text-gray-500 mt-1">総資産: {formatCurrency(totalAssets)}</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm()); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> 目標を追加
        </button>
      </div>

      <div className="grid gap-4">
        {goals.map(goal => {
          const pct = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
          const remaining = goal.targetAmount - goal.currentAmount;
          const days = daysLeft(goal.deadline);
          const done = pct >= 100;

          return (
            <div key={goal.id} className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: CATEGORY_COLORS[goal.category] }}>
                    {done ? <CheckCircle className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{goal.title}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full text-white mt-1 inline-block" style={{ backgroundColor: CATEGORY_COLORS[goal.category] }}>
                      {CATEGORY_LABELS[goal.category]}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(goal)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => onDelete(goal.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">現在</span>
                  <span className="font-semibold text-gray-800">{formatCurrency(goal.currentAmount)}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                  <div
                    className="h-4 rounded-full transition-all duration-500 relative"
                    style={{ width: `${pct}%`, backgroundColor: done ? '#10b981' : CATEGORY_COLORS[goal.category] }}
                  >
                    {pct > 15 && (
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-white text-xs font-bold">
                        {pct.toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">目標</span>
                  <span className="font-semibold text-gray-800">{formatCurrency(goal.targetAmount)}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-50">
                  <div className="text-center">
                    <div className="text-xs text-gray-400">残り必要額</div>
                    <div className={`font-bold text-sm mt-0.5 ${done ? 'text-green-600' : 'text-gray-800'}`}>
                      {done ? '達成!' : formatCurrency(remaining)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">達成率</div>
                    <div className="font-bold text-sm mt-0.5 text-blue-600">{pct.toFixed(1)}%</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">残り日数</div>
                    <div className={`font-bold text-sm mt-0.5 ${days < 0 ? 'text-red-500' : days < 365 ? 'text-orange-500' : 'text-gray-700'}`}>
                      {days < 0 ? `${Math.abs(days)}日超過` : `${days}日`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {goals.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Target className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>目標を設定しましょう</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editId ? '目標を編集' : '目標を追加'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">目標名</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="例: 住宅購入頭金" required />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">カテゴリ</label>
                <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as AssetCategory }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">目標金額 (円)</label>
                <input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.targetAmount || ''} onChange={e => setForm(f => ({ ...f, targetAmount: Number(e.target.value) }))} min={1} required />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">現在の金額 (円)</label>
                <input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.currentAmount || ''} onChange={e => setForm(f => ({ ...f, currentAmount: Number(e.target.value) }))} min={0} />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">目標期日</label>
                <input type="date" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm hover:bg-gray-50">
                  キャンセル
                </button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-sm hover:bg-blue-700 font-medium">
                  {editId ? '更新' : '追加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
