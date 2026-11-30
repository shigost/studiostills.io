export function ServicesTicker() {
  const items = [
    "Automation",
    "Systems & CRM",
    "Strategy",
    "ROI Focused",
    "Growth",
    "Scalable Systems",
  ];
  return (
    <section className="py-6 border-y border-border/50" aria-label="Services">
      <div className="container mx-auto px-6">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          {items.map((item, index) => (
            <span key={item} className="flex items-center gap-6">
              <span>{item}</span>
              {index < items.length - 1 && <span aria-hidden="true">•</span>}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
