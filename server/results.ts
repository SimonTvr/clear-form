// Saves one self-guided test result (see src/TestFlow.tsx) as a private file in Vercel Blob.
// Simon reads them in the Vercel dashboard (Storage → Blob). Nothing here is public.
import { put } from "@vercel/blob";
import { BadRequestError } from "./fill.js";

const MAX_BYTES = 50_000;

export async function saveResults(body: unknown): Promise<void> {
  const data = body as { test?: unknown; runs?: unknown } | null;
  if (!data || data.test !== "clear-form" || !Array.isArray(data.runs)) {
    throw new BadRequestError("Not a Clear Form test result.");
  }
  const json = JSON.stringify(data, null, 2);
  if (json.length > MAX_BYTES) throw new BadRequestError("Result too large.");

  // e.g. results/2026-12-23T12-30-00-000Z.json (+ a random suffix so two testers never collide)
  const name = `results/${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  await put(name, json, { access: "private", contentType: "application/json", addRandomSuffix: true });
}
