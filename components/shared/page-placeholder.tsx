interface PagePlaceholderProps {
  title: string;
  description?: string;
}

export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-12">
        <p className="text-sm text-muted-foreground">
          Module under construction
        </p>
      </div>
    </div>
  );
}
