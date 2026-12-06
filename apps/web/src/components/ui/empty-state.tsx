export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[2px] border border-line bg-surface px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[2px] border border-line bg-elevated text-bronze">
          {icon}
        </div>
      )}
      <h3 className="mb-2 font-display text-2xl font-semibold text-fg">{title}</h3>
      {description && (
        <p className="mb-6 max-w-md text-body-sm text-fg-secondary">{description}</p>
      )}
      {action}
    </div>
  );
}
