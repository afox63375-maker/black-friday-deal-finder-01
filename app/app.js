// DealHunt — deal list rendering, search, filters and sorting.
// Reads the deal data from deals.js, keeps every control in sync with the
// URL query string (?q= &cat= &store= &min= &sort=) so a filtered view can
// be linked to, and renders one card per matching deal.

import { DEALS, CHECKED_DATE, CHECKED_NOTE } from "./deals.js";

const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong deal",
  routine: "Routine sale",
};

const SORTS = {
  discount: (a, b) => discountPct(b) - discountPct(a),
  price: (a, b) => a.sale - b.sale,
  verdict: (a, b) => verdictRank(a) - verdictRank(b) || discountPct(b) - discountPct(a),
  savings: (a, b) => a.regular - a.sale - (b.regular - b.sale),
};

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.regular) * 100);
}

function verdictRank(deal) {
  return { "new-low": 0, strong: 1, routine: 2 }[deal.verdict] ?? 3;
}

function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

function readState() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: (params.get("q") || "").trim(),
    cat: params.get("cat") || "all",
    store: params.get("store") || "all",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "discount",
  };
}

function applyFilters(state) {
  const needle = state.q.toLowerCase();
  return DEALS.filter((deal) => {
    if (state.cat !== "all" && deal.category !== state.cat) return false;
    if (state.store !== "all" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.min) return false;
    if (needle) {
      const haystack = `${deal.name} ${deal.store} ${deal.category}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  }).sort(SORTS[state.sort] || SORTS.discount);
}

function fillSelect(select, values, current, allLabel) {
  select.innerHTML = "";
  const all = document.createElement("option");
  all.value = "all";
  all.textContent = allLabel;
  select.appendChild(all);
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    if (value === current) option.selected = true;
    select.appendChild(option);
  }
}

function buildCard(deal) {
  const pct = discountPct(deal);
  const card = document.createElement("article");
  card.className = "deal-card";
  card.id = "deal-" + deal.id;

  const badge = document.createElement("span");
  badge.className = "verdict verdict-" + deal.verdict;
  badge.textContent = VERDICT_LABEL[deal.verdict] + " · −" + pct + "%";
  card.appendChild(badge);

  const name = document.createElement("h3");
  name.textContent = deal.name;
  card.appendChild(name);

  const meta = document.createElement("p");
  meta.className = "deal-meta";
  meta.textContent = deal.store + " · " + deal.category;
  card.appendChild(meta);

  const prices = document.createElement("p");
  prices.className = "deal-prices";
  const sale = document.createElement("strong");
  sale.className = "sale-price";
  sale.textContent = money(deal.sale);
  const was = document.createElement("s");
  was.className = "regular-price";
  was.textContent = money(deal.regular);
  const save = document.createElement("span");
  save.className = "save-amount";
  save.textContent = "Save " + money(deal.regular - deal.sale);
  prices.append(sale, " ", was, " ", save);
  card.appendChild(prices);

  const evidence = document.createElement("p");
  evidence.className = "deal-evidence";
  evidence.textContent = deal.evidence;
  card.appendChild(evidence);

  if (deal.alsoAt) {
    const compare = document.createElement("p");
    compare.className = "deal-compare";
    compare.textContent = "Also at: " + deal.alsoAt;
    card.appendChild(compare);
  }

  const foot = document.createElement("p");
  foot.className = "deal-foot";
  foot.textContent = "Checked " + deal.checked + " · Source: " + deal.source;
  card.appendChild(foot);

  const link = document.createElement("a");
  link.className = "store-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + deal.store + " →";
  card.appendChild(link);

  return card;
}

function renderStats() {
  const total = DEALS.length;
  const avg =
    Math.round(DEALS.reduce((sum, deal) => sum + discountPct(deal), 0) / total);
  const stores = new Set(DEALS.map((deal) => deal.store)).size;
  const cats = new Set(DEALS.map((deal) => deal.category)).size;
  const lows = DEALS.filter((deal) => deal.verdict === "new-low").length;
  document.getElementById("stat-deals").textContent = total;
  document.getElementById("stat-avg").textContent = avg + "%";
  document.getElementById("stat-stores").textContent = stores;
  document.getElementById("stat-cats").textContent = cats;
  document.getElementById("stat-lows").textContent = lows;
  document.getElementById("checked-date").textContent = CHECKED_DATE;
}

function renderList(state) {
  const list = document.getElementById("deal-list");
  const count = document.getElementById("result-count");
  const matches = applyFilters(state);
  list.innerHTML = "";
  if (matches.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent =
      "No deals match those filters. Clear the search or lower the minimum discount.";
    list.appendChild(empty);
  } else {
    for (const deal of matches) list.appendChild(buildCard(deal));
  }
  count.textContent =
    matches.length + (matches.length === 1 ? " deal" : " deals") + " shown";
}

function bindControls(state) {
  const search = document.getElementById("search");
  const category = document.getElementById("filter-category");
  const store = document.getElementById("filter-store");
  const min = document.getElementById("filter-discount");
  const sort = document.getElementById("sort");

  search.value = state.q;
  fillSelect(
    category,
    [...new Set(DEALS.map((deal) => deal.category))].sort(),
    state.cat,
    "All categories",
  );
  fillSelect(
    store,
    [...new Set(DEALS.map((deal) => deal.store))].sort(),
    state.store,
    "All stores",
  );
  min.value = String(state.min);
  sort.value = state.sort;

  const update = () => {
    const next = {
      q: search.value.trim(),
      cat: category.value,
      store: store.value,
      min: Number(min.value),
      sort: sort.value,
    };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.cat !== "all") params.set("cat", next.cat);
    if (next.store !== "all") params.set("store", next.store);
    if (next.min) params.set("min", String(next.min));
    if (next.sort !== "discount") params.set("sort", next.sort);
    const query = params.toString();
    history.replaceState(null, "", query ? "?" + query : window.location.pathname);
    renderList(next);
  };

  for (const control of [search, category, store, min, sort]) {
    control.addEventListener("input", update);
    control.addEventListener("change", update);
  }
  document.getElementById("clear-filters").addEventListener("click", () => {
    search.value = "";
    category.value = "all";
    store.value = "all";
    min.value = "0";
    sort.value = "discount";
    update();
  });
}

function renderSources() {
  const seen = new Map();
  for (const deal of DEALS) {
    if (!seen.has(deal.source)) seen.set(deal.source, deal.store);
  }
  const list = document.getElementById("source-list");
  for (const source of [...seen.keys()].sort()) {
    const item = document.createElement("li");
    item.textContent = source;
    list.appendChild(item);
  }
  document.getElementById("checked-note").textContent = CHECKED_NOTE;
}

const state = readState();
renderStats();
renderSources();
bindControls(state);
renderList(state);
