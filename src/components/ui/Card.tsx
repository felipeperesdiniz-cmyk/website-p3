import { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  elevated?: boolean;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', style, elevated = false, hover = false, onClick }: CardProps) {
  const base = elevated ? 'card-elevated' : 'card';
  const hoverClass = hover ? 'cursor-pointer hover:border-border/80 hover:bg-bg-elevated transition-all duration-200' : '';
  const clickable = onClick ? 'cursor-pointer' : '';
  return (
    <div className={`${base} ${hoverClass} ${clickable} ${className}`} style={style} onClick={onClick}>
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changePositive?: boolean;
  icon?: ReactNode;
  accent?: 'green' | 'yellow' | 'red' | 'blue' | 'orange' | 'purple';
  className?: string;
}

const accentColor = {
  green: 'text-status-green',
  yellow: 'text-status-yellow',
  red: 'text-status-red',
  blue: 'text-status-blue',
  orange: 'text-status-orange',
  purple: 'text-accent',
};

export function StatCard({ label, value, change, changePositive, icon, accent = 'green', className = '' }: StatCardProps) {
  return (
    <div className={`stat-card ${className}`}>
      <div className="flex items-start justify-between">
        <span className="section-subtitle text-xs uppercase tracking-wider">{label}</span>
        {icon && <span className={accentColor[accent]}>{icon}</span>}
      </div>
      <div className={`text-3xl font-bold mt-1 ${accentColor[accent]}`}>{value}</div>
      {change && (
        <div className={`text-xs mt-1 ${changePositive ? 'text-status-green' : 'text-status-red'}`}>
          {changePositive ? '↑' : '↓'} {change}
        </div>
      )}
    </div>
  );
}
