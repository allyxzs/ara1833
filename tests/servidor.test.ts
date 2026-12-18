import { test } from "node:test";
import assert from "node:assert/strict";
import { servidor, health } from "../src/servidor.ts";

test("health payload", () => {
  assert.deepEqual(health(), { ok: true, agente: "ara1833", porta: 18330 });
});
test("api demo and plan over http", async () => {
  const srv = servidor();
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const addr = srv.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  try {
    const demo = await (await fetch("http://127.0.0.1:" + port + "/api/demo")).json();
    assert.equal(demo.plan.agent, "ara1833");
    const bad = await fetch("http://127.0.0.1:" + port + "/api/plan", { method: "POST", body: "{bad" });
    assert.equal(bad.status, 400);
    const page = await (await fetch("http://127.0.0.1:" + port + "/")).text();
    assert.ok(page.includes("data-lang="));
  } finally {
    srv.close();
  }
});
