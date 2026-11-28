"use strict";
const names = [...new Set(window.NEOCHIP_CATALOG.map(item => item.brand).filter(Boolean))];
const manufacturers = document.querySelector("#manufacturers");
for (const name of names.sort((a, b) => a.localeCompare(b))) {
  const link = document.createElement("a");
  link.href = "catalog.html?" + new URLSearchParams({ brand: name });
  link.textContent = name;
  manufacturers.append(link);
}
