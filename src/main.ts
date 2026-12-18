// main.ts — CLI: demo | plan <file.json> [--json] | grafico | serve
import { readFileSync } from "node:fs";
import { demoPlan, plan, planText, grafico } from "./core.ts";
import { serve } from "./servidor.ts";

const raw = process.argv.slice(2);
const args: string[] = [];
for (let i = 0; i < raw.length; i++) {
  if (raw[i] === "--lang") {
    if (!["en", "pt", "es"].includes(raw[i + 1] || "")) {
      console.error("--lang must be en, pt or es"); process.exit(2);
    }
    i++; continue;
  }
  args.push(raw[i]);
}
const cmd = args[0];
if (cmd === "--version" || cmd === "version") console.log("ara1833 1.0.0");
else if (cmd === "demo") process.stdout.write(planText(demoPlan()));
else if (cmd === "plan") {
  if (!args[1]) { console.error("usage: ara1833 plan <file.json> [--json]"); process.exit(2); }
  try {
    const p = plan(JSON.parse(readFileSync(args[1], "utf-8")));
    if (args.includes("--json")) console.log(JSON.stringify(p));
    else process.stdout.write(planText(p));
  } catch (e) { console.error("error:", e instanceof Error ? e.message : e); process.exit(2); }
}
else if (cmd === "grafico") process.stdout.write(grafico(demoPlan()));
else if (cmd === "serve") serve();
else {
  console.error("usage: ara1833 demo | plan <file.json> [--json] | grafico | serve | --version [--lang en|pt|es]");
  process.exit(2);
}
