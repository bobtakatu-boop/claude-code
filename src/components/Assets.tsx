import { useState } from 'react';
import { Plus, Edit2, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import type { Asset, AssetCategory } from '../types';
import { formatCurrency, CATEGORY_LABELS, CATEGORY_COLORS } from '../utils';

interface Props {
  assets: Asset[];
  onAdd: (asset: Omit<Asset, 'id'>) => void;
  onUpdate: (id: string, changes: Partial<Asset>) => void;
  onDelete: (id: string) => void;
}

const CATEGORIES: AssetCategory[] = ['cash', 'stock', 'bond', 'real_estate', 'crypto', 'other'];

const emptyForm = (): Omit<Asset, 'id'> => ({
  name: '',
  category: 'cash',
  amount: 0,
  purchasePrice: undefined,
  purchaseDate: '',
  note: '',
});

export default function Assets({ assets, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [filterCat, setFilterCat] = useState<AssetCategory | 'all'>('all');

  const total = assets.reduce((s, a) => s + a.amount, 0);
  const filtered = filterCat === 'all' ? assets : assets.filter(a => a.category === filterCat);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || form.amount <= 0) return;
    if (editId) {
      onUpdate(editId, form);
      setEditId(null);
    } else {
      onAdd(form);
    }
    setForm(emptyForm());
    setShowForm(false);
  }

  function startEdit(asset: Asset) {
    setForm({ name: asset.name, category: asset.category, amount: asset.amount, purchasePrice: asset.purchasePrice, purchaseDate: asset.purchaseDate ?? '', note: asset.note ?? '' });
    setEditId(asset.id);
    setShowForm(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">資産管理</h1>
          <p className="text-gray-500 text-sm mt-1">総資産: <span className="font-semibold text-blue-600">{formatCurrency(total)}</span></p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm()); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> 資産を追加
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        <FilterBtn label="すべて" active={filterCat === 'all'} onClick={() => setFilterCat('all')} />
        {CATEGORIES.map(cat => (
          <FilterBtn key={cat} label={CATEGORY_LABELS[cat]} active={filterCat === cat} onClick={() => setFilterCat(cat)} color={CATEGORY_COLORS[cat]} />
        ))}
      </div>

      {/* Asset List */}
      <div className="grid gap-3">
        {filtered.map(asset => {
          const gain = asset.purchasePrice ? asset.amount - asset.purchasePrice : null;
          const gainPct = asset.purchasePrice ? ((asset.amount - asset.purchasePrice) / asset.purchasePrice) * 100 : null;
          return (
            <div key={asset.id} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-3 h-12 rounded-full flex-shrink-0" style={{ backgroundColor: CATEGORY_COLORS[asset.category] }} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800">{asset.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: CATEGORY_COLORS[asset.category] }}>
                    {CATEGORY_LABELS[asset.category]}
                  </span>
                </div>
                {asset.note && <p className="text-xs text-gray-400 mt-0.5">{asset.note}</p>}
                {asset.purchaseDate && <p className="text-xs text-gray-400">取得日: {asset.purchaseDate}</p>}
              </div>
              <div className="text-right">
                <div className="font-bold text-gray-800 text-lg">{formatCurrency(asset.amount)}</div>
                {gain !== null && gainPct !== null && (
                  <div className={`flex items-center justify-end gap-1 text-sm ${gain >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {gain >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    {formatCurrency(Math.abs(gain))} ({gainPct > 0 ? '+' : ''}{gainPct.toFixed(1)}%)
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(asset)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => onDelete(asset.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">資産がありません</div>
        )}
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editId ? '資産を編集' : '資産を追加'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">資産名</label>
                <input
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="例: トヨタ自動車"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">カテゴリ</label>
                <select
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value as AssetCategory }))}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">現在価値 (円)</label>
                <input
                  type="number"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.amount || ''}
                  onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))}
                  min={0}
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">取得価格 (円) ※任意</label>
                <input
                  type="number"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.purchasePrice || ''}
                  onChange={e => setForm(f => ({ ...f, purchasePrice: e.target.value ? Number(e.target.value) : undefined }))}
                  min={0}
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">取得日 ※任意</label>
                <input
                  type="date"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.purchaseDate || ''}
                  onChange={e => setForm(f => ({ ...f, purchaseDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">メモ ※任意</label>
                <input
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.note || ''}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                />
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

function FilterBtn({ label, active, onClick, color }: { label: string; active: boolean; onClick: () => void; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${active ? 'text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
      style={active ? { backgroundColor: color ?? '#3b82f6' } : {}}
    >
      {label}
    </button>
  );
}
