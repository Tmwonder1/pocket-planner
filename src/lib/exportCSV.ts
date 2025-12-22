import { Expense, CATEGORIES } from '@/types/expense';
import { format } from 'date-fns';

export function exportToCSV(expenses: Expense[], filename: string = 'expenses') {
  if (expenses.length === 0) {
    return;
  }

  const headers = ['Date', 'Category', 'Description', 'Amount'];
  
  const rows = expenses.map((expense) => {
    const category = CATEGORIES.find((c) => c.value === expense.category);
    return [
      format(new Date(expense.date), 'yyyy-MM-dd'),
      category?.label || expense.category,
      `"${expense.description.replace(/"/g, '""')}"`, // Escape quotes
      expense.amount.toFixed(2),
    ];
  });

  // Add total row
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  rows.push(['', '', 'Total', total.toFixed(2)]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
