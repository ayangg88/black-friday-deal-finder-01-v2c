// DealWall render + filter + sort + search. Reads the category tiles and the
// deal wall from deals.js / categories.js and keeps them in sync: tapping a
// tile, typing in search, or changing a filter re-renders the same wall.
// Deep-linkable for screenshots and sharing: ?cat=Audio&store=Amazon&
// minoff=40&sort=discount&q=airpods&view=ending

import { DEALS, CHECKED_LABEL } from "./deals.js";
import { CATEGORIES, STORES, ENDING_SOON_LABEL } from "./categories.js";
import { money, moneyFull, discountPct, savings, verdictLabel } from "./format.js";

const params = new URLSearchParams(location.search);

const state = {
  cat: params.get("cat") || "All",
  store: params.get("store") || "All",
  minoff: Number(params.get("minoff") || 0),
  sort: params.get("sort") || "discount",
  q: (params.get("q") || "").toLowerCase(),
  view: params.get("view") || "all",
};

const $ = (sel) => document.querySelector(sel);
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function bestPctFor(cat) {
  const list = DEALS.filter((d) => d.category === cat);
  return list.length ? Math.max(...list.map((d) => discountPct(d.sale, d.was))) : 0;
}

function countFor(cat) {
  return DEALS.filter((d) => d.category === cat).length;
}

