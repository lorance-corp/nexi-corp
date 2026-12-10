"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Activity, Dna, Brain, Cpu, CircuitBoard, ScanFace, ShieldCheck, Split, Rocket } from "lucide-react"

type Application = {
  id: string
  title: string
  icon: typeof Activity
  tagline: string
  group: "therapeutic" | "deeptech"
  image?: string
  imagePosition?: string
  summary: string
  details?: { label: string; text: string }[]
  programs?: string[]
  points: string[]
}

const applications: Application[] = [
  {
    id: "precision-neurology",
    group: "therapeutic",
    title: "Precision Neurology",
    icon: Brain,
    tagline: "Resolving disease at the level of the circuit",
    image: "/images/precision-neurology.png",
    summary:
      "By observing neural circuits with granular precision we localize dysfunction to specific pathways, and informatics links those functional signatures to the people they came from, which identifies a pharmacogenomics paradigm for targeting a therapy to the patients it suits.",
    points: ["Circuit-level mapping", "Informatics", "Pharmacogenomics"],
  },
  {
    id: "personalized-medicine",
    group: "therapeutic",
    title: "Personalized Medicine",
    icon: Dna,
    tagline: "Therapies matched to the individual mind",
    image: "/images/personalized-medicine.png",
    imagePosition: "50% 16%",
    summary:
      "Patient-derived neural cultures become a personal testbed, screening treatments against an individual's own biology to predict response before a single dose reaches a patient, including in pain and depression.",
    points: ["Patient-derived cultures", "Response prediction", "Pain and depression"],
  },
  {
    id: "longevity",
    group: "therapeutic",
    title: "Longevity",
    icon: Activity,
    tagline: "Extending the healthy lifespan of the brain",
    image: "/images/longevity.png",
    summary:
      "We treat cognitive aging as an engineering problem, mapping how neural tissue degrades and intervening to preserve and restore function, so that a regenerative medicine candidate is tested on human-relevant substrates from the very first experiment.",
    points: ["Neural aging models", "Regenerative medicine", "Cognitive resilience"],
  },
  {
    id: "digital-avatars",
    group: "therapeutic",
    title: "Digital Avatars",
    icon: ScanFace,
    tagline: "Digital twins of the human mind",
    image: "/images/digital-avatar-gen.png",
    summary:
      "Digital twins of the human mind, built from measured circuit function, that help us understand how environment and exposures, drugs, and genes act on the human nervous system.",
    points: ["Environment and exposures", "Drug response", "Gene effects"],
  },
  {
    id: "brain-computer-interfacing",
    group: "therapeutic",
    title: "Brain-Computer Interfacing",
    icon: Cpu,
    tagline: "The sandbox for the granular function of the human brain",
    image: "/images/bci-gen.png",
    summary:
      "We create the sandbox that unveils the granular function of the human brain, the substrate that unlocks the mysteries of cognition and the complexities of personality, where high-bandwidth interfaces translate neural activity into signal and signal back into the brain.",
    points: ["High-bandwidth interfaces", "Neural decoding", "Cognition & personality"],
  },
  {
    id: "space",
    group: "deeptech",
    title: "Space",
    icon: Rocket,
    tagline: "Human circuit function in the deep-space environment",
    image: "/images/space-gen.jpg",
    summary:
      "Human neural tissue has flown repeatedly and is analyzed only after it returns, so a 30-day mission yields a single functional data point. The substrate is built to record the same human circuits every day through an exposure, which shows how function changes while the exposure is happening and whether a countermeasure restores it, as a data stream that can be downlinked on missions where samples cannot come home.",
    details: [
      {
        label: "Space radiation",
        text: "Crews cross the Van Allen belts and then face solar particle events (SPE) and galactic cosmic rays (GCR), and a single Mars mission carries about twice NASA's 600 mSv career limit. Connectivity, synchrony, and plasticity are read before, during, and after irradiation in the same tissue, with countermeasures screened alongside.",
      },
      {
        label: "Crew performance and resilience",
        text: "NASA rates cognitive and behavioral risk on a Mars surface mission red. Modulatory circuits are challenged with stress hormone and circadian disruption and read against reference compounds.",
      },
      {
        label: "Nervous system and musculoskeletal",
        text: "The model extends from cortex through spinal motor neurons and myelinating Schwann cells to contracting skeletal muscle, so nerve conduction velocity and neuromuscular transmission are read along the whole motor pathway as gravity changes.",
      },
      {
        label: "Distance from Earth",
        text: "A functional check shows whether a medication still works years from resupply, from a recording that needs no sample return.",
      },
    ],
    programs: ["NASA Human Research Program", "TRISH", "NASA InSPA", "ISS National Lab"],
    points: ["Countermeasure screening", "In-flight recording", "Downlinked data"],
  },
  {
    id: "biocomputers",
    group: "deeptech",
    title: "Biocomputers",
    icon: CircuitBoard,
    tagline: "Wetware compute at biological efficiency",
    image: "/images/biocomputer-gen.png",
    summary:
      "Living human neural circuits interfaced directly with silicon give compute that learns a task, consolidates the skill, and adapts. The circuits are engineered to a defined and reproducible architecture with whole-network observability, and on published estimates they operate on the order of tens of watts against megawatts for equivalent silicon workloads.",
    details: [
      {
        label: "Post-quantum encryption",
        text: "Every living circuit is physically unique, which makes it a biological physically unclonable function and a source of keys for post-quantum-secure encryption.",
      },
      {
        label: "Energy-resilient grid infrastructure",
        text: "Compute at biological energy scale relieves the power and cooling-water load that hyperscale silicon places on the grid, and a biological substrate carries no semiconductor for EMP or RF energy to couple into.",
      },
      {
        label: "Novel algorithm development",
        text: "Architected circuits that learn a task, consolidate the skill, and adapt serve as the substrate on which new learning algorithms are developed.",
      },
      {
        label: "Edge and orbital compute",
        text: "Low-power processing runs on glucose, amino acids, and salts, with no rare earth elements and a supply chain that can be sourced domestically.",
      },
    ],
    programs: ["DARPA O-Circuit"],
    points: ["Post-quantum security", "Grid resilience", "Algorithm development"],
  },
  {
    id: "defense",
    group: "deeptech",
    title: "Defense",
    icon: ShieldCheck,
    tagline: "Human test systems for countermeasures that protect the warfighter",
    image: "/images/defense-gen.png",
    summary:
      "We sit upstream of the point of injury as the human test system on which medical countermeasures and diagnostics are developed and selected before they are fielded, with no procedures performed on personnel. An exposure is applied to living human circuits, its effect on function is followed over days to weeks, and a countermeasure is tested in the same tissue.",
    details: [
      {
        label: "Anomalous Health Incidents",
        text: "The mechanism behind Anomalous Health Incidents, including the cases known as Havana syndrome, remains unresolved. Human circuits are exposed on a partner-operated RF and electromagnetic system under logged parameters, so an effect can be traced to the region, cell type, and pathway where it arises and a candidate can be tested for reversal.",
      },
      {
        label: "Blast overpressure and mild TBI",
        text: "Glial reactivity, inflammatory signaling, and circuit function are read over days to weeks after single and repeated exposures, which shows whether subconcussive exposure accumulates.",
      },
      {
        label: "Chemical threat agents",
        text: "Seizure-like network activity and its suppression by a candidate countermeasure are read with barrier integrity from the same well.",
      },
      {
        label: "Radiological and nuclear response",
        text: "Dose response in human neural circuits is measured against a reference panel of radioprotective candidates.",
      },
      {
        label: "Hearing loss",
        text: "Hearing loss from noise and blast is addressed with the same approach, in which a candidate that protects the warfighter's auditory pathway is tested on human neural tissue before it is fielded.",
      },
    ],
    programs: ["BARDA", "Defense Health Agency", "Army research programs", "AFWERX", "SOFWERX"],
    points: ["Threat characterization", "Countermeasure screening", "Warfighter protection"],
  },
  {
    id: "dual-use",
    group: "deeptech",
    title: "Dual-Use",
    icon: Split,
    tagline: "One substrate, many mandates",
    image: "/images/dual-use-gen.png",
    summary:
      "In most cases the measurement that answers a civil question answers the defense question as well, so one exposure study serves both mandates from the same tissue and the same data.",
    details: [
      {
        label: "Radiation",
        text: "Central nervous system effects on Moon and Mars missions share a mechanism with responder protection in radiological incidents and with cognitive decline after cranial radiotherapy.",
      },
      {
        label: "Altered gravity and hypoxia",
        text: "Microgravity effects on the crew nervous system and musculoskeletal function pair with high-G flight and hypoxia in aircrew.",
      },
      {
        label: "Stress and sleep loss",
        text: "Behavioral risk on long missions pairs with operator fatigue, stress resilience, and post-traumatic stress.",
      },
      {
        label: "Medications",
        text: "Drug effectiveness years from resupply pairs with the effect of field medications on an injured brain.",
      },
    ],
    programs: ["DARPA"],
    points: ["Commercial translation", "Sovereign capability", "Controlled deployment"],
  },
]

