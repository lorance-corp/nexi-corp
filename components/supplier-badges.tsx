const suppliers = [
  {
    name: "Science Exchange",
    label: "NEXI Biotech is a verified supplier on Science Exchange",
    href: "https://app.scienceexchange.com/s/account/001PK00000vob8RYAQ/nexi-biotech-inc",
    src: "/badges/science-exchange-verified-supplier.png",
    width: 273,
    height: 240,
  },
  {
    name: "Scientist.com",
    label: "NEXI Biotech is a registered supplier on Scientist.com",
    href: "https://app.scientist.com/domain_switcher?redirect=/providers/nexi-biotech-inc",
    src: "/badges/scientist-com-registered-supplier.png",
    width: 364,
    height: 240,
  },
]

export function SupplierBadges({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md"
  className?: string
}) {
  const height = size === "sm" ? "h-14" : "h-20"
  return (
    <ul aria-label="Marketplace supplier registrations" className={`flex flex-wrap items-center gap-3 ${className}`}>
      {suppliers.map((s) => (
        <li key={s.name}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl bg-white p-2 ring-1 ring-black/5 transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <img
              src={s.src}
              alt={s.label}
              width={s.width}
              height={s.height}
              loading="lazy"
              decoding="async"
              className={`${height} w-auto`}
            />
          </a>
        </li>
      ))}
    </ul>
  )
}
