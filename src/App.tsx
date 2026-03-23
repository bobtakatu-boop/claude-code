import { useState } from 'react';
import { LayoutDashboard, Wallet, ArrowLeftRight, Target } from 'lucide-react';
import { useAppStore } from './store';
import Dashboard from './components/Dashboard';
import Assets from './components/Assets';
import Transactions from './components/Transactions';
import Goals from './components/Goals';
import './index.css';

type Page = 'dashboard' | 'assets' | 'transactions' | 'goals';

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'ダッシュボード', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'assets', label: '資産管理', icon: <Wallet className="w-5 h-5" /> },
  { id: 'transactions', label: '収支管理', icon: <ArrowLeftRight className="w-5 h-5" /> },
  { id: 'goals', label: '目標管理', icon: <Target className="w-5 h-5" /> },
];

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const { state, addAsset, updateAsset, deleteAsset, addTransaction, deleteTransaction, addGoal, updateGoal, deleteGoal } = useAppStore();
  const totalAssets = state.assets.reduce((s, a) => s + a.amount, 0);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-800 text-lg">資産形成アプリ</span>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            総資産: <span className="font-bold text-blue-600">
              {new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(totalAssets)}
            </span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-4xl mx-auto w-full">
        {/* Sidebar (desktop) */}
        <aside className="hidden sm:flex flex-col w-52 py-6 px-3 gap-1 flex-shrink-0">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left
                ${page === item.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-white hover:text-gray-900'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 min-w-0">
          {page === 'dashboard' && (
            <Dashboard assets={state.assets} transactions={state.transactions} goals={state.goals} />
          )}
          {page === 'assets' && (
            <Assets assets={state.assets} onAdd={addAsset} onUpdate={updateAsset} onDelete={deleteAsset} />
          )}
          {page === 'transactions' && (
            <Transactions transactions={state.transactions} onAdd={addTransaction} onDelete={deleteTransaction} />
          )}
          {page === 'goals' && (
            <Goals goals={state.goals} totalAssets={totalAssets} onAdd={addGoal} onUpdate={updateGoal} onDelete={deleteGoal} />
          )}
        </main>
      </div>

      {/* Bottom Nav (mobile) */}
      <nav className="sm:hidden bg-white border-t border-gray-200 flex fixed bottom-0 left-0 right-0 z-40">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs transition-colors
              ${page === item.id ? 'text-blue-600' : 'text-gray-400'}`}
          >
            {item.icon}
            <span className="text-[10px]">{item.label.replace('管理', '').replace('ダッシュボード', 'ホーム')}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
