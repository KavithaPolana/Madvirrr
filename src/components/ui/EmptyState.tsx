import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <div className="border border-[var(--border)] bg-[var(--surface)] rounded-[2px] p-8 text-center space-y-4">
      <h3 className="font-display text-2xl uppercase tracking-[0.02em] text-[var(--text)]">
        {title}
      </h3>
      <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">{description}</p>
      {actionLabel && actionTo && (
        <div>
          <Link to={actionTo}>
            <Button size="sm">{actionLabel}</Button>
          </Link>
        </div>
      )}
      {actionLabel && onAction && !actionTo && (
        <div>
          <Button size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
      {children}
    </div>
  );
}
