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
  image.alt = className === "detail-image" ? (product.part || product.title) : "";
  if (className !== "detail-image") image.loading = "lazy";
  frame.append(image);
  return frame;
}

function catalogUrl(page, query, category, brand) {
  const destination = new URLSearchParams();
  if (query) destination.set("q", query);
  if (category) destination.set("category", category);
  if (brand) destination.set("brand", brand);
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
  const brandSelect = document.querySelector("#brand");
  const brands = [...new Set(products.map(product => product.brand).filter(Boolean))].sort();
  for (const name of brands) brandSelect.add(new Option(name, name));
  const brand = brands.includes(params.get("brand")) ? params.get("brand") : "";
  brandSelect.value = brand;
  document.querySelector("#query").value = query;

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const listingPages = (window.NEOCHIP_LISTING_REFERENCES || []).map(entry => ({
    id: entry.href, title: entry.title, listingHref: entry.href, category: "Integrated Circuits",
  }));
  const candidates = [...products, ...listingPages].filter(product => {
    const searchText = [product.part, product.title, product.category, product.brand].join(" ").toLowerCase();
    return (!brand || product.brand === brand) && (!category || product.category === category) && terms.every(term => searchText.includes(term));
  });
  const seen = new Set();
  const matching = candidates.filter(product => {
    const key = product.canonicalId || product.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const requested = Number.parseInt(params.get("page"), 10) || 1;
  const page = Math.min(pages, Math.max(1, requested));
  const start = (page - 1) * PAGE_SIZE;
  status.textContent = matching.length
    ? `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, matching.length)} of ${matching.length} catalog entries`
    : "No components match your search.";
  if (!matching.length) {
    const link = element("a", "text-link", "Request a quote for this part →");
    link.href = "rfq.html?" + new URLSearchParams({ part: query });
    results.before(link);
  }

  for (const product of matching.slice(start, start + PAGE_SIZE)) {
    const card = element("a", "product");
    card.href = product.listingHref || "part.html?" + new URLSearchParams({ id: product.id, q: query, category, brand, page });
    card.append(productImage(product, "product-image"), element("h3", "", product.part || product.title),
      element("small", "", product.listingHref ? "Archived category listing" : product.brand || product.category), element("span", "view", "View component →"));
    results.append(card);
  }
  if (pages > 1) {
    document.querySelector("#pagination").hidden = false;
    document.querySelector("#page-label").textContent = `Page ${page} of ${pages}`;
    const previous = document.querySelector("#previous");
    const next = document.querySelector("#next");
    previous.hidden = page === 1;
    previous.href = catalogUrl(page - 1, query, category, brand);
    next.hidden = page === pages;
    next.href = catalogUrl(page + 1, query, category, brand);
  }
}

function showPart(products) {
  document.querySelector("#back-catalog").href = catalogUrl(Number.parseInt(params.get("page"), 10),
    (params.get("q") || "").slice(0, 100), (params.get("category") || "").slice(0, 120), (params.get("brand") || "").slice(0, 120));
  const product = products?.find(record => record.id === params.get("id"));
  if (!product) {
    detail.replaceChildren(element("h1", "", products ? "Component not found" : "Component details unavailable"));
    return;
  }

  const name = product.part || product.title;
  document.title = `${name} | NeoChip Component Catalog`;
  const summary = element("section");
  const heading = element("h1", "", name);
  const specs = element("dl");
  specs.append(element("dt", "", "Category"), element("dd", "", product.category));
  if (product.brand) specs.append(element("dt", "", "Manufacturer"), element("dd", "", product.brand));
  if (!product.part) specs.append(element("dt", "", "Part number"), element("dd", "", "Confirm with sales using this original listing."));
  const quote = element("a", "button primary", "Request a quote ↗");
  quote.href = "rfq.html?" + new URLSearchParams({ part: name });
  summary.append(element("p", "eyebrow", "ELECTRONIC COMPONENT"), heading, specs,
    element("p", "", "Contact sales to confirm specifications, price, availability and lead time."), quote);
  const ti = window.NEOCHIP_TI_DATA?.[product.part];
  if (ti) {
    const manufacturer = element("p", "part-source");
    const link = element("a", "text-link", "Texas Instruments product information →");
    link.href = ti.productUrl;
    manufacturer.append(link);
    summary.append(manufacturer);
    if (ti.description) summary.append(element("p", "", ti.description));
  }
  if (ti?.datasheetUrl || product.datasheet) {
    const source = element("a", "text-link", "Manufacturer datasheet ↗");
    source.href = ti?.datasheetUrl || product.datasheet;
    const references = element("p", "part-source");
    references.append(source);
    summary.append(references);
  }
  if (product.archiveDocument) {
    const downloads = element("a", "text-link", "Download archived technical document →");
    downloads.href = product.archiveDocument;
    summary.append(element("br"), downloads);
  }
  detail.replaceChildren(productImage(product, "detail-image"), summary);
  const information = element("section", "part-info");
  if (ti?.parameters?.length) {
    information.append(element("h2", "", "Texas Instruments parameters"));
    const table = element("dl");
    for (const entry of ti.parameters) {
      table.append(element("dt", "", entry.name), element("dd", "", [entry.value, entry.unit].filter(Boolean).join(" ")));
    }
    information.append(table);
  }
  if (product.description) information.append(element("h2", "", "Archived description"), element("p", "", product.description));
  if (product.specifications?.length) {
    information.append(element("h2", "", "Archived specifications"));
    const table = element("dl");
    for (const [key, value] of product.specifications) table.append(element("dt", "", key), element("dd", "", value));
    information.append(table);
  }
  if (product.gallery?.length > 1) {
    information.append(element("h2", "", "Product images"));
    const images = element("div", "photo-row");
    product.gallery.forEach((src, index) => {
      const link = element("a");
      link.href = src;
      const image = new Image();
      image.src = src;
      image.alt = name + " — image " + (index + 1);
      image.loading = "lazy";
      link.append(image);
      images.append(link);
    });
    information.append(images);
  }
  if (product.legacy) {
    const original = element("a", "text-link", "View original catalog entry →");
    original.href = "archive/pages/" + encodeURIComponent(product.legacy);
    information.append(original);
  }
  detail.after(information);
}

if (results) filterCatalog(catalog);
if (detail) showPart(catalog);
