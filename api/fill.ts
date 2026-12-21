// Vercel serverless function: POST /api/fill
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { BadRequestError, fillForm } from "../server/fill.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    res.status(200).json(await fillForm(req.body));
  } catch (err) {
    if (err instanceof BadRequestError) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(502).json({ error: "The assistant is unavailable right now." });
  }
}
