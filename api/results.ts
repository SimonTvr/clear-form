// Vercel serverless function: POST /api/results (self-guided user test)
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { BadRequestError } from "../server/fill.js";
import { saveResults } from "../server/results.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    await saveResults(req.body);
    res.status(200).json({ ok: true });
  } catch (err) {
    if (err instanceof BadRequestError) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(502).json({ error: "Could not save the results." });
  }
}
