import type { Metadata } from "next"
import { PageHero } from "@/components/page-hero"
import { Applications } from "@/components/applications"

export const metadata: Metadata = {
  title: "Applications · NEXI Corp",
  description:
    "Nine deeptech domains built on one living neural substrate: precision neurology, personalized medicine, longevity, digital avatars, brain-computer interfacing, space, biocomputers, defense, and dual-use.",
  alternates: { canonical: '/applications' }
}

export default function ApplicationsPage() {
  return (
    <>
      <PageHero eyebrow="Deeptech applications" title="One substrate. Nine frontier domains.">
        <p>
          NEXI Corp advances a single core technology across the applications where measuring a living human
          circuit changes what is computationally and clinically possible, so one substrate carries a therapeutic
          program, a compute architecture, and a national-security question without being rebuilt for each.
        </p>
      </PageHero>
      <Applications />
      <section aria-labelledby="status-heading" className="relative pb-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">Current status</p>
            <h2 id="status-heading" className="mt-3 font-display text-2xl font-semibold text-foreground">
              Where the platform stands today
            </h2>
            <dl className="mt-6 grid gap-6 md:grid-cols-3">
              <div>
                <dt className="font-display text-sm font-semibold text-foreground">In hand</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  A high-density recorder and the analysis pipeline that reads each recording at the level of the
                  single neuron, the population, the network, and the circuit.
                </dd>
              </div>
              <div>
                <dt className="font-display text-sm font-semibold text-foreground">In build</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Compartmented circuit formats including the cortico-striato-thalamic loop, penetrating 3D arrays,
                  and sealed cartridges with integrated fluidics.
                </dd>
              </div>
              <div>
                <dt className="font-display text-sm font-semibold text-foreground">Next</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Ground baseline recordings with pass and fail criteria set in advance, followed by exposure
                  studies at partner facilities.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  )
}
