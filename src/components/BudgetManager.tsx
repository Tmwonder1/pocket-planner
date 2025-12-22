import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Category, CATEGORIES, Budget } from '@/types/expense';
import { Settings, Plus, Trash2 } from 'lucide-react';

interface BudgetManagerProps {
  budgets: Budget[];
  onSetBudget: (category: Category, limit: number) => void;
  onRemoveBudget: (category: Category) => void;
}

export function BudgetManager({
  budgets,
  onSetBudget,
  onRemoveBudget,
}: BudgetManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [amount, setAmount] = useState('');

  const handleSave = (category: Category) => {
    const limit = parseFloat(amount);
    if (!isNaN(limit) && limit > 0) {
      onSetBudget(category, limit);
      setEditingCategory(null);
      setAmount('');
    }
  };

  const startEditing = (category: Category) => {
    const existing = budgets.find((b) => b.category === category);
    setEditingCategory(category);
    setAmount(existing ? existing.limit.toString() : '');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="bg-secondary/50 border-border/50 hover:bg-primary/20 hover:border-primary/50"
        >
          <Settings className="w-4 h-4 mr-2" />
          Manage Budgets
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Monthly Budgets
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          {CATEGORIES.map((cat) => {
            const budget = budgets.find((b) => b.category === cat.value);
            const isEditing = editingCategory === cat.value;

            return (
              <div
                key={cat.value}
                className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{cat.icon}</span>
                  <span className="text-sm font-medium text-foreground">
                    {cat.label}
                  </span>
                </div>

                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                        $
                      </span>
                      <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-24 h-8 pl-5 text-sm bg-background border-border"
                        placeholder="0"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSave(cat.value);
                          if (e.key === 'Escape') {
                            setEditingCategory(null);
                            setAmount('');
                          }
                        }}
                      />
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleSave(cat.value)}
                      className="h-8 px-3"
                    >
                      Save
                    </Button>
                  </div>
                ) : budget ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-primary">
                      ${budget.limit.toFixed(0)}/mo
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => startEditing(cat.value)}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemoveBudget(cat.value)}
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing(cat.value)}
                    className="h-7 text-xs text-muted-foreground hover:text-primary"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Set Budget
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Set monthly spending limits for each category to help you stay on track.
        </p>
      </DialogContent>
    </Dialog>
  );
}
