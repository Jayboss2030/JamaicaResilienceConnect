import { cn } from "@/lib/utils";

export default function PageHeader({ eyebrow, title, description, actions, className, children }) {
  return (
    <div className={cn("border-b border-border bg-card", className)}>
      <div className="container-page py-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
            )}
            <h1 className="mt-1.5 text-2xl font-bold sm:text-3xl">{title}</h1>
            {description && <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}