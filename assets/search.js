"use strict";

const catalog = window.NEOCHIP_CATALOG;
const params = new URLSearchParams(location.search);
const results = document.querySelector("#results");
const detail = document.querySelector("#part-detail");
const PAGE_SIZE = 24;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function productImage(product, className) {
  const frame = element("div", className);
  if (!product.image) {
    const glyph = element("span", "glyph chip");
    glyph.setAttribute("aria-hidden", "true");
    frame.append(glyph);
    return frame;
  }
  const image = new Image();
  image.src = product.image;
  image.alt = className === "detail-image" ? product.part : "";
  if (className !== "detail-image") image.loading = "lazy";
  frame.append(image);
  return frame;
}

function catalogUrl(page, query, category) {
  const destination = new URLSearchParams();
  if (query) destination.set("q", query);
  if (category) destination.set("category", category);
  if (page > 1) destination.set("page", page);
  return "catalog.html?" + destination;
}

function filterCatalog(products) {
  const status = document.querySelector("#catalog-status");
  if (!products?.length) {
    status.textContent = "The catalog could not be loaded. Please request a quote for your part number.";
    return;
  }

  const query = (params.get("q") || "").trim().slice(0, 100);
  const categories = [...new Set(products.map(product => product.category))].sort();
  const category = categories.includes(params.get("category")) ? params.get("category") : "";
  const select = document.querySelector("#category");
  for (const name of categories) select.add(new Option(name, name));
  select.value = category;
  document.querySelector("#query").value = query;

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matching = products.filter(product => {
    const searchText = [product.part, product.category, product.brand].join(" ").toLowerCase();
    return (!category || product.category === category) && terms.every(term => searchText.includes(term));
  });
  const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const requested = Number.parseInt(params.get("page"), 10) || 1;
  const page = Math.min(pages, Math.max(1, requested));
  const start = (page - 1) * PAGE_SIZE;
  status.textContent = matching.length
    ? `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, matching.length)} of ${matching.length} components`
    : "No components match your search.";
  if (!matching.length) {
    const link = element("a", "text-link", "Request a quote for this part →");
    link.href = "rfq.html?" + new URLSearchParams({ part: query });
    results.before(link);
  }

  for (const product of matching.slice(start, start + PAGE_SIZE)) {
    const card = element("a", "product");
    card.href = "part.html?" + new URLSearchParams({ id: product.id, q: query, category, page });
    card.append(productImage(product, "product-image"), element("h3", "", product.part),
      element("small", "", product.brand || product.category), element("span", "view", "View component →"));
    results.append(card);
  }
  if (pages > 1) {
    document.querySelector("#pagination").hidden = false;
    document.querySelector("#page-label").textContent = `Page ${page} of ${pages}`;
    const previous = document.querySelector("#previous");
    const next = document.querySelector("#next");
    previous.hidden = page === 1;
    previous.href = catalogUrl(page - 1, query, category);
    next.hidden = page === pages;
    next.href = catalogUrl(page + 1, query, category);
  }
}

function showPart(products) {
  document.querySelector("#back-catalog").href = catalogUrl(Number.parseInt(params.get("page"), 10),
    (params.get("q") || "").slice(0, 100), (params.get("category") || "").slice(0, 120));
  const product = products?.find(record => record.id === params.get("id"));
  if (!product) {
    detail.replaceChildren(element("h1", "", products ? "Component not found" : "Component details unavailable"));
    return;
  }

  document.title = `${product.part} | NeoChip Component Catalog`;
  const summary = element("section");
  const heading = element("h1", "", product.part);
  const specs = element("dl");
  specs.append(element("dt", "", "Category"), element("dd", "", product.category));
  if (product.brand) specs.append(element("dt", "", "Manufacturer"), element("dd", "", product.brand));
  const quote = element("a", "button primary", "Request a quote ↗");
  quote.href = "rfq.html?" + new URLSearchParams({ part: product.part });
  summary.append(element("p", "eyebrow", "ELECTRONIC COMPONENT"), heading, specs,
    element("p", "", "Contact sales to confirm specifications, price, availability and lead time."), quote);
  if (product.datasheet) {
    const source = element("a", "text-link", "Manufacturer datasheet ↗");
    source.href = product.datasheet;
    const references = element("p", "part-source");
    references.append(source);
    summary.append(references);
  }
  detail.replaceChildren(productImage(product, "detail-image"), summary);
}

if (results) filterCatalog(catalog);
if (detail) showPart(catalog);
