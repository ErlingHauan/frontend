import type { Plugin } from "vite";
import type { ServerResponse } from "node:http";

type SearchResult = {
  title: string;
};

const items: SearchResult[] = [
  { title: "Ullgenser" },
  { title: "Regnjakke" },
  { title: "Ullsokker (3-pk)" },
  { title: "Fjellsko" },
  { title: "Termokopp" },
  { title: "Sovepose" },
  { title: "Hodelykt" },
  { title: "Turbukse" },
];

const DELAY_MS = 400;

function sendJson(res: ServerResponse, status: number, body: unknown) {
  setTimeout(() => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body));
  }, DELAY_MS);
}

/** Enkel in-memory mock av /api/search?q=… for Vite dev-serveren. */
export function mockApi(): Plugin {
  return {
    name: "mock-api",
    configureServer(server) {
      server.middlewares.use("/api/search", (req, res) => {
        if (req.method !== "GET") return sendJson(res, 405, { error: "Metode ikke støttet" });

        const query = new URL(req.url ?? "/", "http://localhost").searchParams.get("q") ?? "";
        const results = items.filter(item => item.title.toLowerCase().includes(query.toLowerCase()));
        sendJson(res, 200, results);
      });
    },
  };
}
