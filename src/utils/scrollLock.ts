let activeLocks = 0;

/**
 * Ref-counted body scroll lock so stacked modals/drawers never leave
 * `document.body.style.overflow` stuck at `'hidden'`.
 */
export function lockBodyScroll(): void {
  activeLocks += 1;
  document.body.style.overflow = 'hidden';
}

export function unlockBodyScroll(): void {
  activeLocks = Math.max(0, activeLocks - 1);
  if (activeLocks === 0) {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
}

export function resetBodyScroll(): void {
  activeLocks = 0;
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}
