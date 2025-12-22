import { useExpenses } from '@/hooks/useExpenses';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { StatsCard } from '@/components/StatsCard';
import { CategoryBreakdown } from '@/components/CategoryBreakdown';
import { SpendingChart } from '@/components/SpendingChart';
import { ExpenseFilters } from '@/components/ExpenseFilters';
import { Wallet, TrendingDown, Calendar, Receipt, Filter } from 'lucide-react';

const Index = () => {
  const {
    expenses,
    filteredExpenses,
    addExpense,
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

  const totalSpent = getTotalSpent();
  const filteredTotal = getTotalSpent(true);
  const thisMonthTotal = getThisMonthTotal();
  const spentByCategory = getSpentByCategory(true);
  const expenseCount = getExpenseCount();
  const filteredCount = getExpenseCount(true);

  return (
    <div className="min-h-screen bg-background">
      {/* Background glow effect */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(174_72%_50%_/_0.08)_0%,_transparent_50%)] pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8 sm:mb-12 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center glow">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Expense Tracker
            </h1>
          </div>
          <p className="text-muted-foreground ml-13">
            Track your spending and stay on budget
          </p>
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
            title={hasActiveFilters ? "Filtered" : "Categories Used"}
            value={hasActiveFilters ? `$${filteredTotal.toFixed(2)}` : Object.keys(getSpentByCategory()).length.toString()}
            subtitle={hasActiveFilters ? `${filteredCount} expenses` : undefined}
            icon={hasActiveFilters ? <Filter className="w-6 h-6" /> : <Wallet className="w-6 h-6" />}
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
            <ExpenseList expenses={filteredExpenses} onDelete={deleteExpense} />
          </div>
          <div>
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
