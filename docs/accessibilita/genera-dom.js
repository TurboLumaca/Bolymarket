// Genera docs/accessibilita/dom/*.html (DOM renderizzato di ogni rotta) e docs/accessibilita/axe-report.json.
// Le API sono simulate con dati di esempio (nessun database necessario); Vue e Vue Router vengono presi da node_modules.
// Uso (da docs/accessibilita/): npm i vue@3 vue-router@4 axe-core playwright && node genera-dom.js ../../client dom
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const axeSrc = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const clientDir = path.resolve(process.argv[2]), outDir = path.resolve(process.argv[3]);
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
  const f = path.join(clientDir, p);
  if (!f.startsWith(clientDir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); res.end(fs.readFileSync(f));
});
const iso = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 19).replace("T", " ");
const mk = (id, q, cat, status, p, extra = {}) => ({ id, question: q, category: cat, resolutionRule: "Si risolve Sì se l'annuncio ufficiale compare sul sito di ateneo.", closesAt: iso(status === "open" ? 10 + id : -3), status, priceYes: p, priceNo: +(1 - p).toFixed(4), outcome: status === "resolved" ? "yes" : null, resolutionEvidence: status === "resolved" ? "Annuncio pubblicato sul sito." : null, tradeCount: 12 + id, ...extra });
const markets = [
  mk(1, "La mensa di via Zamboni aprirà anche il sabato entro dicembre?", "Servizi", "open", 0.62),
  mk(2, "La biblioteca resterà aperta fino a mezzanotte in sessione?", "Aule e spazi", "open", 0.35),
  mk(3, "Il concerto di fine anno si terrà nel cortile?", "Eventi", "closed", 0.5),
  mk(4, "Il nuovo autobus 11 passerà ogni 10 minuti?", "Trasporti", "resolved", 0.9),
];
const trend = [0.5, 0.52, 0.55, 0.6, 0.58, 0.62];
const history = trend.map((p, i) => ({ priceYes: p, createdAt: iso(-6 + i) }));
const studente = { id: 2, nickname: "lince", email: "lince@studio.unibo.it", role: "studente", credits: 1000.16, suspended: 0 };
const gestore = { id: 1, nickname: "gestore", email: "gestore@unibo.it", role: "gestore", credits: 1000, suspended: 0 };
function api(method, p, user) {
  if (p === "/csrf") return { csrfToken: "t" };
  if (p === "/me") return user;
  if (p === "/categories") return ["Servizi", "Eventi", "Professori", "Spotted", "Aule e spazi", "Trasporti"];
  if (p.startsWith("/markets?")) return markets.map((m) => ({ ...m, trend }));
  const m = p.match(/^\/markets\/(\d+)$/);
  if (m) { const x = markets.find((k) => k.id == m[1]); return x ? { ...x, history, ...(user ? { myPosition: { sharesYes: 5, sharesNo: 0 } } : {}) } : null; }
  if (p === "/portfolio") return { credits: 1000.16, openValue: 3.1, profit: 0.5, positions: [{ marketId: 1, question: markets[0].question, status: "open", outcome: null, sharesYes: 5, sharesNo: 0, costBasis: 2.6, value: 3.1, profit: 0.5 }] };
  if (p.startsWith("/leaderboard")) return p.includes("brier") ? { tab: "brier", minResolved: 5, rows: [{ nickname: "lince", brier: 0.12, resolvedCount: 6 }] } : { tab: "credits", rows: [{ nickname: "lince", netCredits: 0.16 }, { nickname: "aurora", netCredits: 0.1 }] };
  if (p === "/proposals/mine") return [{ id: 9, question: "Una proposta di prova?", status: "proposed", rejectionReason: null, closesAt: iso(20) }];
  if (p.startsWith("/admin/markets")) return [{ ...markets[0], status: "proposed", proposerNickname: "aurora", liquidityB: 100, rejectionReason: null }];
  if (p === "/admin/reports") return [{ id: 1, marketId: 1, reason: "Contenuto non adatto", createdAt: iso(-1), question: markets[0].question, marketStatus: "open", reporter: "aurora" }];
  if (p === "/admin/users") return [{ id: 2, nickname: "lince", email: "lince@studio.unibo.it", credits: 1000.16, suspended: 0 }];
  if (p === "/admin/dashboard") return { activeTradersPerWeek: [{ firstDay: iso(-14).slice(0, 10), traders: 3 }, { firstDay: iso(-7).slice(0, 10), traders: 5 }], tradesPerMarket: markets.map((k) => ({ id: k.id, question: k.question, trades: k.tradeCount })), proposals: { proposed: 4, approved: 2, rejected: 1 }, avgHoursClosingToResolution: 12.5, openReports: 1 };
  return null;
}
const routes = [
  ["/", studente], ["/mercati/1", studente], ["/mercati/3", studente], ["/mercati/4", studente], ["/mercati/1", null, "mercati-1-anonimo"],
  ["/proponi", studente], ["/gestore", gestore], ["/gestore/dashboard", gestore], ["/portafoglio", studente],
  ["/classifica", studente], ["/accedi", null], ["/registrati", null], ["/privacy", null], ["/pagina-che-non-esiste", null],
];
(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port;
  const browser = await chromium.launch(); const report = [];
  fs.mkdirSync(outDir, { recursive: true });
  for (const [hash, user, nome] of routes) {
    for (const [tema, vw] of [["dark", 1200], ["light", 320]]) {
      const ctx = await browser.newContext({ viewport: { width: vw, height: 900 }, colorScheme: tema });
      const page = await ctx.newPage();
      await page.route("**/unpkg.com/vue@3/**", (r) => r.fulfill({ path: require.resolve("vue/dist/vue.global.js"), contentType: "text/javascript" }));
      await page.route("**/unpkg.com/vue-router@4/**", (r) => r.fulfill({ path: require.resolve("vue-router/dist/vue-router.global.js"), contentType: "text/javascript" }));
      await page.route("**/api/**", (r) => { const u = new URL(r.request().url()); const d = api(r.request().method(), u.pathname.slice(4) + u.search, user);
        r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(d === null && u.pathname !== "/api/me" ? { data: null, error: { code: "notFound", message: "Non trovato." } } : { data: d, error: null }) }); });
      const errs = []; page.on("pageerror", (e) => errs.push(e.message));
      await page.goto(base + "/#" + hash); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500);
      await page.addScriptTag({ content: axeSrc });
      const res = await page.evaluate(() => axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }));
      const id = nome || (hash === "/" ? "home" : hash.slice(1).replace(/\//g, "-"));
      report.push({ id, tema, vw, errs, violazioni: res.violations.map((v) => ({ id: v.id, impatto: v.impact, nodi: v.nodes.length, esempio: v.nodes[0].target.join(" "), html: v.nodes[0].html.slice(0, 120) })) });
      if (tema === "dark" && !process.argv.includes("--no-save")) {
        let html = await page.evaluate(() => { const c = document.documentElement.cloneNode(true); c.querySelectorAll("script").forEach((s) => s.remove()); c.querySelectorAll("link[href*=style]").forEach((s) => s.remove()); return "<!DOCTYPE html>\n" + c.outerHTML; });
        fs.writeFileSync(path.join(outDir, id + ".html"), html + "\n");
      }
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(outDir, "..", "axe-report.json"), JSON.stringify(report, null, 1));
  for (const r of report) console.log(r.id, r.tema, r.vw, "errJS:" + r.errs.length, "viol:", r.violazioni.map((v) => `${v.id}(${v.nodi}) ${v.esempio}`).join(" | ") || "0");
})();
