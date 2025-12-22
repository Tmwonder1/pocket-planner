import { Category, CATEGORIES, Budget } from '@/types/expense';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface BudgetProgressProps {
  budgets: Budget[];
  spentByCategory: Record<Category, number>;
}

const categoryBarColors: Record<string, { bg: string; fill: string }> = {
  food: { bg: 'bg-category-food/20', fill: 'bg-category-food' },
  transport: { bg: 'bg-category-transport/20', fill: 'bg-category-transport' },
  entertainment: { bg: 'bg-category-entertainment/20', fill: 'bg-category-entertainment' },
  shopping: { bg: 'bg-category-shopping/20', fill: 'bg-category-shopping' },
  bills: { bg: 'bg-category-bills/20', fill: 'bg-category-bills' },
  health: { bg: 'bg-category-health/20', fill: 'bg-category-health' },
  other: { bg: 'bg-category-other/20', fill: 'bg-category-other' },
};

export function BudgetProgress({ budgets, spentByCategory }: BudgetProgressProps) {
  if (budgets.length === 0) {
    return null;
  }

  const sortedBudgets = [...budgets].sort((a, b) => {
    const aSpent = spentByCategory[a.category] || 0;
    const bSpent = spentByCategory[b.category] || 0;
    const aPercent = aSpent / a.limit;
    const bPercent = bSpent / b.limit;
    return bPercent - aPercent;
  });

  return (
    <div className="glass rounded-2xl p-6 shadow-card animate-fade-in">
      <h3 className="font-display text-lg font-semibold mb-2 text-foreground">
        Budget Progress
      </h3>
      <p className="text-xs text-muted-foreground mb-4">This month's spending vs limits</p>

      <div className="space-y-4">
        {sortedBudgets.map((budget, index) => {
          const category = CATEGORIES.find((c) => c.value === budget.category);
          const spent = spentByCategory[budget.category] || 0;
          const percentage = Math.min((spent / budget.limit) * 100, 100);
          const isOverBudget = spent > budget.limit;
          const isNearLimit = percentage >= 80 && !isOverBudget;
          const remaining = budget.limit - spent;
          const colors = categoryBarColors[budget.category];

          return (
            <div
              key={budget.category}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span>{category?.icon}</span>
                  <span className="text-sm text-foreground">{category?.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {isOverBudget ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                  ) : isNearLimit ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-warning" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5 text-success" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      isOverBudget
                        ? 'text-destructive'
                        : isNearLimit
                        ? 'text-warning'
                        : 'text-foreground'
                    }`}
                  >
                    ${spent.toFixed(0)}
                    <span className="text-muted-foreground font-normal">
                      {' '}/ ${budget.limit.toFixed(0)}
                    </span>
                  </span>
                </div>
              </div>

              <div className={`h-2 rounded-full overflow-hidden ${colors.bg}`}>
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOverBudget
                      ? 'bg-destructive'
                      : isNearLimit
                      ? 'bg-warning'
                      : colors.fill
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <p
                className={`text-xs mt-1 ${
                  isOverBudget ? 'text-destructive' : 'text-muted-foreground'
                }`}
              >
                {isOverBudget
                  ? `$${Math.abs(remaining).toFixed(0)} over budget`
                  : `$${remaining.toFixed(0)} remaining`}
              </p>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-border/50">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total Budget</span>
          <span className="text-sm font-medium text-foreground">
            ${budgets.reduce((sum, b) => sum + b.limit, 0).toFixed(0)}/mo
          </span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-sm text-muted-foreground">Total Spent</span>
          <span className="text-sm font-medium text-foreground">
            ${budgets
              .reduce((sum, b) => sum + (spentByCategory[b.category] || 0), 0)
              .toFixed(0)}
          </span>
        </div>
      </div>
    </div>
  );
}
