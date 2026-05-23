import { useMemo } from 'react';
import { Transaction, getMonthlyStats, getExpenseByCategory, formatCurrency } from '@/types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface MonthlyChartProps {
  transactions: Transaction[];
}

export function MonthlyChart({ transactions }: MonthlyChartProps) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const stats = useMemo(() => 
    getMonthlyStats(transactions, currentYear, currentMonth),
    [transactions, currentYear, currentMonth]
  );

  const expenseByCategory = useMemo(() =>
    getExpenseByCategory(transactions, currentYear, currentMonth),
    [transactions, currentYear, currentMonth]
  );

  // Prepare pie chart data
  const pieData = expenseByCategory.map(item => ({
    name: item.meta.label,
    value: item.amount,
    color: getCategoryColor(item.category),
  }));

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  return (
    <div className="space-y-4">
      {/* Month Header */}
      <div className="text-center">
        <h3 className="text-lg font-semibold">{currentYear}年 {monthNames[currentMonth]}</h3>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 rounded-lg bg-surface-elevated">
          <p className="text-xs text-text-secondary mb-1">收入</p>
          <p className="text-lg font-bold text-success font-number">{formatCurrency(stats.income)}</p>
        </div>
        <div className="text-center p-3 rounded-lg bg-surface-elevated">
          <p className="text-xs text-text-secondary mb-1">支出</p>
          <p className="text-lg font-bold text-danger font-number">{formatCurrency(stats.expense)}</p>
        </div>
        <div className="text-center p-3 rounded-lg bg-surface-elevated">
          <p className="text-xs text-text-secondary mb-1">结余</p>
          <p className={`text-lg font-bold font-number ${stats.balance >= 0 ? 'text-primary' : 'text-danger'}`}>
            {formatCurrency(stats.balance)}
          </p>
        </div>
      </div>

      {/* Pie Chart */}
      {pieData.length > 0 ? (
        <div className="chart-container">
          <h4 className="text-sm font-semibold mb-3">支出分布</h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--surface-elevated))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  formatter={(value) => (
                    <span style={{ color: 'hsl(var(--text-secondary))', fontSize: '11px' }}>
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="chart-container text-center py-8">
          <p className="text-sm text-text-tertiary">本月暂无支出数据</p>
        </div>
      )}

      {/* Category Breakdown */}
      {expenseByCategory.length > 0 && (
        <div className="card p-4">
          <h4 className="text-sm font-semibold mb-3">分类明细</h4>
          <div className="space-y-2">
            {expenseByCategory.map(item => (
              <div key={item.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full bg-${item.meta.color}`} />
                  <span className="text-sm">{item.meta.label}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-number font-medium">{formatCurrency(item.amount)}</p>
                  <p className="text-xs text-text-tertiary">
                    {((item.amount / stats.expense) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    food: '#06B6D4',
    transport: '#EAB308',
    shopping: '#EC4899',
    entertainment: '#8B5CF6',
    housing: '#10B981',
    health: '#EF4444',
    education: '#F97316',
    digital: '#8B5CF6',
    other: '#6B7280',
  };
  return colors[category] || '#6B7280';
}