const groups = [
  { id: "therapeutic", label: "Therapeutic Development" },
  { id: "deeptech", label: "Deep Tech / Dual-Use Applications" },
] as const

export function Applications() {
  const [active, setActive] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1
    const next = (active + dir + applications.length) % applications.length
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  const current = applications[active]
  const accent = current.group === "deeptech" ? "text-deep" : "text-primary"

  return (
    <section id="applications" className="relative pb-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Tab rail */}
          <div
            role="tablist"
            aria-label="Deeptech application domains"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="flex min-w-0 flex-col gap-4 lg:gap-0"
          >
            {groups.map((group) => {
              const deep = group.id === "deeptech"
              return (
                <div key={group.id} className={`min-w-0 ${deep ? "lg:mt-5 lg:border-t lg:border-border lg:pt-5" : ""}`}>
                  <p
                    role="presentation"
                    className={`mb-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] ${deep ? "text-deep" : "text-primary"}`}
                  >
                    {group.label}
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                    {applications.map((app, i) => {
                      if (app.group !== group.id) return null
                      const selected = i === active
                      return (
                        <button
                          key={app.id}
                          ref={(el) => {
                            tabRefs.current[i] = el
                          }}
                          role="tab"
                          id={`tab-${app.id}`}
                          aria-selected={selected}
                          aria-controls={`panel-${app.id}`}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => setActive(i)}
                          className={`group flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                            selected
                              ? deep
                                ? "border-deep/50 bg-card text-foreground ring-glow-deep"
                                : "border-primary/50 bg-card text-foreground ring-glow"
                              : deep
                                ? "border-border bg-card/40 text-muted-foreground hover:border-deep/30 hover:text-foreground"
                                : "border-border bg-card/40 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                          }`}
                        >
                          <app.icon
                            className={`h-5 w-5 shrink-0 ${
                              selected
                                ? deep
                                  ? "text-deep"
                                  : "text-primary"
                                : deep
                                  ? "text-muted-foreground group-hover:text-deep"
                                  : "text-muted-foreground group-hover:text-primary"
                            }`}
                            strokeWidth={1.5}
                            aria-hidden
                          />
                          <span className="whitespace-nowrap font-display text-sm font-semibold lg:whitespace-normal">
                            {app.title}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Active panel */}
          <div
            role="tabpanel"
            id={`panel-${current.id}`}
            aria-labelledby={`tab-${current.id}`}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            {current.image ? (
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  key={current.image}
                  src={current.image}
                  alt={`${current.title} on the NEXI substrate`}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="animate-rise object-cover"
                  style={current.imagePosition ? { objectPosition: current.imagePosition } : undefined}
                />
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to top, oklch(0.2 0.025 248), oklch(0.2 0.025 248 / 5%) 55%)",
                  }}
                />
                <p className={`absolute bottom-4 left-6 right-6 font-mono text-xs uppercase tracking-[0.2em] ${accent}`}>
                  {current.tagline}
                </p>
              </div>
            ) : (
              <p className={`border-b border-border px-6 py-5 font-mono text-xs uppercase tracking-[0.2em] ${accent} md:px-8`}>
                {current.tagline}
              </p>
            )}

            <div className="p-6 md:p-8">
              <h3 className="font-display text-2xl font-semibold text-foreground md:text-3xl">{current.title}</h3>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty">
                {current.summary}
              </p>
              {current.details ? (
                <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {current.details.map((d) => (
                    <div key={d.label} className={`border-l pl-4 ${current.group === "deeptech" ? "border-deep/40" : "border-primary/40"}`}>
                      <dt className="font-display text-sm font-semibold text-foreground">{d.label}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">{d.text}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {current.programs ? (
                <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
                  <span className={`font-mono uppercase tracking-[0.2em] ${accent}`}>Relevant programs</span>
                  <span className="ml-3">{current.programs.join(" · ")}</span>
                </p>
              ) : null}
              <ul className="mt-6 flex flex-wrap gap-2">
                {current.points.map((p) => (
                  <li
                    key={p}
                    className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-secondary-foreground"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
