import { test } from "node:test";
import assert from "node:assert/strict";
import { demoPlan, plan, planText, grafico, DEMO } from "../src/core.ts";

test("demo is deterministic with 6 legs", () => {
  assert.equal(planText(demoPlan()), planText(demoPlan()));
  assert.equal(demoPlan().items.length, 6);
});
test("demo flags the museum barrier and cobbles", () => {
  const codes = demoPlan().alerts.map((a) => a.code);
  assert.ok(codes.includes("barrier"));
  assert.ok(codes.includes("rough_surface"));
  assert.ok(codes.includes("assistance_deadline"));
});
test("step-free share and deadline summary", () => {
  const p = demoPlan();
  assert.equal(p.summary[1].value, "48 h");
  assert.ok(Number(p.summary[0].value.replace("%", "")) > 95);
});
test("no assistance needed drops the deadline", () => {
  const p = plan({ ...DEMO, needsAssistance: false });
  assert.ok(!p.alerts.some((a) => a.code === "assistance_deadline"));
  assert.equal(p.summary[1].value, "—");
});
test("empty items rejected", () => {
  assert.throws(() => plan({ start: "09:00", needsAssistance: false, minSurface: 50, items: [] }));
});
test("grafico is deterministic svg", () => {
  const g = grafico(demoPlan());
  assert.equal(g, grafico(demoPlan()));
  assert.ok(g.startsWith("<svg") && g.includes("#22d3ee"));
});
