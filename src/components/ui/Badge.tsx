import { ReactNode } from 'react';

type Variant = 'green' | 'yellow' | 'red' | 'blue' | 'orange' | 'purple' | 'default';

interface BadgeProps {
  children: ReactNode;
  variant?: Variant;
  size?: 'sm' | 'md';
}

const variantClass: Record<Variant, string> = {
  green: 'badge-green',
  yellow: 'badge-yellow',
  red: 'badge-red',
  blue: 'badge-blue',
  orange: 'badge-orange',
  purple: 'badge-purple',
  default: 'badge bg-bg-elevated text-content-secondary border border-border',
};

export function Badge({ children, variant = 'default', size = 'md' }: BadgeProps) {
  return (
    <span className={`${variantClass[variant]} ${size === 'sm' ? 'text-[10px] px-2 py-0.5' : ''}`}>
      {children}
    </span>
  );
}

export function AvailabilityBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: Variant }> = {
    available: { label: 'Available', variant: 'green' },
    modified: { label: 'Modified', variant: 'yellow' },
    unavailable: { label: 'Unavailable', variant: 'red' },
    rtp: { label: 'RTP', variant: 'blue' },
  };
  const entry = map[status] ?? { label: status, variant: 'default' as Variant };
  return <Badge variant={entry.variant}>{entry.label}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  const map: Record<string, { label: string; variant: Variant }> = {
    coach: { label: 'Coach', variant: 'purple' },
    athlete: { label: 'Athlete', variant: 'green' },
    strength_coach: { label: 'S&C', variant: 'orange' },
    physio: { label: 'Physio', variant: 'blue' },
    trainer: { label: 'Trainer', variant: 'blue' },
  };
  const entry = map[role] ?? { label: role, variant: 'default' as Variant };
  return <Badge variant={entry.variant} size="sm">{entry.label}</Badge>;
}
