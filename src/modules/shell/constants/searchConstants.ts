/**
 * Google Programmable Search Engine (CSE) — an **external embed**, kept
 * exactly as the legacy site had it. The script is loaded once by
 * `GoogleSearch`; the search box itself is rendered by Google inside the
 * `<div class="gcse-search">`. The `cx` engine id was never verified
 * against the live service (review §7, open item) — if search shows
 * nothing, the engine id is the first thing to check.
 */
export const GOOGLE_CSE_ID = 'f129e23f8c268438e';
export const GOOGLE_CSE_SCRIPT_ID = 'google-cse-script';
export const GOOGLE_CSE_SCRIPT_SRC = `https://cse.google.com/cse.js?cx=${GOOGLE_CSE_ID}`;
