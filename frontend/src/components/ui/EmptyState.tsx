import type {ReactNode} from 'react';
import type {LucideIcon} from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({icon: Icon, title, description, action}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#cfc9bc] bg-[#faf8f4] px-6 py-20 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ded9ce] bg-white text-[#14533c]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-5 font-display-serif text-2xl font-medium tracking-[-0.02em] text-[#0e1a16]">
        {title}
      </h3>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#515b57]">
        {description}
      </p>
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
