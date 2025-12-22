import { useState } from 'react';
import { Category, CATEGORIES } from '@/types/expense';
import { DonutChart3D } from './DonutChart3D';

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

export function CategoryBreakdown({ spentByCategory, total }: CategoryBreakdownProps) {
  const [hoveredCategory, setHoveredCategory] = useState<Category | null>(null);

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
      <h3 className="font-display text-lg font-semibold mb-2 text-foreground">
        Spending by Category
      </h3>
      <p className="text-xs text-muted-foreground mb-2">Drag to rotate</p>

      {/* 3D Donut Chart */}
      <DonutChart3D
        spentByCategory={spentByCategory}
        total={total}
        onHoverCategory={setHoveredCategory}
        hoveredCategory={hoveredCategory}
      />

      {/* Legend / Breakdown List */}
      <div className="space-y-3 mt-4">
        {sortedCategories.map((cat, index) => {
          const amount = spentByCategory[cat.value] || 0;
          const percentage = total > 0 ? (amount / total) * 100 : 0;
          const isHovered = hoveredCategory === cat.value;

          return (
            <div
              key={cat.value}
              className={`flex items-center justify-between animate-slide-up transition-all duration-200 rounded-lg px-2 py-1 -mx-2 ${
                isHovered ? 'bg-accent/50' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
              onMouseEnter={() => setHoveredCategory(cat.value)}
              onMouseLeave={() => setHoveredCategory(null)}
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
