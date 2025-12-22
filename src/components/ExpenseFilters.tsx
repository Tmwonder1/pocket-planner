import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Category, CATEGORIES } from '@/types/expense';
import { CalendarIcon, Filter, X } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { cn } from '@/lib/utils';

interface ExpenseFiltersProps {
  dateRange: { from: Date | null; to: Date | null };
  selectedCategories: Category[];
  onDateRangeChange: (range: { from: Date | null; to: Date | null }) => void;
  onCategoriesChange: (categories: Category[]) => void;
  onClear: () => void;
}

export function ExpenseFilters({
  dateRange,
  selectedCategories,
  onDateRangeChange,
  onCategoriesChange,
  onClear,
}: ExpenseFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const hasFilters = dateRange.from || dateRange.to || selectedCategories.length > 0;

  const presets = [
    {
      label: 'Today',
      getValue: () => {
        const today = new Date();
        return { from: today, to: today };
      },
    },
    {
      label: 'This Week',
      getValue: () => ({
        from: startOfWeek(new Date(), { weekStartsOn: 1 }),
        to: endOfWeek(new Date(), { weekStartsOn: 1 }),
      }),
    },
    {
      label: 'This Month',
      getValue: () => ({
        from: startOfMonth(new Date()),
        to: endOfMonth(new Date()),
      }),
    },
    {
      label: 'Last 30 Days',
      getValue: () => ({
        from: subDays(new Date(), 30),
        to: new Date(),
      }),
    },
  ];

  const toggleCategory = (category: Category) => {
    if (selectedCategories.includes(category)) {
      onCategoriesChange(selectedCategories.filter((c) => c !== category));
    } else {
      onCategoriesChange([...selectedCategories, category]);
    }
  };

  return (
    <div className="glass rounded-xl p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-primary" />
          <h3 className="font-medium text-foreground">Filters</h3>
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-muted-foreground hover:text-foreground h-7 px-2"
          >
            <X className="w-3 h-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Date Range */}
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">Date Range</p>
        
        {/* Quick Presets */}
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              variant="outline"
              size="sm"
              onClick={() => onDateRangeChange(preset.getValue())}
              className="h-7 text-xs bg-secondary/50 border-border/50 hover:bg-primary/20 hover:border-primary/50"
            >
              {preset.label}
            </Button>
          ))}
        </div>

        {/* Custom Date Pickers */}
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  'flex-1 justify-start text-left font-normal h-9 bg-secondary/50 border-border/50',
                  !dateRange.from && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.from ? format(dateRange.from, 'MMM d') : 'From'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
              <Calendar
                mode="single"
                selected={dateRange.from || undefined}
                onSelect={(date) => onDateRangeChange({ ...dateRange, from: date || null })}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  'flex-1 justify-start text-left font-normal h-9 bg-secondary/50 border-border/50',
                  !dateRange.to && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.to ? format(dateRange.to, 'MMM d') : 'To'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
              <Calendar
                mode="single"
                selected={dateRange.to || undefined}
                onSelect={(date) => onDateRangeChange({ ...dateRange, to: date || null })}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Categories */}
      <div className="mt-4 space-y-3">
        <p className="text-sm text-muted-foreground">Categories</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategories.includes(cat.value);
            return (
              <Button
                key={cat.value}
                variant="outline"
                size="sm"
                onClick={() => toggleCategory(cat.value)}
                className={cn(
                  'h-7 text-xs transition-all',
                  isSelected
                    ? 'bg-primary/20 border-primary/50 text-primary'
                    : 'bg-secondary/50 border-border/50 hover:bg-accent'
                )}
              >
                <span className="mr-1">{cat.icon}</span>
                {cat.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Active Filters Summary */}
      {hasFilters && (
        <div className="mt-4 pt-3 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            {dateRange.from && dateRange.to && (
              <span>
                {format(dateRange.from, 'MMM d, yyyy')} - {format(dateRange.to, 'MMM d, yyyy')}
              </span>
            )}
            {dateRange.from && !dateRange.to && (
              <span>From {format(dateRange.from, 'MMM d, yyyy')}</span>
            )}
            {!dateRange.from && dateRange.to && (
              <span>Until {format(dateRange.to, 'MMM d, yyyy')}</span>
            )}
            {(dateRange.from || dateRange.to) && selectedCategories.length > 0 && ' • '}
            {selectedCategories.length > 0 && (
              <span>{selectedCategories.length} categories</span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
