import type { Plugin } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";

type Order = {
  id: string;
  product: string;
  date: string;
  amount: number;
  status: "sendt" | "levert";
};

type Customer = {
  name: string;
  phone: string;
};

const customers: Record<string, Customer> = {
  "1": { name: "Kari Nordmann", phone: "+47 912 34 567" },
  "2": { name: "Ola Hansen", phone: "+47 987 65 432" },
};

const orders: Record<string, Order[]> = {
  "1": [
    { id: "1001", product: "Ullgenser", date: "2026-11-28", amount: 899, status: "sendt" },
    { id: "1002", product: "Regnjakke", date: "2026-10-14", amount: 1499, status: "levert" },
    { id: "1003", product: "Ullsokker (3-pk)", date: "2026-11-02", amount: 299, status: "levert" },
    { id: "1004", product: "Fjellsko", date: "2026-09-21", amount: 2199, status: "levert" },
    { id: "1005", product: "Termokopp", date: "2026-11-30", amount: 249, status: "sendt" },
    { id: "1006", product: "Sovepose", date: "2026-08-05", amount: 3499, status: "levert" },
  ],
  "2": [
    { id: "2001", product: "Hodelykt", date: "2026-11-20", amount: 449, status: "sendt" },
    { id: "2002", product: "Turbukse", date: "2026-07-11", amount: 1199, status: "levert" },
  ],
};

const DELAY_MS = 400;

function sendJson(res: ServerResponse, status: number, body: unknown) {
  setTimeout(() => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body));
  }, DELAY_MS);
}

async function readJson(req: IncomingMessage): Promise<any> {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

/** Enkel in-memory mock av /api/customers/* for Vite dev-serveren. */
export function mockApi(): Plugin {
  return {
    name: "mock-api",
    configureServer(server) {
      server.middlewares.use("/api/customers", async (req, res, next) => {
        const match = req.url?.match(/^\/([^/?]+)(\/orders)?\/?(\?.*)?$/);
        if (!match) return next();

        const [, id, ordersPath] = match;
        const customer = customers[id];
        if (!customer) return sendJson(res, 404, { error: "Fant ikke kunden" });

        if (ordersPath && req.method === "GET") {
          return sendJson(res, 200, orders[id] ?? []);
        }
        if (!ordersPath && req.method === "GET") {
          return sendJson(res, 200, customer);
        }
        if (!ordersPath && req.method === "PUT") {
          const body = await readJson(req);
          customers[id] = { ...customer, ...body };
          return sendJson(res, 200, customers[id]);
        }
        sendJson(res, 405, { error: "Metode ikke støttet" });
      });
    },
  };
}
