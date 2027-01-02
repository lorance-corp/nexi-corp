import Link from "next/link"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* No picture on the front page, by the site owner's ruling of 2027-01-01. The grid and the glow are the ones this hero had before. */}
      <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
      <div
        aria-hidden
        className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(closest-side, oklch(0.5 0.14 200 / 55%), transparent)" }}
      />

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-36 md:pb-28 md:pt-44">
        <div className="max-w-2xl animate-rise">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Deep neuro techbio
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-[3rem]">
            Building the Human Brain-on-a-Chip{" "}
            <span className="block text-primary text-glow">to Deliver Category Defining Deep Tech Applications</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
            NEXI builds living human neural circuits that can be perturbed and read out at the resolution of
            single units, so that the questions deciding whether a program moves forward are answered on human
            biology itself.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button render={<Link href="/applications" />} nativeButton={false} size="lg" className="rounded-full">
              Explore the applications
            </Button>
            <Button
              render={<Link href="/capabilities" />}
              nativeButton={false}
              size="lg"
              variant="outline"
              className="rounded-full border-border bg-transparent"
            >
              See the capabilities
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
