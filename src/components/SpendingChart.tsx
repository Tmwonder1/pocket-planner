import { useMemo } from 'react';
import { Expense } from '@/types/expense';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

interface SpendingChartProps {
  expenses: Expense[];
}

export function SpendingChart({ expenses }: SpendingChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      const monthTotal = expenses
        .filter((e) => {
          const expenseDate = new Date(e.date);
          return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
        })
        .reduce((sum, e) => sum + e.amount, 0);

      months.push({
        month: format(monthDate, 'MMM'),
        fullMonth: format(monthDate, 'MMMM yyyy'),
        amount: monthTotal,
      });
    }

    return months;
  }, [expenses]);

  const maxAmount = Math.max(...chartData.map((d) => d.amount), 100);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass rounded-lg p-3 shadow-elevated border border-border/50">
          <p className="text-sm font-medium text-foreground">{payload[0].payload.fullMonth}</p>
          <p className="text-lg font-display font-bold text-primary">
            ${payload[0].value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass rounded-2xl p-6 shadow-card animate-fade-in">
      <h3 className="font-display text-lg font-semibold mb-6 text-foreground">
        Spending Trends
      </h3>
      <p className="text-sm text-muted-foreground mb-4">Last 6 months</p>

      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(174, 72%, 50%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(174, 72%, 50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(222, 30%, 18%)"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 12 }}
              tickFormatter={(value) => `$${value}`}
              domain={[0, maxAmount * 1.1]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="hsl(174, 72%, 50%)"
              strokeWidth={2}
              fill="url(#colorAmount)"
              dot={{
                fill: 'hsl(174, 72%, 50%)',
                stroke: 'hsl(222, 47%, 9%)',
                strokeWidth: 2,
                r: 4,
              }}
              activeDot={{
                fill: 'hsl(174, 72%, 50%)',
                stroke: 'hsl(222, 47%, 9%)',
                strokeWidth: 2,
                r: 6,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {chartData.every((d) => d.amount === 0) && (
        <p className="text-center text-muted-foreground text-sm mt-4">
          Add expenses to see your spending trends
        </p>
      )}
    </div>
  );
}
