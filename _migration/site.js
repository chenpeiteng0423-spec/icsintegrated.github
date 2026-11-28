"use strict";

const script = document.currentScript;
const root = new URL(script.dataset.root, document.baseURI);
const params = new URLSearchParams(location.search);
const query = (params.get("keyword") || "").trim().slice(0, 100);
const language = document.documentElement.lang.split("-")[0];
if (language === "en" && document.documentElement.dataset.edition === "polished") {
  for (const link of document.querySelectorAll('a[href$="certificate.html"]')) {
    if (link.textContent.trim().toLowerCase() === "iso certificate") link.textContent = "Company registration";
  }
}

function action(element, label, activate) {
  if (!element) return;
  element.setAttribute("data-migration-trigger", "");
  if (!element.matches("button, a[href]")) {
    element.setAttribute("role", "button");
    element.tabIndex = 0;
    element.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  }
  if (label) element.setAttribute("aria-label", label);
  element.addEventListener("click", event => {
    event.preventDefault();
    activate();
  });
}

function setupHeader(header) {
  const languages = header.querySelector(".lang-wrap");
  const trigger = languages?.querySelector("i");
  const links = languages?.querySelector(".lang-list");
  const menu = header.querySelector(".aside-navbar-wrap");
  const open = header.querySelector(".menus");
  const close = menu?.querySelector(".model-title i");
  const overlay = header.querySelector(".model-close");
  const pageAreas = [...document.body.children].filter(node => !node.contains(header));
  let menuOpen = false;

  function setLanguages(show, restoreFocus) {
    languages.toggleAttribute("data-open", show);
    trigger.setAttribute("aria-expanded", String(show));
    links.hidden = !show;
    if (show) links.querySelector("a")?.focus();
    if (restoreFocus) trigger.focus();
  }

  if (trigger && links) {
    links.id = "migration-languages";
    trigger.setAttribute("aria-controls", links.id);
    links.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    action(trigger, "Languages", () => setLanguages(links.hidden, !links.hidden));
    languages.addEventListener("click", event => {
      if (!trigger.contains(event.target) && !links.contains(event.target)) setLanguages(links.hidden, !links.hidden);
    });
    document.addEventListener("click", event => {
      if (!languages.contains(event.target)) setLanguages(false, false);
    });
    languages.addEventListener("focusout", event => {
      if (event.relatedTarget && !languages.contains(event.relatedTarget)) setLanguages(false, false);
    });
  }

  if (!menu || !open || !close) return;
  menu.id = "migration-menu";
  menu.inert = true;
  open.setAttribute("aria-controls", menu.id);
  open.setAttribute("aria-expanded", "false");

  function setMenu(show) {
    menuOpen = show;
    header.toggleAttribute("data-menu-open", show);
    document.documentElement.classList.toggle("migration-menu-open", show);
    open.setAttribute("aria-expanded", String(show));
    menu.inert = !show;
    for (const area of pageAreas) area.inert = show;
    if (show) {
      menu.setAttribute("role", "dialog");
      menu.setAttribute("aria-modal", "true");
      menu.setAttribute("aria-label", "Site menu");
      close.focus();
    } else {
      menu.removeAttribute("role");
      menu.removeAttribute("aria-modal");
      open.focus();
    }
  }

  action(open, "Open menu", () => setMenu(true));
  action(close, "Close menu", () => setMenu(false));
  overlay?.addEventListener("click", () => setMenu(false));
  for (const submenu of menu.querySelectorAll(".item > ul")) {
    const toggle = submenu.parentElement.querySelector(".model-item-header em");
    if (!toggle) continue;
    submenu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    action(toggle, "Expand section", () => {
      submenu.hidden = !submenu.hidden;
      toggle.setAttribute("aria-expanded", String(!submenu.hidden));
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (menuOpen) setMenu(false);
      else if (links && !links.hidden) setLanguages(false, true);
    }
    if (!menuOpen || event.key !== "Tab") return;
    const targets = [...menu.querySelectorAll('a[href], [tabindex="0"]')].filter(node => node.getClientRects().length);
    const first = targets[0];
    const last = targets.at(-1);
    if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  window.addEventListener("resize", () => {
    if (menuOpen && !open.getClientRects().length) setMenu(false);
  });
}

function setupContactRail(rail) {
  const links = rail.querySelector(".link-box");
  const button = rail.querySelector(".toggle-btn");
  if (!links || !button) return;
  links.id = "migration-quick-contact";
  links.hidden = true;
  button.setAttribute("aria-controls", links.id);
  button.setAttribute("aria-expanded", "false");
  action(button, "Quick contact", () => {
    links.hidden = !links.hidden;
    rail.toggleAttribute("data-contact-open", !links.hidden);
    button.setAttribute("aria-expanded", String(!links.hidden));
  });
  rail.addEventListener("keydown", event => {
    if (event.key !== "Escape" || links.hidden) return;
    links.hidden = true;
    rail.removeAttribute("data-contact-open");
    button.setAttribute("aria-expanded", "false");
    button.focus();
  });
}

function setupLegacyLanguages() {
  const trigger = document.querySelector(".f_header_main .tranimg");
  const list = document.querySelector(".f_header_main #p_l");
  if (!trigger || !list) return;
  trigger.setAttribute("aria-controls", list.id);
  function toggle(show, focus) {
    list.hidden = !show;
    trigger.setAttribute("aria-expanded", String(show));
    if (show) list.querySelector("a")?.focus();
    else if (focus) trigger.focus();
  }
  toggle(false, false);
  action(trigger, "Languages", () => toggle(list.hidden, !list.hidden));
  document.addEventListener("click", event => {
    if (!trigger.contains(event.target) && !list.contains(event.target)) toggle(false, false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !list.hidden) toggle(false, true);
  });
}

function setupBanner(banner) {
  const slides = [...banner.querySelectorAll(".swiper-slide")].filter(slide => slide.querySelector("img[src]"));
  if (slides.length < 2) return;
  const pagination = banner.querySelector(".swiper-pagination");
  const dots = document.createElement("div");
  dots.className = "migration-dots";
  pagination.append(dots);
  let current = 0;
  const buttons = slides.map((_, index) => {
    const button = document.createElement("button");
    button.className = "migration-dot";
    button.type = "button";
    button.setAttribute("aria-label", "Slide " + (index + 1));
    dots.append(button);
    button.addEventListener("click", () => select(index));
    return button;
  });

  function select(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      buttons[i].setAttribute("aria-current", String(i === current));
    });
  }

  action(banner.querySelector(".swiper-button-prev"), "Previous slide", () => select(current - 1));
  action(banner.querySelector(".swiper-button-next"), "Next slide", () => select(current + 1));
  let start;
  banner.addEventListener("touchstart", event => {
    start = [event.changedTouches[0].clientX, event.changedTouches[0].clientY];
  }, {passive: true});
  banner.addEventListener("touchend", event => {
    if (!start) return;
    const distance = event.changedTouches[0].clientX - start[0];
    const vertical = event.changedTouches[0].clientY - start[1];
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(vertical)) select(current + (distance > 0 ? -1 : 1));
  }, {passive: true});
  select(0);
}

