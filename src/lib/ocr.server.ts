import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

export type OcrRequest = { dataUrl: string; fileName: string; kpiName: string; unit: string; period: string; where: string };
export type OcrField = { value: string; confidence: number };
export type OcrResult =
  | { ok: true; documentType: string; summary: string; value: OcrField; unit: OcrField; period: OcrField }
  | { ok: false; error: string };

const field = {
  type: "object", additionalProperties: false, required: ["value", "confidence"],
  properties: { value: { type: "string" }, confidence: { type: "number" } },
} as const;
const schema = {
  type: "object", additionalProperties: false, required: ["document_type", "summary", "value", "unit", "period"],
  properties: { document_type: { type: "string" }, summary: { type: "string" }, value: field, unit: field, period: field },
} as const;

const clamp = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0);
function toField(v: unknown): OcrField {
  const o = (v ?? {}) as Record<string, unknown>;
  const value = typeof o["value"] === "string" ? o["value"].trim() : "";
  return value === "" || value === "[unclear]" ? { value: "[unclear]", confidence: Math.min(clamp(o["confidence"]), 0.5) } : { value, confidence: clamp(o["confidence"]) };
}

/** Reads one figure from a photographed or scanned document. A person always confirms the result before it is submitted. */
export async function readDocument(r: OcrRequest): Promise<OcrResult> {
  const instructions = [
    "You read figures from bills, invoices, statements and reports for a Sri Lankan bank's ESG data collection.",
    `Find the figure for this data point: "${r.kpiName}", for ${r.where}, reported in ${r.unit}, for the period ${r.period}.`,
    "Return only what is printed on the document. Never estimate, calculate from memory or invent a figure.",
    "value: the number exactly as printed, digits only with a decimal point if needed, no unit and no thousands separators. If the document shows several candidate numbers, pick the one that is the total for the period.",
    "unit: the unit printed next to that number, written the way the expected unit is written when it is the same unit.",
    `period: the period the document covers, written in the same style as "${r.period}" (for example a month as "Dec 2026", a quarter as "Q4 2026", a year as "FY 2026").`,
    'When something cannot be read or is not on the document, return "[unclear]" for it with a confidence below 0.5.',
    "confidence is between 0 and 1: how sure you are that the text was read correctly and is the right field. Use lower values for blurred, handwritten, cropped or ambiguous text.",
    "document_type: a few words, such as \"Electricity bill\". summary: one plain sentence saying what the document is and where the figure was found.",
  ].join("\n");
  const isPdf = r.dataUrl.startsWith("data:application/pdf");
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: [{
        role: "user",
        content: [
          { type: "input_text", text: `Document: ${r.fileName}. Read the requested figure and return JSON.` },
          isPdf ? { type: "input_file", filename: r.fileName, file_data: r.dataUrl } : { type: "input_image", image_url: r.dataUrl, detail: "high" },
        ],
      }],
      text: { format: { type: "json_schema", name: "document_reading", schema, strict: true } },
    });
    let text = "";
    for await (const e of stream) {
      if (e.type === "response.output_text.delta") text += e.delta;
      else if (e.type === "response.output_text.done") text = e.text;
    }
    const o = JSON.parse(text) as Record<string, unknown>;
    return {
      ok: true,
      documentType: typeof o["document_type"] === "string" ? o["document_type"] : "Document",
      summary: typeof o["summary"] === "string" ? o["summary"] : "",
      value: toField(o["value"]), unit: toField(o["unit"]), period: toField(o["period"]),
    };
  } catch (err) {
    if (err instanceof GatewayError) {
      console.error("Document reading failed", err.code, err.httpStatus, err.ids);
      if (err.code === "payment_required") return { ok: false, error: "The AI reader has run out of credit. Please ask your administrator, or type the value in by hand." };
      if (err.code === "rate_limited") return { ok: false, error: "The AI reader is busy right now. Please wait a minute and upload the document again." };
      return { ok: false, error: "The document could not be read. Try a clearer photo or a PDF, or type the value in by hand." };
    }
    console.error("Document reading failed", err);
    return { ok: false, error: "The document could not be read. Try a clearer photo or a PDF, or type the value in by hand." };
  }
}
