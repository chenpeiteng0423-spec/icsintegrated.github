"use strict";
const form = document.querySelector("#rfq-form");
const parts = document.querySelector("#parts");
const bom = document.querySelector("#bom");
const send = document.querySelector("#submit-quote");
const statusText = document.querySelector("#quote-status");
const copy = document.querySelector("#copy-draft");
const value = id => document.getElementById(id).value.trim();
let onlineInbox = false;
let requestId;
parts.value = (new URLSearchParams(location.search).get("part") || "").trim().slice(0, 240);
form.hidden = false;

function draftBody() {
  return ["Hello NeoChip,", "", "Please quote the following components:", parts.value.trim(), "",
    value("notes"), "Name: " + value("name"), value("company") && "Company: " + value("company")]
    .filter(line => line !== false).join("\r\n");
}
copy.addEventListener("click", async () => {
  if (!form.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(draftBody());
    statusText.textContent = "Copied. Paste this text into an email to linwei@neochiphk.com.";
  } catch {
    statusText.textContent = draftBody();
    statusText.focus();
  }
});

function configureInbox() {
  if (!document.querySelector('meta[name="neochip-inbox"][content="enabled"]') || !crypto.randomUUID) return;
  onlineInbox = true;
  requestId = crypto.randomUUID();
  document.querySelector("#email-field").hidden = false;
  document.querySelector("#bom-field").hidden = false;
  document.querySelector("#email").required = true;
  parts.required = false;
  document.querySelector("#delivery-help").textContent =
    "Enter your part numbers and quantities, or attach a BOM. Submitting saves your request in the sales inbox and returns a reference number.";
  send.textContent = "Submit quote request";
  copy.hidden = true;
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!value("name")) {
    document.querySelector("#name").value = "";
    form.reportValidity();
    return;
  }
  const file = bom.files[0];
  if (!parts.value.trim() && !(onlineInbox && file)) {
    statusText.textContent = "Enter your part numbers and quantities" + (onlineInbox ? " or attach a BOM." : ".");
    parts.focus();
    return;
  }
  if (!onlineInbox) {
    const uri = "mailto:linwei@neochiphk.com?subject=Component%20quote%20request&body=" + encodeURIComponent(draftBody());
    if (uri.length > 1800) {
      statusText.textContent = "For a long list, use Copy request text and paste it into your email.";
      copy.focus();
      return;
    }
    location.href = uri;
    return;
  }
  if (file && file.size > 5 * 1024 * 1024) {
    statusText.textContent = "Please choose a file of up to 5 MB.";
    return;
  }
  const data = new FormData();
  data.set("request_id", requestId);
  for (const key of ["name", "email", "company", "parts", "notes"]) data.set(key, value(key));
  if (file) data.set("bom", file);
  send.disabled = true;
  statusText.textContent = "Submitting…";
  try {
    const response = await fetch("api/rfq", {method: "POST", body: data});
    const result = await response.json();
    if (!response.ok || !result.receipt) throw Error(result.error || "The request could not be saved.");
    form.hidden = true;
    statusText.textContent = "Request saved. Your reference is " + result.receipt + ".";
    statusText.focus();
  } catch (error) {
    statusText.textContent = error.message + " You can retry or email the sales team.";
  } finally {
    send.disabled = false;
  }
});
configureInbox();
