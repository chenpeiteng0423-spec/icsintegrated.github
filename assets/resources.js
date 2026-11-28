"use strict";

const form = document.querySelector(".resource-search");
const search = document.querySelector("#search-documents");
const status = document.querySelector(".resource-status");
const documents = [...document.querySelectorAll(".document-list li")];

function showMatches() {
  const query = search.value.trim();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let visible = 0;
  for (const item of documents) {
    const text = (item.textContent + " " + item.dataset.keywords).toLowerCase();
    item.hidden = !words.every(word => text.includes(word));
    if (!item.hidden) visible++;
  }
  status.textContent = visible === 0
    ? "No documents match your search."
    : `${visible} ${visible === 1 ? "document" : "documents"}`;
}

search.value = (new URLSearchParams(location.search).get("q") || "").slice(0, 180);
form.hidden = false;
search.addEventListener("input", showMatches);
form.addEventListener("submit", event => {
  event.preventDefault();
  showMatches();
});
form.addEventListener("reset", event => {
  event.preventDefault();
  search.value = "";
  showMatches();
  search.focus();
});
showMatches();
