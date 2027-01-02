import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * A picture that fills the band behind the headline, the way the pages on the
 * NEXI Biotech site open. The picture is anchored right and the page color
 * covers the left, where the words sit. Decorative, so it is hidden from
 * screen readers.
 */
export function Backdrop({ src, position = "object-center" }: { src: string; position?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-y-0 right-0 w-full md:w-3/4">
        <Image
          src={src}
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 75vw, 100vw"
          className={cn("object-cover opacity-75", position)}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-background from-25% via-background/80 via-55% to-transparent" />
      {/* On a phone the text runs the full width, so the whole picture is dimmed. */}
      <div className="absolute inset-0 bg-background/55 md:hidden" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  )
}
