import type { CustomProvider } from "@oomol-lab/open-connector/provider";

import { provider as definition } from "./definition.ts";

/** Register the catalog immediately and load the runtime only on first use. */
const provider: CustomProvider = { definition, load: () => import("./executors.ts") };
export default provider;
