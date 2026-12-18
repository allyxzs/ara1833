// core.ts — step-free route planning: barriers, surface quality and
// assistance booking deadlines, leg by leg. Zero dependencies.
export const AGENT = "ara1833";
export const NUM = 1833;
export const NAME = "Accessible Travel Planner";
export const PORT = 18330;
export const ACCENT = "#22d3ee";
export const DATE = "2026-12-18";

export interface Item {
  name: string; travelMin: number; stayMin: number; distanceM: number;
  stepFree: boolean; elevator: boolean; surface: number; assistanceLeadH: number;
}
export interface Input { start: string; needsAssistance: boolean; minSurface: number; items: Item[]; }
export interface Stop { name: string; arrive: string; depart: string; score: number; note: string; }
export interface Plan {
  agent: string; start: string; finish: string; totalMin: number; score: number;
  summary: { k: string; value: string }[]; items: Stop[];
  alerts: { code: string; item: string }[]; recommendations: string[];
}

export const DEMO: Input = {
  "start": "09:00",
  "needsAssistance": true,
  "minSurface": 50,
  "items": [
    {
      "name": "Hotel → Central Station (taxi)",
      "travelMin": 18,
      "stayMin": 20,
      "distanceM": 2400,
      "stepFree": true,
      "elevator": false,
      "surface": 90,
      "assistanceLeadH": 24
    },
    {
      "name": "Central Station platform (lift)",
      "travelMin": 6,
      "stayMin": 15,
      "distanceM": 180,
      "stepFree": true,
      "elevator": true,
      "surface": 95,
      "assistanceLeadH": 24
    },
    {
      "name": "Train to Riverside",
      "travelMin": 42,
      "stayMin": 10,
      "distanceM": 28000,
      "stepFree": true,
      "elevator": false,
      "surface": 88,
      "assistanceLeadH": 48
    },
    {
      "name": "Riverside old town (cobbles)",
      "travelMin": 16,
      "stayMin": 30,
      "distanceM": 650,
      "stepFree": true,
      "elevator": false,
      "surface": 38,
      "assistanceLeadH": 0
    },
    {
      "name": "Museum entrance stairs",
      "travelMin": 8,
      "stayMin": 45,
      "distanceM": 120,
      "stepFree": false,
      "elevator": false,
      "surface": 70,
      "assistanceLeadH": 0
    },
    {
      "name": "Accessible bus to hotel",
      "travelMin": 22,
      "stayMin": 5,
      "distanceM": 3100,
      "stepFree": true,
      "elevator": false,
      "surface": 85,
      "assistanceLeadH": 12
    }
  ]
};

export function clock(s: string): number {
  const p = s.split(":").map(Number);
  return (p[0] || 0) * 60 + (p[1] || 0);
}
export function fmtClock(mins: number): string {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
const clamp = (x: number): number => Math.max(0, Math.min(100, x));
const round1 = (x: number): number => Math.round(x * 10) / 10;

export function plan(input: Input): Plan {
  if (!input.items || input.items.length === 0) throw new Error("items must not be empty");
  const start = clock(input.start);
  let t = start, totalDist = 0, stepFreeDist = 0, barriers = 0, rough = 0, longLegs = 0;
  let maxLead = 0, maxLeadLeg = "", hasElevator = false;
  const stops: Stop[] = [], alerts: { code: string; item: string }[] = [];
  for (const it of input.items) {
    const arrive = t + it.travelMin;
    const accessible = it.stepFree || it.elevator;
    totalDist += it.distanceM;
    if (accessible) stepFreeDist += it.distanceM;
    if (!accessible) { barriers++; alerts.push({ code: "barrier", item: it.name }); }
    if (it.surface < input.minSurface) { rough++; alerts.push({ code: "rough_surface", item: it.name }); }
    if (it.travelMin > 40) { longLegs++; alerts.push({ code: "long_leg", item: it.name }); }
    if (it.elevator) hasElevator = true;
    if (it.assistanceLeadH > maxLead) { maxLead = it.assistanceLeadH; maxLeadLeg = it.name; }
    const depart = arrive + it.stayMin;
    const score = accessible ? clamp(60 + it.surface * 0.4 - (it.surface < input.minSurface ? 15 : 0)) : 15;
    const km = it.distanceM >= 1000 ? (it.distanceM / 1000).toFixed(1) + " km" : it.distanceM + " m";
    stops.push({ name: it.name, arrive: fmtClock(arrive), depart: fmtClock(depart), score: round1(score),
      note: km + " · " + (accessible ? "step-free" : "BARRIER") + " · surface " + it.surface });
    t = depart;
  }
  if (input.needsAssistance && maxLead > 0) alerts.push({ code: "assistance_deadline", item: maxLeadLeg });
  const share = totalDist > 0 ? stepFreeDist / totalDist : 1;
  const score = clamp(share * 100 - 12 * barriers - 6 * rough - 4 * longLegs);
  const recs: string[] = [];
  if (input.needsAssistance && maxLead > 0) recs.push("book_assistance");
  if (barriers > 0) recs.push("find_step_free");
  if (hasElevator) recs.push("confirm_lift");
  recs.push("allow_buffer");
  return {
    agent: AGENT, start: fmtClock(start), finish: fmtClock(t), totalMin: Math.round(t - start),
    score: round1(score),
    summary: [
      { k: "sum1", value: (share * 100).toFixed(1) + "%" },
      { k: "sum2", value: input.needsAssistance && maxLead > 0 ? maxLead + " h" : "—" },
    ],
    items: stops, alerts, recommendations: recs,
  };
}

export function demoPlan(): Plan { return plan(DEMO); }

export function planText(p: Plan): string {
  let o = "ARA " + NUM + " " + NAME + " — demo (fictional data) (" + DATE + ")\n";
  o += "Score: " + p.score + "/100 · Finish " + p.finish + " · Total " + p.totalMin + " min\n";
  o += "Summary: " + p.summary[0].value + " · " + p.summary[1].value + "\nStops:\n";
  for (const s of p.items) o += "  " + s.arrive + "→" + s.depart + " " + s.name + " (score " + s.score + ") " + s.note + "\n";
  if (p.alerts.length === 0) o += "Alerts: none\n";
  for (const al of p.alerts) o += "Alert: " + al.code + " — " + al.item + "\n";
  o += "Recommendations: " + p.recommendations.join(", ") + "\n";
  return o;
}

export function grafico(p: Plan): string {
  const row = 44, h = 90 + row * p.items.length + 30;
  const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 ' + h + '" font-family="sans-serif">\n';
  o += '<rect width="760" height="' + h + '" fill="#0b0f17"/>\n';
  o += '<text x="28" y="42" fill="#f1f5f9" font-size="22" font-weight="bold">ARA ' + NUM + ' — per-stop score</text>\n';
  p.items.forEach((s, i) => {
    const y = 70 + row * i, bw = Math.round(clamp(s.score) * 3.6);
    o += '<text x="28" y="' + (y + 15) + '" fill="#cbd5e1" font-size="14">' + esc(s.name.slice(0, 28)) + '</text>\n';
    o += '<rect x="300" y="' + y + '" width="360" height="18" rx="9" fill="#ffffff22"/>\n';
    o += '<rect x="300" y="' + y + '" width="' + bw + '" height="18" rx="9" fill="' + ACCENT + '"/>\n';
    o += '<text x="672" y="' + (y + 15) + '" fill="#f1f5f9" font-size="15" font-weight="bold">' + Math.round(s.score) + '</text>\n';
  });
  return o + "</svg>\n";
}
