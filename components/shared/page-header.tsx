"use client";

import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/utils/language";

interface Breadcrumb {
  label: string;
  labelNe?: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  titleNe?: string;
  description?: string;
  descriptionNe?: string;
  breadcrumbs?: Breadcrumb[];
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  titleNe,
  description,
  descriptionNe,
  breadcrumbs,
  actions,
  className,
}: PageHeaderProps) {
  const { language, t } = useLanguage();

  return (
    <div className={cn("mb-6", className)}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="mb-2 flex items-center gap-1 text-xs text-muted-foreground">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span>/</span>}
              {crumb.href ? (
                <a href={crumb.href} className="hover:text-foreground transition-colors">
                  {crumb.labelNe ? t(crumb.label, crumb.labelNe) : crumb.label}
                </a>
              ) : (
                <span className="text-foreground font-medium">
                  {crumb.labelNe ? t(crumb.label, crumb.labelNe) : crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight md:text-2xl">
            {titleNe ? t(title, titleNe) : title}
            {titleNe && language === "en" && (
              <span className="ml-2 font-normal text-muted-foreground">
                ({titleNe})
              </span>
            )}
            {titleNe && language === "np" && (
              <span className="ml-2 font-normal text-muted-foreground">
                ({title})
              </span>
            )}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {descriptionNe ? t(description, descriptionNe) : description}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