function renderTiles() {
  const wrap = $("#tiles");
  const total = DEALS.length;
  const allTile = `
    <button class="tile tile-all ${state.cat === "All" ? "active" : ""}" data-cat="All">
      <span class="tile-pct">−${Math.max(...DEALS.map((d) => discountPct(d.sale, d.was)))}%</span>
      <span class="tile-name">All deals</span>
      <span class="tile-meta">${total} verified deals</span>
    </button>`;
  wrap.innerHTML =
    allTile +
    CATEGORIES.map((c) => `
    <button class="tile ${state.cat === c.key ? "active" : ""}" data-cat="${esc(c.key)}">
      <span class="tile-glyph">${c.glyph}</span>
      <span class="tile-pct">−${bestPctFor(c.key)}%</span>
      <span class="tile-name">${esc(c.key)}</span>
      <span class="tile-meta">${countFor(c.key)} deals<span class="tile-tag"> · ${esc(c.tagline)}</span></span>
    </button>`).join("");
  wrap.querySelectorAll(".tile").forEach((t) =>
    t.addEventListener("click", () => {
      state.cat = t.dataset.cat;
      state.view = "all";
      syncUrl();
      renderAll();
      $("#wall").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
}

function renderEndingStrip() {
  const soon = DEALS.filter((d) => d.endingSoon);
  $("#ending-strip").innerHTML = soon
    .map(
      (d) => `
    <button class="soon-chip" data-id="${d.id}">
      <span class="soon-pct">−${discountPct(d.sale, d.was)}%</span>
      <span class="soon-name">${esc(d.name)}</span>
      <span class="soon-price">${money(d.sale)} <s>${money(d.was)}</s> · ${esc(d.store)}</span>
    </button>`
    )
    .join("");
  $("#ending-count").textContent = soon.length + " deals end tonight";
  document.querySelectorAll(".soon-chip").forEach((c) =>
    c.addEventListener("click", () => {
      state.view = "ending";
      state.cat = "All";
      syncUrl();
      renderAll();
      $("#wall").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
}

function filtered() {
  let list = DEALS.slice();
  if (state.view === "ending") list = list.filter((d) => d.endingSoon);
  if (state.cat !== "All") list = list.filter((d) => d.category === state.cat);
  if (state.store !== "All") list = list.filter((d) => d.store === state.store);
  if (state.minoff > 0) list = list.filter((d) => discountPct(d.sale, d.was) >= state.minoff);
  if (state.q) {
    list = list.filter((d) =>
      (d.name + " " + d.store + " " + d.category + " " + d.verdict).toLowerCase().includes(state.q));
  }
  const sorts = {
    discount: (a, b) => discountPct(b.sale, b.was) - discountPct(a.sale, a.was),
    savings: (a, b) => savings(b.sale, b.was) - savings(a.sale, a.was),
    priceAsc: (a, b) => a.sale - b.sale,
    priceDesc: (a, b) => b.sale - a.sale,
  };
  list.sort(sorts[state.sort] || sorts.discount);
  return list;
}

function cardHtml(d) {
  const pct = discountPct(d.sale, d.was);
  const save = savings(d.sale, d.was);
  const verdictCls = d.verdict === "NEW LOW" ? "v-new" : d.verdict === "STRONG" ? "v-strong" : "v-routine";
  const compare = d.compare
    ? `<div class="compare"><span class="compare-title">Same product, compared</span>${d.compare
        .map(
          (c) =>
            `<span class="compare-row ${c.store === d.store ? "compare-best" : ""}">${esc(c.store)} <b>${money(c.price)}</b>${c.store === d.store ? " ← this deal" : ""}</span>`
        )
        .join("")}</div>`
    : "";
  const code = d.code
    ? `<span class="code-chip">Use code <b>${esc(d.code)}</b> at checkout</span>`
    : "";
  return `
  <article class="card" data-id="${d.id}">
    <div class="card-top">
      <span class="badge">−${pct}%</span>
      <span class="store-chip">${esc(d.store)}</span>
      ${d.endingSoon ? `<span class="ends-chip">Ends ${esc(d.ends)}</span>` : ""}
    </div>
    <h3 class="card-name">${esc(d.name)}</h3>
    <div class="card-cat">${esc(d.category)}</div>
    <div class="card-prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">was ${money(d.was)}</span>
      <span class="save">save ${money(save)}</span>
    </div>
    <div class="card-verdict ${verdictCls}">${verdictLabel(d.verdict)}</div>
    <p class="card-evidence">${esc(d.evidence)}</p>
    ${code}
    ${compare}
    <div class="card-meta">Checked ${esc(d.checked)} · Source: ${esc(d.source)}</div>
    <a class="card-link" href="${esc(d.link)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a>
  </article>`;
}

function renderWall() {
  const list = filtered();
  $("#wall").innerHTML = list.map(cardHtml).join("") ||
    `<p class="empty">No deals match those filters — try clearing the search or lowering the discount.</p>`;
  const totalSave = list.reduce((s, d) => s + savings(d.sale, d.was), 0);
  $("#result-line").textContent =
    `${list.length} of ${DEALS.length} deals` +
    (state.cat !== "All" ? ` · ${state.cat}` : "") +
    (state.store !== "All" ? ` · ${state.store}` : "") +
    (state.minoff > 0 ? ` · ${state.minoff}% off or more` : "") +
    (state.view === "ending" ? ` · ending tonight` : "") +
    ` · combined saving ${moneyFull(totalSave)}`;
}

function renderStats() {
  const newLows = DEALS.filter((d) => d.verdict === "NEW LOW").length;
  const best = Math.max(...DEALS.map((d) => discountPct(d.sale, d.was)));
  const totalSave = DEALS.reduce((s, d) => s + savings(d.sale, d.was), 0);
  $("#stat-deals").textContent = DEALS.length;
  $("#stat-low").textContent = newLows;
  $("#stat-best").textContent = "−" + best + "%";
  $("#stat-save").textContent = moneyFull(totalSave);
  $("#checked-line").textContent = "All prices checked " + CHECKED_LABEL + " — sale prices run through Cyber Monday, Nov 30.";
}

function renderControls() {
  const storeSel = $("#store-filter");
  storeSel.innerHTML =
    `<option value="All">All stores</option>` +
    STORES.map((s) => `<option ${state.store === s ? "selected" : ""} value="${esc(s)}">${esc(s)}</option>`).join("");
  const offSel = $("#off-filter");
  offSel.innerHTML = [0, 25, 40, 50, 60]
    .map((v) => `<option ${state.minoff === v ? "selected" : ""} value="${v}">${v === 0 ? "Any discount" : v + "% off or more"}</option>`)
    .join("");
  const sortSel = $("#sort-filter");
  sortSel.innerHTML = [
    ["discount", "Top discount"],
    ["savings", "Top saving ($)"],
    ["priceAsc", "Lowest price"],
    ["priceDesc", "Highest price"],
  ]
    .map(([v, label]) => `<option ${state.sort === v ? "selected" : ""} value="${v}">${label}</option>`)
    .join("");
  $("#search").value = state.q;
}

function syncUrl() {
  const p = new URLSearchParams();
  if (state.cat !== "All") p.set("cat", state.cat);
  if (state.store !== "All") p.set("store", state.store);
  if (state.minoff) p.set("minoff", String(state.minoff));
  if (state.sort !== "discount") p.set("sort", state.sort);
  if (state.q) p.set("q", state.q);
  if (state.view !== "all") p.set("view", state.view);
  const q = p.toString();
  history.replaceState(null, "", q ? "?" + q : location.pathname);
}

function renderAll() {
  renderTiles();
  renderEndingStrip();
  renderWall();
  renderControls();
  renderStats();
  $("#view-all-btn").style.display = state.view === "ending" || state.cat !== "All" ? "" : "none";
}

$("#store-filter").addEventListener("change", (e) => { state.store = e.target.value; syncUrl(); renderAll(); });
$("#off-filter").addEventListener("change", (e) => { state.minoff = Number(e.target.value); syncUrl(); renderAll(); });
$("#sort-filter").addEventListener("change", (e) => { state.sort = e.target.value; syncUrl(); renderAll(); });
$("#search").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); syncUrl(); renderWall(); });
$("#view-all-btn").addEventListener("click", () => {
  state.view = "all"; state.cat = "All"; syncUrl(); renderAll();
});
$("#ending-title").textContent = ENDING_SOON_LABEL;

renderAll();