function setupRail(rail) {
  const wrapper = rail.querySelector(".swiper-wrapper");
  if (!wrapper || wrapper.children.length < 2) return;
  rail.setAttribute("data-scroll-rail", "");
  wrapper.tabIndex = 0;
  wrapper.setAttribute("aria-label", rail.closest(".featured_manufacturers_ic_99710") ? "Featured manufacturers" : "Featured products");
  const scroll = direction => wrapper.scrollBy({
    left: direction * wrapper.clientWidth * .8,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
  action(rail.querySelector(".swiper-button-prev"), "Previous items", () => scroll(-1));
  action(rail.querySelector(".swiper-button-next"), "Next items", () => scroll(1));
}

function setupGallery(mainImage) {
  const frame = mainImage.closest(".img-wrap");
  const opener = mainImage.closest("a");
  if (!frame || !opener) return;
  const thumbnails = [...frame.querySelectorAll(".swiper-slide img[src]")];
  const dialog = document.createElement("dialog");
  dialog.className = "migration-dialog";
  dialog.setAttribute("aria-label", mainImage.alt || "Product image");
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Close";
  const enlarged = new Image();
  enlarged.alt = mainImage.alt;
  dialog.append(close, enlarged);
  document.body.append(dialog);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  const original = mainImage.dataset.fullImage || mainImage.src;
  let image = original;
  let selected = 0;

  function select(index) {
    selected = (index + thumbnails.length) % thumbnails.length;
    const thumbnail = thumbnails[selected];
    image = selected === 0 ? original : thumbnail.src;
    mainImage.src = image;
    thumbnails.forEach((item, i) => {
      const slide = item.closest(".swiper-slide");
      slide.classList.toggle("active", i === selected);
      slide.setAttribute("aria-pressed", String(i === selected));
    });
  }

  action(opener, "Enlarge product image", () => { enlarged.src = image; dialog.showModal(); });
  thumbnails.forEach((thumbnail, index) => {
    const slide = thumbnail.closest(".swiper-slide");
    slide.setAttribute("data-image-choice", "");
    slide.setAttribute("aria-pressed", String(index === 0));
    action(slide, "Product image " + (index + 1), () => select(index));
  });
  if (thumbnails.length > 1) {
    action(frame.querySelector(".swiper-button-prev"), "Previous product image", () => select(selected - 1));
    action(frame.querySelector(".swiper-button-next"), "Next product image", () => select(selected + 1));
  }
}

function setupQuantity(box) {
  const field = box.querySelector("input");
  const link = box.querySelector("a.rfq-btn");
  if (!field || !link) return;
  field.inputMode = "numeric";
  field.maxLength = 12;
  field.setAttribute("aria-label", field.placeholder || "Quantity");
  function update() {
    const target = new URL(link.href);
    const quantity = field.value.trim();
    if (/^\d{1,12}$/.test(quantity)) target.searchParams.set("quantity", quantity);
    else target.searchParams.delete("quantity");
    link.href = target.href;
  }
  field.addEventListener("input", update);
  field.addEventListener("keydown", event => { if (event.key === "Enter") link.click(); });
  update();
}

function setupDirectory(form) {
  const input = form.elements.keyword;
  const directory = form.closest("main");
  const rows = [...directory.querySelectorAll("[data-directory-row]")];
  const status = directory.querySelector("[role=status]");
  if (!rows.length) return;
  function filter() {
    const terms = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const row of rows) {
      const description = (row.textContent + " " + (row.dataset.search || "")).toLocaleLowerCase();
      row.hidden = !terms.every(term => description.includes(term));
      if (!row.hidden) matches++;
    }
    status.textContent = terms.length ? (matches ? String(matches) : form.dataset.empty) : "";
  }
  input.addEventListener("input", filter);
  form.addEventListener("submit", event => {
    event.preventDefault();
    filter();
  });
}

async function searchProducts(section) {
  const results = section.querySelector("[data-search-results]");
  const status = section.querySelector("[data-search-status]");
  const request = section.querySelector("[data-search-rfq]");
  request.href += "?" + new URLSearchParams({part: query});
  document.querySelector("#formSearch [name=keyword]").value = query;
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const code = section.dataset.searchPage;
  try {
    const load = async lang => {
      const response = await fetch(new URL("_migration/search-" + lang + ".json", root));
      if (!response.ok) throw Error("Catalog temporarily unavailable.");
      return response.json();
    };
    const matches = rows => rows.filter(([, title, keywords]) =>
      terms.every(term => (title + " " + keywords).toLowerCase().includes(term)));
    let rows = matches(await load(code));
    if (!rows.length && code !== "en") rows = matches(await load("en"));
    const pageSize = 40;
    const pages = Math.max(1, Math.ceil(rows.length / pageSize));
    const page = Math.max(1, Math.min(pages, Number.parseInt(params.get("page"), 10) || 1));
    status.textContent = query ? query + " · " + rows.length : String(rows.length);
    for (const [path, title] of rows.slice((page - 1) * pageSize, page * pageSize)) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.textContent = title;
      link.href = new URL(path, root);
      item.append(link);
      results.append(item);
    }
    for (const [label, target] of [["←", page - 1], ["→", page + 1]]) {
      if (target < 1 || target > pages) continue;
      const link = document.createElement("a");
      link.href = "?" + new URLSearchParams({keyword: query, page: target});
      link.textContent = label + " " + target + " / " + pages;
      request.before(link, "　");
    }
  } catch (error) {
    status.textContent = error.message;
  }
}

