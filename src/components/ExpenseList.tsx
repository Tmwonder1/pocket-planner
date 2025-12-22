import { Expense } from '@/types/expense';
import { ExpenseCard } from './ExpenseCard';
import { Receipt } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="glass rounded-2xl p-12 text-center animate-fade-in shadow-card">
        <div className="w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center mx-auto mb-4">
          <Receipt className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground mb-2">
          No expenses yet
        </h3>
        <p className="text-muted-foreground text-sm">
          Add your first expense to start tracking your spending.
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 shadow-card animate-fade-in">
      <h3 className="font-display text-lg font-semibold mb-4 text-foreground">
        Recent Expenses
      </h3>
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
        {expenses.map((expense, index) => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            onDelete={onDelete}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
