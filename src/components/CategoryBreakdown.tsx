import { Category, CATEGORIES } from '@/types/expense';

interface CategoryBreakdownProps {
  spentByCategory: Record<Category, number>;
  total: number;
}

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
      <h3 className="font-display text-lg font-semibold mb-6 text-foreground">
        Spending by Category
      </h3>

      <div className="space-y-4">
        {sortedCategories.map((cat, index) => {
          const amount = spentByCategory[cat.value] || 0;
          const percentage = total > 0 ? (amount / total) * 100 : 0;

          return (
            <div
              key={cat.value}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span>{cat.icon}</span>
                  <span className="text-sm text-foreground">{cat.label}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-foreground">
                    ${amount.toFixed(2)}
                  </span>
                  <span className="text-xs text-muted-foreground ml-2">
                    ({percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
              <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${categoryBarColors[cat.value]}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
