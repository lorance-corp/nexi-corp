import { initBotId } from "botid/client/core"

// Server Actions POST to the page rendering the form, including alternate entry points.
initBotId({ protect: [{ path: "/*", method: "POST" }] })
