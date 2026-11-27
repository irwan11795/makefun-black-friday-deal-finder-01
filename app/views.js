// DealVerdict views: renders the deal list, a deal detail page and the
// cross-store compare page into #app. All markup is built from data.js.

import { CHECKED_LABEL, comparisons, deals } from "./data.js";
import { applyFilters, discountOf, savedOf, totals } from "./filters.js";

const VERDICT_LABEL = { "new-low": "NEW LOW", strong: "STRONG DEAL", routine: "ROUTINE SALE" };

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function dealCard(d) {
  const pct = discountOf(d);
  const saved = savedOf(d);
  return `<article class="card">
    <div class="card-top"><span class="cat">${esc(d.category)}</span><span class="verdict v-${d.verdict}">${VERDICT_LABEL[d.verdict]}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <div class="store">${esc(d.store)}</div>
    <div class="prices"><span class="now">${money(d.price)}${d.per ? `<span class="per">/${esc(d.per)}</span>` : ""}</span>
    <span class="was">${money(d.was)}${d.per ? `<span class="per">/${esc(d.per)}</span>` : ""}</span>
    <span class="pct">−${pct}%</span></div>
    <div class="saved">You save ${money(saved)}</div>
    <p class="why">${esc(d.why)}</p>
    <div class="meta">Checked ${CHECKED_LABEL} · ${esc(d.source)}</div>
    <div class="actions"><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a>
    <a class="detail-link" href="#/deal/${d.id}">Details</a></div>
  </article>`;
}

