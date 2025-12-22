import { useState, useEffect, useMemo } from 'react';
import { Expense, Category } from '@/types/expense';
import { isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';

const STORAGE_KEY = 'expenses-tracker-data';

interface DateRange {
  from: Date | null;
  to: Date | null;
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setExpenses(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      // Filter by date range
      if (dateRange.from || dateRange.to) {
        const expenseDate = parseISO(expense.date);
        
        if (dateRange.from && dateRange.to) {
          if (!isWithinInterval(expenseDate, {
            start: startOfDay(dateRange.from),
            end: endOfDay(dateRange.to),
          })) {
            return false;
          }
        } else if (dateRange.from) {
          if (expenseDate < startOfDay(dateRange.from)) {
            return false;
          }
        } else if (dateRange.to) {
          if (expenseDate > endOfDay(dateRange.to)) {
            return false;
          }
        }
      }

      // Filter by categories
      if (selectedCategories.length > 0) {
        if (!selectedCategories.includes(expense.category)) {
          return false;
        }
      }

      return true;
    });
  }, [expenses, dateRange, selectedCategories]);

  const addExpense = (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const updateExpense = (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const getTotalSpent = (useFiltered = false) => {
    const list = useFiltered ? filteredExpenses : expenses;
    return list.reduce((sum, e) => sum + e.amount, 0);
  };

  const getSpentByCategory = (useFiltered = false) => {
    const list = useFiltered ? filteredExpenses : expenses;
    return list.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<Category, number>);
  };

  const getThisMonthTotal = () => {
    const now = new Date();
    const thisMonth = expenses.filter((e) => {
      const expenseDate = new Date(e.date);
      return (
        expenseDate.getMonth() === now.getMonth() &&
        expenseDate.getFullYear() === now.getFullYear()
      );
    });
    return thisMonth.reduce((sum, e) => sum + e.amount, 0);
  };

  const getExpenseCount = (useFiltered = false) => {
    const list = useFiltered ? filteredExpenses : expenses;
    return list.length;
  };

  const clearFilters = () => {
    setDateRange({ from: null, to: null });
    setSelectedCategories([]);
  };

  const hasActiveFilters = dateRange.from !== null || dateRange.to !== null || selectedCategories.length > 0;

  return {
    expenses,
    filteredExpenses,
    addExpense,
    updateExpense,
    deleteExpense,
    getTotalSpent,
    getSpentByCategory,
    getThisMonthTotal,
    getExpenseCount,
    // Filter state
    dateRange,
    setDateRange,
    selectedCategories,
    setSelectedCategories,
    clearFilters,
    hasActiveFilters,
  };
}
