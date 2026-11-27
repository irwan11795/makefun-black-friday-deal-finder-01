// DealVerdict bootstrap: hash router for the list, deal detail and compare
// pages. The search box keeps its focus while typing by re-rendering only
// the grid when the query changes.

import { defaultFilters } from "./filters.js";
import { renderCompare, renderDetail, renderList } from "./views.js";

const root = document.getElementById("app");
let filters = defaultFilters();

function onFilter(next) {
  const typing = next.q !== filters.q;
  filters = next;
  renderList(root, filters, onFilter);
  if (typing) {
    const q = document.getElementById("q");
    if (q) q.focus();
  }
}

function route() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/");
  if (parts[0] === "deal" && parts[1]) {
    renderDetail(root, decodeURIComponent(parts[1]));
  } else if (parts[0] === "compare") {
    renderCompare(root);
  } else {
    renderList(root, filters, onFilter);
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
