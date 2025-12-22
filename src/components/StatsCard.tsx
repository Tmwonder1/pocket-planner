import { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  subtitle?: string;
  variant?: 'default' | 'primary' | 'destructive';
  index?: number;
}

const variantStyles = {
  default: 'glass',
  primary: 'bg-primary/10 border border-primary/20',
  destructive: 'bg-destructive/10 border border-destructive/20',
};

export function StatsCard({
  title,
  value,
  icon,
  subtitle,
  variant = 'default',
  index = 0,
}: StatsCardProps) {
  return (
    <div
      className={`rounded-2xl p-6 ${variantStyles[variant]} animate-scale-in shadow-card`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="font-display text-3xl font-bold text-foreground">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center text-primary">
          {icon}
        </div>
      </div>
    </div>
  );
}
