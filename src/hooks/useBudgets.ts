import { useState, useEffect } from 'react';
import { Budget, Category } from '@/types/expense';

const STORAGE_KEY = 'expenses-tracker-budgets';

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setBudgets(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
  }, [budgets]);

  const setBudget = (category: Category, limit: number) => {
    setBudgets((prev) => {
      const existing = prev.find((b) => b.category === category);
      if (existing) {
        return prev.map((b) =>
          b.category === category ? { ...b, limit } : b
        );
      }
      return [...prev, { category, limit }];
    });
  };

  const removeBudget = (category: Category) => {
    setBudgets((prev) => prev.filter((b) => b.category !== category));
  };

  const getBudget = (category: Category): number | null => {
    const budget = budgets.find((b) => b.category === category);
    return budget ? budget.limit : null;
  };

  const getTotalBudget = (): number => {
    return budgets.reduce((sum, b) => sum + b.limit, 0);
  };

  return {
    budgets,
    setBudget,
    removeBudget,
    getBudget,
    getTotalBudget,
  };
}
