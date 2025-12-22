import { Expense, CATEGORIES } from '@/types/expense';
import { Button } from '@/components/ui/button';
import { Trash2, Pencil } from 'lucide-react';
import { format } from 'date-fns';

interface ExpenseCardProps {
  expense: Expense;
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
  index: number;
}

const categoryColorMap: Record<string, string> = {
  food: 'bg-category-food/20 text-category-food border-category-food/30',
  transport: 'bg-category-transport/20 text-category-transport border-category-transport/30',
  entertainment: 'bg-category-entertainment/20 text-category-entertainment border-category-entertainment/30',
  shopping: 'bg-category-shopping/20 text-category-shopping border-category-shopping/30',
  bills: 'bg-category-bills/20 text-category-bills border-category-bills/30',
  health: 'bg-category-health/20 text-category-health border-category-health/30',
  other: 'bg-category-other/20 text-category-other border-category-other/30',
};

export function ExpenseCard({ expense, onDelete, onEdit, index }: ExpenseCardProps) {
  const category = CATEGORIES.find((c) => c.value === expense.category);

  return (
    <div
      className="glass rounded-xl p-4 flex items-center justify-between gap-4 group hover:bg-accent/50 transition-all duration-300 animate-slide-up cursor-pointer"
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={() => onEdit(expense)}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl border ${categoryColorMap[expense.category]}`}
        >
          {category?.icon}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">
            {expense.description}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className={`px-2 py-0.5 rounded-full text-xs border ${categoryColorMap[expense.category]}`}
            >
              {category?.label}
            </span>
            <span>•</span>
            <span>{format(new Date(expense.date), 'MMM d, yyyy')}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="font-display text-lg font-semibold text-destructive">
          -${expense.amount.toFixed(2)}
        </span>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(expense);
            }}
            className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(expense.id);
            }}
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
