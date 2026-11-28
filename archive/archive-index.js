"use strict";

const search = document.querySelector("#archive-search");
const field = search.querySelector("input");
const status = search.querySelector("output");
const groups = [...document.querySelectorAll("article details")].map(group => ({
  group,
  rows: [...group.querySelectorAll("li")],
  initiallyOpen: group.open
}));
const total = groups.reduce((sum, group) => sum + group.rows.length, 0);
search.hidden = false;

function filterPages() {
  const query = field.value.trim().toLocaleLowerCase();
  let matches = 0;
  for (const { group, rows, initiallyOpen } of groups) {
    let count = 0;
    for (const row of rows) {
      const visible = !query || row.textContent.toLocaleLowerCase().includes(query);
      row.hidden = !visible;
      if (visible) count += 1;
    }
    group.hidden = !count;
    group.open = query ? Boolean(count) : initiallyOpen;
    matches += count;
  }
  status.textContent = matches + " / " + total;
}
field.addEventListener("input", filterPages);
filterPages();
