import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { Expense, Category } from '@/types/expense';
import { isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';

interface DateRange {
  from: Date | null;
  to: Date | null;
}

export function useExpenses() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);

  // Fetch expenses from database
  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    const fetchExpenses = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) {
        console.error('Error fetching expenses:', error);
      } else {
        setExpenses(
          (data || []).map((e) => ({
            id: e.id,
            amount: Number(e.amount),
            category: e.category as Category,
            description: e.description,
            date: e.date,
            createdAt: e.created_at,
          }))
        );
      }
      setLoading(false);
    };

    fetchExpenses();
  }, [user]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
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

      if (selectedCategories.length > 0) {
        if (!selectedCategories.includes(expense.category)) {
          return false;
        }
      }

      return true;
    });
  }, [expenses, dateRange, selectedCategories]);

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('expenses')
      .insert({
        user_id: user.id,
        amount: expense.amount,
        category: expense.category,
        description: expense.description,
        date: expense.date,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding expense:', error);
      return;
    }

    const newExpense: Expense = {
      id: data.id,
      amount: Number(data.amount),
      category: data.category as Category,
      description: data.description,
      date: data.date,
      createdAt: data.created_at,
    };

    setExpenses((prev) => [newExpense, ...prev]);
  };

  const updateExpense = async (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
    if (!user) return;

    const { error } = await supabase
      .from('expenses')
      .update({
        amount: updates.amount,
        category: updates.category,
        description: updates.description,
        date: updates.date,
      })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error updating expense:', error);
      return;
    }

    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const deleteExpense = async (id: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting expense:', error);
      return;
    }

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
    loading,
    addExpense,
    updateExpense,
    deleteExpense,
    getTotalSpent,
    getSpentByCategory,
    getThisMonthTotal,
    getExpenseCount,
    dateRange,
    setDateRange,
    selectedCategories,
    setSelectedCategories,
    clearFilters,
    hasActiveFilters,
  };
}
