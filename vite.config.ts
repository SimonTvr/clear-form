import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

// In local development, serve POST /api/fill from the Vite dev server,
// using the same server code as the Vercel function.
function localApi(): Plugin {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api/fill", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end();
          return;
        }
        let raw = "";
        for await (const chunk of req) raw += chunk;
        const { fillForm, BadRequestError } = await server.ssrLoadModule("/server/fill.ts");
        res.setHeader("Content-Type", "application/json");
        try {
          res.end(JSON.stringify(await fillForm(JSON.parse(raw))));
        } catch (err) {
          console.error(err);
          res.statusCode = err instanceof BadRequestError ? 400 : 502;
          res.end(JSON.stringify({ error: "The assistant is unavailable right now." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make ANTHROPIC_API_KEY from .env.local visible to the server code (never to the browser).
  Object.assign(process.env, loadEnv(mode, process.cwd(), ["ANTHROPIC_", "CLAUDE_"]));
  return { plugins: [react(), localApi()] };
});
