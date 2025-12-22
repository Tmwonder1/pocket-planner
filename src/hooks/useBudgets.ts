import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { Budget, Category } from '@/types/expense';

export function useBudgets() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch budgets from database
  useEffect(() => {
    if (!user) {
      setBudgets([]);
      setLoading(false);
      return;
    }

    const fetchBudgets = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching budgets:', error);
      } else {
        setBudgets(
          (data || []).map((b) => ({
            category: b.category as Category,
            limit: Number(b.monthly_limit),
          }))
        );
      }
      setLoading(false);
    };

    fetchBudgets();
  }, [user]);

  const setBudget = async (category: Category, limit: number) => {
    if (!user) return;

    // Check if budget exists
    const existing = budgets.find((b) => b.category === category);

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('budgets')
        .update({ monthly_limit: limit })
        .eq('user_id', user.id)
        .eq('category', category);

      if (error) {
        console.error('Error updating budget:', error);
        return;
      }

      setBudgets((prev) =>
        prev.map((b) => (b.category === category ? { ...b, limit } : b))
      );
    } else {
      // Insert new
      const { error } = await supabase
        .from('budgets')
        .insert({
          user_id: user.id,
          category,
          monthly_limit: limit,
        });

      if (error) {
        console.error('Error adding budget:', error);
        return;
      }

      setBudgets((prev) => [...prev, { category, limit }]);
    }
  };

  const removeBudget = async (category: Category) => {
    if (!user) return;

    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('user_id', user.id)
      .eq('category', category);

    if (error) {
      console.error('Error removing budget:', error);
      return;
    }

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
    loading,
    setBudget,
    removeBudget,
    getBudget,
    getTotalBudget,
  };
}