async function setupFilter(form) {
  const area = form.closest(".content-main");
  const isBrand = form.dataset.filter === "brands";
  const brandList = area.querySelector(".search-result");
  const field = form.elements.keyword;
  if (isBrand && brandList && !brandList.querySelector("a[href]")) {
    try {
      const response = await fetch(new URL("_migration/brands.json", root));
      if (!response.ok) return;
      const brands = await response.json();
      const letter = location.pathname.match(/brand-(?:1-)?(0-9|[A-Z])\.html$/)?.[1];
      const group = document.createElement("ul");
      group.className = "migration-brand-list";
      for (const brand of brands) {
        if (letter && (letter === "0-9" ? !/^\d/.test(brand) : brand[0].toUpperCase() !== letter)) continue;
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = new URL("search.html?" + new URLSearchParams({keyword: brand}), location.href);
        link.textContent = brand;
        item.append(link);
        group.append(item);
      }
      brandList.append(group);
    } catch {
      return;
    }
  }
  const items = isBrand
    ? area.querySelectorAll(".search-result li, .search-result .item, .search-result .result-item")
    : area.querySelectorAll(".list-wrap tbody tr.row, .list-wrap .h5-wrap .list-box > *");
  if (!items.length) return;
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  form.after(status);
  function filter() {
    const term = field.value.trim().toLowerCase();
    let count = 0;
    for (const item of items) {
      item.hidden = !!term && !item.textContent.toLowerCase().includes(term);
      if (!item.hidden && item.getClientRects().length) count++;
    }
    status.textContent = term ? field.value.trim() + " · " + count : "";
  }
  field.addEventListener("input", filter);
  form.addEventListener("submit", event => { event.preventDefault(); filter(); });
}

