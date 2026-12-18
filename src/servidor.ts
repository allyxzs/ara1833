// servidor.ts — local-only HTTP server on 127.0.0.1 (node:http, zero deps).
import { createServer } from "node:http";
import { AGENT, PORT, DEMO, demoPlan, plan } from "./core.ts";
import { pagina } from "./pagina.ts";

export function health(): object { return { ok: true, agente: AGENT, porta: PORT }; }

export function servidor() {
  return createServer((req, res) => {
    const url = (req.url || "/").split("?")[0];
    const json = (code: number, v: object): void => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(JSON.stringify(v));
    };
    if (req.method === "GET" && url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(pagina());
    } else if (req.method === "GET" && url === "/api/health") json(200, health());
    else if (req.method === "GET" && url === "/api/demo") json(200, { input: DEMO, plan: demoPlan() });
    else if (req.method === "POST" && url === "/api/plan") {
      let body = "";
      req.on("data", (c) => { body += c; });
      req.on("end", () => {
        try { json(200, plan(JSON.parse(body))); }
        catch (e) { json(400, { error: String(e instanceof Error ? e.message : e) }); }
      });
    } else json(404, { error: "not found" });
  });
}

export function serve(): void {
  servidor().listen(PORT, "127.0.0.1", () => {
    console.log("ARA 1833 Accessible Travel Planner — http://127.0.0.1:" + PORT);
  });
}
