import { Category, CATEGORIES } from '@/types/expense';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface CategoryBreakdownProps {
  spentByCategory: Record<Category, number>;
  total: number;
}

const categoryColors: Record<string, string> = {
  food: 'hsl(28, 92%, 55%)',
  transport: 'hsl(210, 92%, 55%)',
  entertainment: 'hsl(280, 72%, 60%)',
  shopping: 'hsl(340, 72%, 55%)',
  bills: 'hsl(45, 92%, 50%)',
  health: 'hsl(142, 72%, 50%)',
  other: 'hsl(215, 20%, 50%)',
};

const categoryBarColors: Record<string, string> = {
  food: 'bg-category-food',
  transport: 'bg-category-transport',
  entertainment: 'bg-category-entertainment',
  shopping: 'bg-category-shopping',
  bills: 'bg-category-bills',
  health: 'bg-category-health',
  other: 'bg-category-other',
};

export function CategoryBreakdown({ spentByCategory, total }: CategoryBreakdownProps) {
  const sortedCategories = CATEGORIES.filter((c) => spentByCategory[c.value] > 0).sort(
    (a, b) => (spentByCategory[b.value] || 0) - (spentByCategory[a.value] || 0)
  );

  const chartData = sortedCategories.map((cat) => ({
    name: cat.label,
    value: spentByCategory[cat.value] || 0,
    icon: cat.icon,
    category: cat.value,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="glass rounded-lg p-3 shadow-elevated border border-border/50">
          <p className="text-sm font-medium text-foreground flex items-center gap-2">
            <span>{data.icon}</span>
            {data.name}
          </p>
          <p className="text-lg font-display font-bold text-primary">
            ${data.value.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground">{percentage}% of total</p>
        </div>
      );
    }
    return null;
  };

  if (sortedCategories.length === 0) {
    return (
      <div className="glass rounded-2xl p-6 shadow-card animate-fade-in">
        <h3 className="font-display text-lg font-semibold mb-4 text-foreground">
          Spending by Category
        </h3>
        <p className="text-muted-foreground text-sm">
          No expenses yet. Add your first expense to see the breakdown.
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 shadow-card animate-fade-in">
      <h3 className="font-display text-lg font-semibold mb-4 text-foreground">
        Spending by Category
      </h3>

      {/* Donut Chart */}
      <div className="h-[200px] w-full mb-6 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={categoryColors[entry.category]}
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-display text-xl font-bold text-foreground">
              ${total.toFixed(0)}
            </p>
          </div>
        </div>
      </div>

      {/* Legend / Breakdown List */}
      <div className="space-y-3">
        {sortedCategories.map((cat, index) => {
          const amount = spentByCategory[cat.value] || 0;
          const percentage = total > 0 ? (amount / total) * 100 : 0;

          return (
            <div
              key={cat.value}
              className="flex items-center justify-between animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: categoryColors[cat.value] }}
                />
                <span className="text-sm text-foreground flex items-center gap-1.5">
                  <span>{cat.icon}</span>
                  {cat.label}
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-foreground">
                  ${amount.toFixed(2)}
                </span>
                <span className="text-xs text-muted-foreground ml-1">
                  ({percentage.toFixed(0)}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
