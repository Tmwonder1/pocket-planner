import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExpenses } from '@/hooks/useExpenses';
import { useBudgets } from '@/hooks/useBudgets';
import { useAuth } from '@/hooks/useAuth';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { StatsCard } from '@/components/StatsCard';
import { CategoryBreakdown } from '@/components/CategoryBreakdown';
import { SpendingChart } from '@/components/SpendingChart';
import { ExpenseFilters } from '@/components/ExpenseFilters';
import { BudgetManager } from '@/components/BudgetManager';
import { BudgetProgress } from '@/components/BudgetProgress';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingDown, Calendar, Receipt, Filter, Target, LogOut, Loader2 } from 'lucide-react';

const Index = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();

  const {
    expenses,
    filteredExpenses,
    loading: expensesLoading,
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
  } = useExpenses();

  const { budgets, setBudget, removeBudget, getTotalBudget } = useBudgets();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const totalSpent = getTotalSpent();
  const filteredTotal = getTotalSpent(true);
  const thisMonthTotal = getThisMonthTotal();
  const spentByCategory = getSpentByCategory(true);
  const thisMonthByCategory = getThisMonthSpentByCategory();
  const expenseCount = getExpenseCount();
  const filteredCount = getExpenseCount(true);
  const totalBudget = getTotalBudget();

  // Get this month's spending by category for budget comparison
  function getThisMonthSpentByCategory() {
    const now = new Date();
    return expenses
      .filter((e) => {
        const expenseDate = new Date(e.date);
        return (
          expenseDate.getMonth() === now.getMonth() &&
          expenseDate.getFullYear() === now.getFullYear()
        );
      })
      .reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
      }, {} as Record<string, number>);
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Background glow effect */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(174_72%_50%_/_0.08)_0%,_transparent_50%)] pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8 sm:mb-12 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center glow">
                  <Wallet className="w-5 h-5 text-primary" />
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                  Expense Tracker
                </h1>
              </div>
              <p className="text-muted-foreground">
                Welcome, {user.email}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <BudgetManager
                budgets={budgets}
                onSetBudget={setBudget}
                onRemoveBudget={removeBudget}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="bg-secondary/50 border-border/50 hover:bg-destructive/20 hover:border-destructive/50 hover:text-destructive"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Spent"
            value={`$${totalSpent.toFixed(2)}`}
            icon={<TrendingDown className="w-6 h-6" />}
            variant="destructive"
            index={0}
          />
          <StatsCard
            title="This Month"
            value={`$${thisMonthTotal.toFixed(2)}`}
            icon={<Calendar className="w-6 h-6" />}
            variant="primary"
            index={1}
          />
          <StatsCard
            title="Transactions"
            value={expenseCount.toString()}
            icon={<Receipt className="w-6 h-6" />}
            index={2}
          />
          <StatsCard
            title={totalBudget > 0 ? "Budget" : hasActiveFilters ? "Filtered" : "Categories"}
            value={
              totalBudget > 0
                ? `$${totalBudget.toFixed(0)}`
                : hasActiveFilters
                ? `$${filteredTotal.toFixed(2)}`
                : Object.keys(getSpentByCategory()).length.toString()
            }
            subtitle={
              totalBudget > 0
                ? `${budgets.length} categories`
                : hasActiveFilters
                ? `${filteredCount} expenses`
                : undefined
            }
            icon={
              totalBudget > 0 ? (
                <Target className="w-6 h-6" />
              ) : hasActiveFilters ? (
                <Filter className="w-6 h-6" />
              ) : (
                <Wallet className="w-6 h-6" />
              )
            }
            index={3}
          />
        </div>

        {/* Add Expense Form */}
        <div className="mb-8">
          <ExpenseForm onSubmit={addExpense} />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <ExpenseFilters
            dateRange={dateRange}
            selectedCategories={selectedCategories}
            onDateRangeChange={setDateRange}
            onCategoriesChange={setSelectedCategories}
            onClear={clearFilters}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <SpendingChart expenses={expenses} />
            <ExpenseList expenses={filteredExpenses} onDelete={deleteExpense} onUpdate={updateExpense} />
          </div>
          <div className="space-y-6">
            {budgets.length > 0 && (
              <BudgetProgress
                budgets={budgets}
                spentByCategory={thisMonthByCategory}
              />
            )}
            <CategoryBreakdown
              spentByCategory={spentByCategory}
              total={filteredTotal}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
