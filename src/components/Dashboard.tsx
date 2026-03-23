import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis } from 'recharts';
import { TrendingUp, TrendingDown, Target, Wallet } from 'lucide-react';
import type { Asset, Transaction, Goal, AssetCategory } from '../types';
import { formatCurrency, CATEGORY_LABELS, CATEGORY_COLORS } from '../utils';

interface Props {
  assets: Asset[];
  transactions: Transaction[];
  goals: Goal[];
}

export default function Dashboard({ assets, transactions, goals }: Props) {
  const totalAssets = useMemo(() => assets.reduce((sum, a) => sum + a.amount, 0), [assets]);

  const byCategory = useMemo(() => {
    const map: Partial<Record<AssetCategory, number>> = {};
    assets.forEach(a => { map[a.category] = (map[a.category] ?? 0) + a.amount; });
    return Object.entries(map).map(([key, value]) => ({
      name: CATEGORY_LABELS[key as AssetCategory],
      value,
      color: CATEGORY_COLORS[key as AssetCategory],
    }));
  }, [assets]);

  const totalGain = useMemo(() => {
    return assets.reduce((sum, a) => {
      if (a.purchasePrice) return sum + (a.amount - a.purchasePrice);
      return sum;
    }, 0);
  }, [assets]);

  const monthlyIncome = useMemo(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return transactions
      .filter(t => t.type === 'income' && t.date.startsWith(thisMonth))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const monthlyExpense = useMemo(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return transactions
      .filter(t => t.type === 'expense' && t.date.startsWith(thisMonth))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  // Mock monthly trend data (last 6 months)
  const trendData = useMemo(() => {
    const months = [];
    const base = totalAssets - 500000;
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      months.push({
        month: `${d.getMonth() + 1}月`,
        total: Math.round(base + (5 - i) * 100000 + Math.random() * 50000),
      });
    }
    months[months.length - 1].total = totalAssets;
    return months;
  }, [totalAssets]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="総資産"
          value={formatCurrency(totalAssets)}
          icon={<Wallet className="w-5 h-5" />}
          color="blue"
        />
        <SummaryCard
          title="含み損益"
          value={formatCurrency(totalGain)}
          icon={totalGain >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
          color={totalGain >= 0 ? 'green' : 'red'}
          sub={totalGain >= 0 ? '▲ 利益' : '▼ 損失'}
        />
        <SummaryCard
          title="今月の収入"
          value={formatCurrency(monthlyIncome)}
          icon={<TrendingUp className="w-5 h-5" />}
          color="green"
        />
        <SummaryCard
          title="今月の支出"
          value={formatCurrency(monthlyExpense)}
          icon={<TrendingDown className="w-5 h-5" />}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Allocation Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">資産配分</h2>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={byCategory} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  {byCategory.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {byCategory.map(item => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-medium text-gray-800">{((item.value / totalAssets) * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trend Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">資産推移（過去6ヶ月）</h2>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 10000).toFixed(0)}万`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" fill="url(#colorTotal)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goals Progress */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-500" />
          目標達成状況
        </h2>
        <div className="space-y-4">
          {goals.map(goal => {
            const pct = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            return (
              <div key={goal.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{goal.title}</span>
                  <span className="text-gray-500">
                    {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className="h-3 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: pct >= 100 ? '#10b981' : '#3b82f6' }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>{pct.toFixed(1)}% 達成</span>
                  <span>目標: {goal.deadline}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">最近の取引</h2>
        <div className="space-y-3">
          {transactions.slice(0, 5).map(tx => (
            <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold
                  ${tx.type === 'income' ? 'bg-green-500' : tx.type === 'expense' ? 'bg-red-400' : 'bg-blue-400'}`}>
                  {tx.type === 'income' ? '収' : tx.type === 'expense' ? '支' : '移'}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-700">{tx.description}</div>
                  <div className="text-xs text-gray-400">{tx.date} · {tx.category}</div>
                </div>
              </div>
              <span className={`font-semibold ${tx.type === 'income' ? 'text-green-600' : tx.type === 'expense' ? 'text-red-500' : 'text-blue-500'}`}>
                {tx.type === 'expense' ? '-' : '+'}{formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon, color, sub }: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'red' | 'orange';
  sub?: string;
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    orange: 'bg-orange-50 text-orange-600',
  };
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{title}</span>
        <div className={`p-2 rounded-xl ${colors[color]}`}>{icon}</div>
      </div>
      <div className="text-xl font-bold text-gray-800 leading-tight">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}
