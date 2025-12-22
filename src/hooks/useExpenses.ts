import { useState, useEffect } from 'react';
import { Expense, Category } from '@/types/expense';

const STORAGE_KEY = 'expenses-tracker-data';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setExpenses(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const getTotalSpent = () => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  };

  const getSpentByCategory = () => {
    return expenses.reduce((acc, e) => {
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

  const getExpenseCount = () => expenses.length;

  return {
    expenses,
    addExpense,
    deleteExpense,
    getTotalSpent,
    getSpentByCategory,
    getThisMonthTotal,
    getExpenseCount,
  };
}
