"use strict";

const form = document.querySelector("#rfq-form");
const parts = document.querySelector("#parts");
const quotePart = (new URLSearchParams(location.search).get("part") || "").trim();

if (quotePart) parts.value = quotePart.slice(0, 100);
form.hidden = false;

function draftUrl(name, company, items, notes) {
  const body = [
    "Hello NeoChip,",
    "",
    "Please quote the following components:",
    items,
    "",
    ...(notes ? ["Requirements: " + notes, ""] : []),
    "Name: " + name,
    ...(company ? ["Company: " + company] : []),
  ].join("\r\n");
  return "mailto:linwei@neochiphk.com?subject=" +
    encodeURIComponent("Component quote request") + "&body=" + encodeURIComponent(body);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#name");
  const company = document.querySelector("#company").value.trim();
  const notes = document.querySelector("#notes").value.trim();

  for (const input of [name, parts]) {
    if (!input.value.trim()) {
      input.value = "";
      input.reportValidity();
      return;
    }
  }
  location.href = draftUrl(name.value.trim(), company, parts.value.trim(), notes);
});
