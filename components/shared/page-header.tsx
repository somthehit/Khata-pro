import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  titleNe?: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, titleNe, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        {titleNe && (
          <p className="text-sm text-muted-foreground">{titleNe}</p>
        )}
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
