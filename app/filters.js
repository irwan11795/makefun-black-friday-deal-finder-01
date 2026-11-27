// DealVerdict filters: search, category, store, discount and verdict filtering,
// plus sorting. Pure functions over the deals list — no network, no storage.

import { deals } from "./data.js";

export const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
export const STORES = [...new Set(deals.map((d) => d.store))].sort();

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdictRank(deal) {
  return { "new-low": 0, strong: 1, routine: 2 }[deal.verdict] ?? 3;
}

export function defaultFilters() {
  return { q: "", category: "All", store: "All", minDiscount: 0, verdict: "All", sort: "discount" };
}

export function applyFilters(list, f) {
  const q = f.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (f.category !== "All" && d.category !== f.category) return false;
    if (f.store !== "All" && d.store !== f.store) return false;
    if (discountOf(d) < f.minDiscount) return false;
    if (f.verdict !== "All" && d.verdict !== f.verdict) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a),
    saved: (a, b) => savedOf(b) - savedOf(a) || discountOf(b) - discountOf(a),
    price: (a, b) => a.price - b.price,
    "new-low": (a, b) => verdictRank(a) - verdictRank(b) || discountOf(b) - discountOf(a),
  }[f.sort] || ((a, b) => 0);
  return [...out].sort(by);
}

export function totals(list) {
  const saved = list.reduce((s, d) => s + savedOf(d), 0);
  const avg = list.length ? Math.round(list.reduce((s, d) => s + discountOf(d), 0) / list.length) : 0;
  return {
    count: list.length,
    stores: new Set(list.map((d) => d.store)).size,
    saved: Math.round(saved),
    avgDiscount: avg,
    newLows: list.filter((d) => d.verdict === "new-low").length,
  };
}
