import { capabilities } from "@/lib/capabilities"

export function Capabilities() {
  return (
    <section id="capabilities" className="pb-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          {capabilities.map((c) => (
            <div key={c.title} className="bg-card p-6 md:p-8">
              <c.icon className="h-6 w-6 text-primary" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
