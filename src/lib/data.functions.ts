import { createServerFn } from "@tanstack/react-start";

import { loadSnapshot } from "./data.server";

// Public until sign-in is added in step 3: it returns only what the open demo access rules already allow.
export const getSnapshot = createServerFn({ method: "GET" }).handler(async () => loadSnapshot());
