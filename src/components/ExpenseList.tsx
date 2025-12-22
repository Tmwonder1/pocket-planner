import { useState } from 'react';
import { Expense } from '@/types/expense';
import { ExpenseCard } from './ExpenseCard';
import { EditExpenseDialog } from './EditExpenseDialog';
import { Button } from '@/components/ui/button';
import { Receipt, Download } from 'lucide-react';
import { exportToCSV } from '@/lib/exportCSV';
import { useToast } from '@/hooks/use-toast';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => void;
}

export function ExpenseList({ expenses, onDelete, onUpdate }: ExpenseListProps) {
  const { toast } = useToast();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleExport = () => {
    if (expenses.length === 0) {
      toast({
        title: 'No expenses to export',
        description: 'Add some expenses first before exporting.',
        variant: 'destructive',
      });
      return;
    }

    exportToCSV(expenses, 'expenses');
    toast({
      title: 'Export successful',
      description: `Exported ${expenses.length} expenses to CSV.`,
    });
  };

  const handleSave = (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
    onUpdate(id, updates);
    toast({
      title: 'Expense updated',
      description: 'Your changes have been saved.',
    });
  };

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
    <>
      <div className="glass rounded-2xl p-6 shadow-card animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold text-foreground">
            Recent Expenses
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="h-8 text-xs bg-secondary/50 border-border/50 hover:bg-primary/20 hover:border-primary/50"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export CSV
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mb-4">Click an expense to edit</p>
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {expenses.map((expense, index) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              onDelete={onDelete}
              onEdit={setEditingExpense}
              index={index}
            />
          ))}
        </div>
      </div>

      <EditExpenseDialog
        expense={editingExpense}
        isOpen={editingExpense !== null}
        onClose={() => setEditingExpense(null)}
        onSave={handleSave}
      />
    </>
  );
}