async function setupRfq(form) {
  const status = form.querySelector("[data-rfq-status]");
  const button = form.querySelector('[type="submit"]');
  const parts = form.elements.parts;
  const staticAction = form.getAttribute("action");
  const part = (params.get("part") || "").trim().slice(0, 240);
  const quantity = params.get("quantity");
  parts.value = part && /^\d{1,12}$/.test(quantity || "") ? part + " × " + quantity : part;
  if (form.hasAttribute("data-review")) return;
  let requestId;
  if (crypto.randomUUID) {
    try {
      const response = await fetch(new URL("api/status", root), {signal: AbortSignal.timeout(3000)});
      if (response.ok && (await response.json()).rfq) {
        requestId = crypto.randomUUID();
        form.querySelector("[data-bom]").hidden = false;
      }
    } catch {
      // Static previews use an email draft when the inquiry server is unavailable.
    }
  }
  if (!requestId) {
    const label = document.createElement("p");
    label.textContent = "Your email app will open a draft for review.";
    status.before(label);
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);
    const requestedParts = String(data.get("parts")).trim();
    const message = String(data.get("message") || "").trim();
    const file = data.get("bom");
    if (!requestedParts && !message && !(requestId && file?.size)) {
      status.textContent = "Enter a part number or describe what you need.";
      parts.focus();
      return;
    }
    const notes = [message, ...["tel", "country", "senderaddress"].map(key => {
      const value = String(data.get(key) || "").trim();
      return value && key + ": " + value;
    })].filter(Boolean).join("\n");
    if (!requestId) {
      const body = [
        requestedParts, notes,
        "Name: " + data.get("name"), "Company: " + data.get("company"), "Email: " + data.get("email"),
      ].filter(Boolean).join("\n\n");
      const link = staticAction + "?subject=Component%20quote%20request&body=" + encodeURIComponent(body);
      if (link.length > 1800) {
        status.textContent = "Your request is too long for an email link. Copy your details into an email to NeoChip.";
        status.focus();
      } else {
        location.href = link;
      }
      return;
    }
    if (file?.size > 5 * 1024 * 1024) {
      status.textContent = "Please choose a file of up to 5 MB.";
      return;
    }
    const payload = new FormData();
    for (const field of ["name", "email", "company"]) payload.set(field, data.get(field) || "");
    payload.set("parts", requestedParts || (!file?.size ? message : ""));
    payload.set("notes", notes);
    payload.set("request_id", requestId);
    if (file?.size) payload.set("bom", file);
    button.disabled = true;
    status.textContent = "Submitting…";
    try {
      const response = await fetch(new URL("api/rfq", root), {method: "POST", body: payload});
      const result = await response.json();
      if (!response.ok || !result.receipt) throw Error(result.error || "The request could not be saved.");
      form.before(status);
      form.hidden = true;
      status.textContent = "Request saved. Your reference is " + result.receipt + ".";
      status.focus();
    } catch (error) {
      status.textContent = error.message + " You can retry or email our sales team.";
    } finally {
      button.disabled = false;
    }
  });
}

const header = document.querySelector(".header_ic_99710");
if (header) setupHeader(header);
else setupLegacyLanguages();
const banner = document.querySelector(".banner_ic_99710");
if (banner) setupBanner(banner);
const contactRail = document.querySelector(".aside-box");
if (contactRail) setupContactRail(contactRail);
for (const rail of document.querySelectorAll('[data-edition="polished"] :is(.featured_products_ic_99710, .featured_manufacturers_ic_99710) .swiper')) setupRail(rail);
const image = document.querySelector("#product_Img_wrap[src]");
if (image) setupGallery(image);
for (const box of document.querySelectorAll(".product_details_ic_99710 .rfq")) setupQuantity(box);
const search = document.querySelector("main[data-search-page]");
if (search) searchProducts(search);
for (const form of document.querySelectorAll("form[data-filter]")) setupFilter(form);
for (const form of document.querySelectorAll("form[data-directory-filter]")) setupDirectory(form);
const rfq = document.querySelector("form[data-rfq]");
if (rfq) setupRfq(rfq);
