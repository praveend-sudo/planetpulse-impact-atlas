import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { OCR_MAX_BYTES } from "./rules";
import { readDocument } from "./ocr.server";

const input = z.object({
  // A base64 data URL of a photo or PDF; four characters carry three bytes.
  dataUrl: z.string().max(Math.ceil((OCR_MAX_BYTES * 4) / 3) + 200).regex(/^data:(image\/(png|jpeg|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/),
  fileName: z.string().min(1).max(200),
  kpiName: z.string().min(1).max(200),
  unit: z.string().max(40),
  period: z.string().min(1).max(40),
  where: z.string().min(1).max(120),
});

// Public until sign-in is added in step 3, like the rest of the demo. It reads one document per call and returns only what it read.
export const readDocumentFn = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => readDocument(data));