export function renderList(root, filters, onFilter) {
  const list = applyFilters(deals, filters);
  const t = totals(deals);
  const shown = totals(list);
  root.innerHTML = `
  <section class="hero">
    <h1>Black Friday 2026: the deals that are actually deals.</h1>
    <p class="lede">${t.count} deals checked by hand on ${CHECKED_LABEL}, across ${t.stores} stores. Every deal carries its sale price, its usual price, when it was checked, where the price was read — and an honest verdict on whether it is really a deal.</p>
    <div class="stats">
      <div><b>${t.count}</b><span>deals checked</span></div>
      <div><b>${t.newLows}</b><span>new lows</span></div>
      <div><b>${t.avgDiscount}%</b><span>average discount</span></div>
      <div><b>$${t.saved.toLocaleString("en-US")}</b><span>total savings if you bought them all</span></div>
    </div>
  </section>
  <section class="controls" id="controls">
    <input id="q" type="search" placeholder="Search deals, stores, categories…" value="${esc(filters.q)}" aria-label="Search deals">
    <select id="category" aria-label="Category">${["All", ...new Set(deals.map((d) => d.category))].sort().map((c) => `<option ${c === filters.category ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    <select id="store" aria-label="Store">${["All", ...new Set(deals.map((d) => d.store))].sort().map((s) => `<option ${s === filters.store ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
    <select id="minDiscount" aria-label="Minimum discount">
      ${[[0, "Any discount"], [30, "30% off or more"], [50, "50% off or more"]].map(([v, l]) => `<option value="${v}" ${filters.minDiscount === v ? "selected" : ""}>${l}</option>`).join("")}
    </select>
    <select id="verdict" aria-label="Verdict">
      ${[["All", "Any verdict"], ["new-low", "New lows only"], ["strong", "Strong deals"], ["routine", "Routine sales"]].map(([v, l]) => `<option value="${v}" ${filters.verdict === v ? "selected" : ""}>${l}</option>`).join("")}
    </select>
    <select id="sort" aria-label="Sort by">
      ${[["discount", "Biggest discount first"], ["saved", "Biggest saving first"], ["price", "Lowest price first"], ["new-low", "New lows first"]].map(([v, l]) => `<option value="${v}" ${filters.sort === v ? "selected" : ""}>${l}</option>`).join("")}
    </select>
  </section>
  <p class="count-line">Showing <b>${list.length}</b> of ${deals.length} deals · <a href="#/compare">Compare the same product across stores →</a></p>
  <section class="grid">${list.map(dealCard).join("") || `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`}</section>
  <section class="verdict-key">
    <h2>What the verdicts mean</h2>
    <p><span class="verdict v-new-low">NEW LOW</span> — the lowest price on record for that product. <span class="verdict v-strong">STRONG DEAL</span> — a real, large cut, well below the usual street price. <span class="verdict v-routine">ROUTINE SALE</span> — a small cut, or a product that goes on sale often; buy it only if you need it now. A routine sale is still a real price — we call it what it is instead of dressing it up.</p>
  </section>`;
  root.querySelector("#q").addEventListener("input", (e) => onFilter({ ...filters, q: e.target.value }));
  root.querySelector("#category").addEventListener("change", (e) => onFilter({ ...filters, category: e.target.value }));
  root.querySelector("#store").addEventListener("change", (e) => onFilter({ ...filters, store: e.target.value }));
  root.querySelector("#minDiscount").addEventListener("change", (e) => onFilter({ ...filters, minDiscount: Number(e.target.value) }));
  root.querySelector("#verdict").addEventListener("change", (e) => onFilter({ ...filters, verdict: e.target.value }));
  root.querySelector("#sort").addEventListener("change", (e) => onFilter({ ...filters, sort: e.target.value }));
}

export function renderDetail(root, id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    root.innerHTML = `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  const pct = discountOf(d);
  const best = d.compare ? Math.min(...d.compare.map((c) => c.price)) : d.price;
  root.innerHTML = `
  <p class="crumb"><a href="#/">← All deals</a> · ${esc(d.category)} · ${esc(d.store)}</p>
  <article class="detail">
    <div class="card-top"><span class="cat">${esc(d.category)}</span><span class="verdict v-${d.verdict}">${VERDICT_LABEL[d.verdict]}</span></div>
    <h1>${esc(d.title)}</h1>
    <div class="prices big"><span class="now">${money(d.price)}${d.per ? `<span class="per">/${esc(d.per)}</span>` : ""}</span>
    <span class="was">${money(d.was)}${d.per ? `<span class="per">/${esc(d.per)}</span>` : ""}</span>
    <span class="pct">−${pct}%</span></div>
    <p class="saved">You save ${money(savedOf(d))} off the usual price of ${money(d.was)}.</p>
    <h2>Why this verdict</h2>
    <p>${esc(d.why)}</p>
    ${d.compare ? `<h2>Same product at other stores</h2>
    <table class="compare-table"><tr><th>Store</th><th>Price</th><th></th></tr>
    ${d.compare.map((c) => `<tr class="${c.price === best ? "best" : ""}"><td>${esc(c.store)}</td><td>${money(c.price)}</td><td>${c.price === best ? "Best price" : ""}</td></tr>`).join("")}
    </table>` : ""}
    <h2>Price check</h2>
    <ul class="check-list">
      <li>Checked: ${CHECKED_LABEL}</li>
      <li>Price read in: ${esc(d.source)}</li>
      <li>Store: ${esc(d.store)} — <a href="${esc(d.url)}" target="_blank" rel="noopener">open the product at ${esc(d.store)} →</a></li>
    </ul>
    <p class="note">Prices change fast on Black Friday weekend. The store's live price is the one that counts — check it before you buy.</p>
  </article>`;
}

export function renderCompare(root) {
  root.innerHTML = `
  <p class="crumb"><a href="#/">← All deals</a></p>
  <h1>Same product, every store's price</h1>
  <p class="lede">A deal is only cheap if it beats the other stores. These products are on sale at more than one store — here is each store's price, with the cheapest marked.</p>
  ${comparisons.map((d) => {
    const best = Math.min(...d.compare.map((c) => c.price));
    return `<section class="compare-block">
      <h2><a href="#/deal/${d.id}">${esc(d.title)}</a></h2>
      <table class="compare-table"><tr><th>Store</th><th>Price</th><th></th></tr>
      ${d.compare.map((c) => `<tr class="${c.price === best ? "best" : ""}"><td>${esc(c.store)}</td><td>${money(c.price)}</td><td>${c.price === best ? "Best price" : ""}</td></tr>`).join("")}
      </table>
      <p class="meta">Usual price ${money(d.was)} · checked ${CHECKED_LABEL} · ${esc(d.source)}</p>
    </section>`;
  }).join("")}`;
}
