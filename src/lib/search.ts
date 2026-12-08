import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";

export const pillarSearch = zodValidator(
  z.object({
    view: fallback(z.string(), "quarter").default("quarter"),
    region: fallback(z.string(), "all").default("all"),
    dept: fallback(z.string(), "all").default("all"),
  }),
);
export const viewSearch = (first: string) =>
  zodValidator(z.object({ view: fallback(z.string(), first).default(first) }));
