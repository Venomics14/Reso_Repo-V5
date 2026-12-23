// Reso Repo V5: the Resources page from the Solaris hub, on its own. No sign-in and no emails: the list is the hub's
// resources (data/resources.json) plus whatever is in the Reso Repo Google Sheet, and new resources are added to
// that sheet through its Apps Script (google-apps-script.js in Reso_Repo-V4), the same way V4 adds them.
import {day, h, host, icon, normalizeUrl, safeHref, toast} from "./ui.js?v=2";
import {judge} from "./autofill.js?v=2";
import {nameFromHost, readViaReader} from "./reader.js?v=2";

export const CATEGORIES = ["AI Tools", "Design", "Typography", "Assets", "Productivity", "Strategy & Research", "Inspiration", "Techniques", "Other"];
// The Reso Repo Google Sheet's Apps Script web app: lists the sheet (getResources), checks a link (checkUrl), adds a row (POST).
const SHEET_URL = "https://script.google.com/macros/s/AKfycbzqVcKdPIeROK9fqh_gWYchJgSKxo5zcyAtEEeumJmB4sdCP1CSWfcsszQmv0LIoEUC/exec";
const TOP_TAGS = matchMedia("(max-width: 640px)").matches ? 10 : 18;  // the most used tags; the rest behind "All tags"

const $ = id => document.getElementById(id);
const urlKey = url => String(url || "").trim().replace(/\/+$/, "").toLowerCase();
const tagKey = t => String(t || "").trim().replace(/^#+/, "").toLowerCase();
const cleanTag = t => String(t || "").trim().replace(/^#+/, "").replace(/\s+/g, " ").slice(0, 30);
const byTag = (a, b) => cleanTag(a).localeCompare(cleanTag(b), undefined, {sensitivity: "base"});  // hashtags read A–Z everywhere
const today = () => new Date().toLocaleDateString("en-CA");  // YYYY-MM-DD, by the visitor's own clock

let items = [];
const activeTags = new Set();
let showAllTags = false;

async function start() {
  $("cat").replaceChildren(h("option", {value: ""}, "All categories"), ...CATEGORIES.map(c => h("option", {value: c}, c)));
  $("f-cat").replaceChildren(...CATEGORIES.map(c => h("option", {value: c}, c)));
  await load();
}

// The hub's resources first, then anything in the Google Sheet whose link isn't already listed.
async function load() {
  const [saved, sheet] = await Promise.all([
    fetch("data/resources.json").then(r => r.json()),
    fetch(`${SHEET_URL}?action=getResources`, {signal: AbortSignal.timeout(20000)}).then(r => r.json()).catch(() => null),
  ]);
  const list = saved.map(r => ({...r, tags: (r.tags || []).map(cleanTag).filter(Boolean)}));
  const seen = new Set(list.map(r => urlKey(r.url)));
  for (const r of sheet?.resources || []) {
    const url = normalizeUrl(r.url);
    if (!r.name || !url || seen.has(urlKey(url))) continue;
    seen.add(urlKey(url));
    const rating = Math.round(Number(r.rating));
    list.push({
      name: String(r.name).slice(0, 80), url,
      category: CATEGORIES.includes(r.category) ? r.category : "Other",
      subcategory: r.subcategory || "", description: r.description || "", notes: r.notes || "",
      tags: (r.tags || []).map(cleanTag).filter(Boolean).slice(0, 5),
      rating: rating >= 1 && rating <= 5 ? rating : null,
      date: /^\d{4}-\d{2}-\d{2}$/.test(r.date || "") ? r.date : "",
    });
  }
  items = list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));  // newest first; undated ones last
  if (!sheet) toast("Couldn't reach the Google Sheet, so only the saved resources are shown.", true);
  render();
}

// ── Browse ──
function tagCounts() {
  const counts = new Map();
  for (const r of items) for (const t of r.tags || []) {
    const k = tagKey(t);
    if (!counts.has(k)) counts.set(k, {label: cleanTag(t), n: 0});
    counts.get(k).n++;
  }
  return [...counts.entries()].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
}

function render() {
  const all = tagCounts();
  // Folded, the bar keeps the most used tags (and any picked); either way they read A–Z.
  const visible = [...(showAllTags ? all : all.filter(([k], i) => i < TOP_TAGS || activeTags.has(k)))]
    .sort((a, b) => byTag(a[1].label, b[1].label));
  $("tags").replaceChildren(...visible.map(([k, {label, n}]) =>
      h("button", {class: "tag", "aria-pressed": String(activeTags.has(k)), onclick: () => toggleTag(k)}, `#${label}`, h("span", {class: "n"}, n))),
    ...(all.length > TOP_TAGS ? [h("button", {class: "btn-link", style: "font-size:13px", onclick: () => { showAllTags = !showAllTags; render(); }},
      showAllTags ? "Fewer tags" : `All ${all.length} tags`)] : []));  // replaceChildren() would write a missing button as "null"
  if (!all.length) $("tags").replaceChildren(h("span", {class: "hint"}, "Tags appear here as resources are added."));
  $("clear-tags").hidden = !activeTags.size;

  const q = $("q").value.trim().toLowerCase().replace(/^#/, "");
  const cat = $("cat").value;
  const shown = items.filter(r => (!cat || r.category === cat)
    && (!activeTags.size || (r.tags || []).some(t => activeTags.has(tagKey(t))))
    && (!q || [r.name, r.description, r.subcategory, r.notes, r.category, host(r.url), ...(r.tags || [])].some(v => String(v || "").toLowerCase().includes(q))));
  const sort = $("sort").value;
  if (sort === "rating") shown.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else if (sort === "az") shown.sort((a, b) => a.name.localeCompare(b.name, undefined, {sensitivity: "base"}));

  const filtered = shown.length !== items.length;
  $("count").textContent = filtered ? `${shown.length} of ${items.length} resources` : `${items.length} resource${items.length === 1 ? "" : "s"}`;
  if (!items.length) {
    return $("grid").replaceChildren(h("div", {class: "card empty", style: "grid-column:1/-1"},
      h("b", {}, "No resources yet"), "Add the first one."));
  }
  if (!shown.length) {
    return $("grid").replaceChildren(h("div", {class: "card empty", style: "grid-column:1/-1"},
      h("b", {}, "Nothing matches"), "Try another word, category or hashtag."));
  }
  $("grid").replaceChildren(...shown.map(card));
}

function toggleTag(k) {
  if (activeTags.has(k)) activeTags.delete(k); else activeTags.add(k);
  render();
}

function stars(n) {
  const wrap = h("span", {class: "stars", title: n ? `Rated ${n} of 5` : "Not rated"});
  for (let i = 1; i <= 5; i++) {
    const s = icon("i-star");
    if (i <= (n || 0)) s.classList.add("on");
    wrap.append(s);
  }
  wrap.append(h("span", {class: "sr-only"}, n ? `Rated ${n} of 5` : "Not rated"));
  return wrap;
}

function card(r) {
  const href = safeHref(r.url);
  return h("article", {class: "card res"},
    h("div", {class: "res-top"},
      h("div", {class: "mono", "aria-hidden": "true"}, (r.name.match(/[a-z0-9]/i) || ["·"])[0]),
      h("div", {class: "res-id"},
        href ? h("a", {class: "res-name", href, target: "_blank", rel: "noopener noreferrer"}, h("span", {}, r.name), icon("i-ext"))
          : h("span", {class: "res-name"}, h("span", {}, r.name)),
        h("div", {class: "res-host"}, host(r.url))),
      stars(r.rating)),
    r.description ? h("p", {class: "res-desc"}, r.description) : null,
    r.notes ? h("p", {class: "res-tip"}, `Tip: ${r.notes}`) : null,
    r.tags?.length ? h("div", {class: "res-tags"}, [...r.tags].sort(byTag).map(t => h("button", {class: activeTags.has(tagKey(t)) ? "on" : "",
      onclick: () => toggleTag(tagKey(t))}, `#${cleanTag(t)}`))) : null,
    h("div", {class: "res-foot"},
      h("span", {class: "cat"}, [r.category, r.subcategory].filter(Boolean).join(" · ")),
      r.date ? h("span", {class: "by"}, day(`${r.date}T12:00:00`).replace(/ \d{4}$/, "")) : null));
}

$("q").addEventListener("input", render);
$("cat").addEventListener("change", render);
$("sort").addEventListener("change", render);
$("clear-tags").addEventListener("click", () => { activeTags.clear(); render(); });

// ── Add ──
const dlg = $("dlg");
let tags = [];
let found = [];  // hashtags the link suggested, offered first when they couldn't be filled in

function drawTags() {
  const input = $("f-tag");
  const typing = document.activeElement === input;
  tags.sort(byTag);  // each new tag takes its A–Z place, and the resource is saved that way
  // Swap the chips only. Taking the field out and putting it back would drop its focus on every letter typed.
  $("tag-box").querySelectorAll(".chip").forEach(c => c.remove());
  input.before(...tags.map((t, i) => h("span", {class: "chip"}, `#${t}`,
    h("button", {type: "button", "aria-label": `Remove ${t}`, onclick: () => { tags.splice(i, 1); drawTags(); input.focus(); }}, icon("i-x")))));
  input.hidden = tags.length >= 5;
  if (typing && !input.hidden && document.activeElement !== input) input.focus();  // whatever the browser, keep the cursor
  drawSuggestions();
}

// The tags already in use that match what's typed. Typing only redraws these, never the box being typed in.
function drawSuggestions() {
  const input = $("f-tag");
  const typed = tagKey(input.value);
  const have = new Set(tags.map(tagKey));
  const mine = found.map(t => [tagKey(t), {label: t}]);  // what the link suggested comes first
  const suggestions = [...mine, ...tagCounts().filter(([k]) => !mine.some(([m]) => m === k))]
    .filter(([k]) => !have.has(k) && (!typed || k.includes(typed))).slice(0, 12);
  $("suggest").replaceChildren(...(tags.length >= 5 ? [] : suggestions.map(([k, {label}]) =>
    h("button", {type: "button", class: "tag", onclick: () => addTag(label)}, `#${label}`))));
  $("tags-full").textContent = tags.length >= 5 ? "That's 5 hashtags, the most a resource can have. Remove one to add another." : "";
}

function addTag(raw) {
  const t = cleanTag(raw);
  if (!t || tags.length >= 5) return;
  if (tags.some(x => tagKey(x) === tagKey(t))) { $("f-tag").value = ""; return drawTags(); }  // already there: clear the field
  tags.push(t);
  $("f-tag").value = "";
  drawTags();
  $("f-tag").focus();
}

$("f-tag").addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag($("f-tag").value); }
  else if (e.key === "Backspace" && !$("f-tag").value && tags.length) { tags.pop(); drawTags(); }
});
$("f-tag").addEventListener("input", () => {
  if ($("f-tag").value.includes(",")) $("f-tag").value.split(",").forEach(addTag);
  else drawSuggestions();
});
$("tag-box").addEventListener("click", e => { if (e.target === $("tag-box")) $("f-tag").focus(); });
$("f-desc").addEventListener("input", () => { $("desc-count").textContent = `${$("f-desc").value.length} / 500`; });

// Warn straight away if the link is already listed.
function duplicateOf(url) {
  const k = urlKey(normalizeUrl(url));
  return k ? items.find(r => urlKey(r.url) === k) : null;
}
function checkUrl() {
  const note = $("url-note");
  const raw = $("f-url").value.trim();
  if (!raw) { note.textContent = ""; note.className = "url-note"; return false; }
  const dup = duplicateOf(raw);
  note.textContent = dup ? `Already in Resources: "${dup.name}"${dup.date ? `, added on ${day(`${dup.date}T12:00:00`)}` : ""}.`
    : normalizeUrl(raw) ? "New to Resources." : "";
  note.className = `url-note ${dup ? "dup" : "ok"}`;
  return !dup && /^https?:/.test(normalizeUrl(raw));
}
$("f-url").addEventListener("input", () => { checkUrl(); fillSoon(); });

// ── Fill the form from the link. A free page reader (reader.js) reads the site from the browser, and the model in
// autofill.js (no AI) works out the hashtags, category, sub-category and a suggested rating. Only empty fields are
// filled, so nothing typed by hand is ever replaced; the rating is a suggestion to confirm.
let filledFrom = "", fillTimer = 0, fillRun = 0;
let auto = {};  // what the last link filled in, so a different link can replace it
const touched = new Set();  // fields changed by hand since the dialog opened
for (const id of ["f-name", "f-cat", "f-sub", "f-desc"]) $(id).addEventListener("input", () => touched.add(id));
$("f-cat").addEventListener("change", () => touched.add("f-cat"));
dlg.addEventListener("change", e => { if (e.target.name === "rating") { touched.add("rating"); $("rate-why").textContent = ""; } });

function fillSoon() {
  clearTimeout(fillTimer);
  fillTimer = setTimeout(fillFromLink, 600);  // once they stop typing; a paste fills almost at once
}
$("f-url").addEventListener("paste", () => { filledFrom = ""; clearTimeout(fillTimer); fillTimer = setTimeout(fillFromLink, 50); });
$("f-url").addEventListener("blur", () => { clearTimeout(fillTimer); fillFromLink(); });

const glow = el => { el.classList.remove("filled"); void el.offsetWidth; el.classList.add("filled"); };
// The spelling a tag already has when it's in use ("ui ux" → "Ui / UX").
const teamSpelling = t => { const k = tagKey(t).replace(/[^a-z0-9]/g, ""); return tagCounts().find(([key]) => key.replace(/[^a-z0-9]/g, "") === k)?.[1].label || t; };

// Takes back what the last link filled in, leaving anything changed by hand since.
function clearAuto() {
  for (const id of ["f-name", "f-sub", "f-desc"]) if (auto[id] && !touched.has(id) && $(id).value === auto[id]) $(id).value = "";
  if (auto.cat && !touched.has("f-cat")) $("f-cat").value = $("cat").value || "Design";
  if (auto.tags && auto.tags === tags.join("|")) tags = [];
  const rated = dlg.querySelector("input[name=rating]:checked");
  if (auto.rating && rated && !touched.has("rating")) { rated.checked = false; $("rate-why").textContent = ""; }
  auto = {};
  found = [];
  drawTags();
}

async function fillFromLink() {
  if (!dlg.open || !checkUrl()) return;
  const url = normalizeUrl($("f-url").value);
  if (urlKey(url) === filledFrom) return;
  filledFrom = urlKey(url);
  clearAuto();
  const run = ++fillRun;
  const note = $("url-note");
  note.className = "url-note busy";
  note.replaceChildren(h("span", {class: "spin", "aria-hidden": "true"}), "New to Resources. Reading the site and filling in the details…");

  let info;
  try { info = await readViaReader(url); } catch (e) { info = {unreadable: e.message}; }
  if (run !== fillRun || !dlg.open || urlKey(normalizeUrl($("f-url").value)) !== filledFrom) return;  // the link changed meanwhile

  const done = [];
  const put = (id, value, label) => {
    const el = $(id);
    if (!value || touched.has(id) || el.value.trim()) return;
    el.value = value; auto[id] = value; glow(el); done.push(label);
  };
  const setCat = cat => {
    if (!cat || touched.has("f-cat") || $("f-cat").value === cat) return;
    $("f-cat").value = cat; auto.cat = cat; glow($("f-cat")); done.push("category");
  };
  const setTags = list => {
    found = list.map(teamSpelling).filter((t, i, a) => a.findIndex(x => tagKey(x) === tagKey(t)) === i).slice(0, 5);
    // Not while a hashtag is being typed: five found ones would fill the box and hide the field mid-word.
    // They're offered under the box instead.
    if (tags.length || !found.length || $("f-tag").value.trim() || document.activeElement === $("f-tag")) return drawSuggestions();
    tags = [...found];
    drawTags(); auto.tags = tags.join("|"); done.push(`${tags.length} hashtag${tags.length === 1 ? "" : "s"}`);
  };
  if (!info.unreadable) {
    const verdict = judge(info);
    put("f-name", info.name, "name");
    put("f-desc", info.description, "description");
    setCat(verdict.category);
    // The wording a sub-category already has when it's in use ("Stock images", not "stock images").
    const sub = verdict.subcategory && (items.find(r => (r.subcategory || "").toLowerCase() === verdict.subcategory.toLowerCase())?.subcategory || verdict.subcategory);
    put("f-sub", sub, "sub-category");
    setTags(verdict.tags);
    if (verdict.rating && !touched.has("rating") && !dlg.querySelector("input[name=rating]:checked")) {
      dlg.querySelector(`input[name=rating][value="${verdict.rating}"]`).checked = true;
      auto.rating = true;
      glow(dlg.querySelector(".rate"));
      $("rate-why").textContent = `Suggested ${verdict.rating}/5. ${verdict.reason} Change it if you disagree.`;
      done.push("a suggested rating");
    }
  } else {
    put("f-name", nameFromHost(url), "name");  // the address still gives a name to start from
  }
  $("desc-count").textContent = `${$("f-desc").value.length} / 500`;

  if (info.unreadable) {
    note.className = "url-note busy";
    note.replaceChildren(`New to Resources. Couldn't read this site: ${info.unreadable.replace(/\.$/, "")}. Fill it in yourself, or `,
      h("button", {type: "button", class: "btn-link", onclick: () => { filledFrom = ""; fillFromLink(); }}, "try again"), ".");
    return;
  }
  // What's left to do, so the form never says it's ready when it isn't.
  const short = 3 - tags.length;
  const todo = [
    !$("f-desc").value.trim() && "The site doesn't describe itself, so add a description.",
    short > 0 && (found.some(t => !tags.includes(t)) ? "The hashtags it found are under the box: pick the ones that fit."
      : `Add ${tags.length ? `${short} more` : "3"} hashtag${short === 1 ? "" : "s"}.`),
  ].filter(Boolean);
  note.className = `url-note ${done.length ? "ok" : "busy"}`;
  note.textContent = `New to Resources. ${done.length ? `Filled in the ${list(done)}. ` : ""}${todo.join(" ") || "Check them before saving."}`;
}
const list = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;

function openDialog() {
  $("dlg-form").reset();
  touched.clear();
  filledFrom = "";
  auto = {};
  found = [];
  fillRun++;
  for (const el of dlg.querySelectorAll(".filled")) el.classList.remove("filled");
  $("rate-why").textContent = "";
  $("f-cat").value = $("cat").value || "Design";
  tags = [];
  $("desc-count").textContent = "0 / 500";
  $("dlg-err").textContent = "";
  checkUrl();
  drawTags();
  dlg.showModal();
  $("f-url").focus();  // adding starts with the link, which fills in the rest
}
$("add").addEventListener("click", () => openDialog());
$("dlg-cancel").addEventListener("click", () => dlg.close());

$("dlg-form").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("dlg-err");
  if ($("f-tag").value.trim()) addTag($("f-tag").value);
  const url = normalizeUrl($("f-url").value);
  const rating = Number(dlg.querySelector("input[name=rating]:checked")?.value) || null;
  const row = {name: $("f-name").value.trim(), url, category: $("f-cat").value, subcategory: $("f-sub").value.trim(),
    description: $("f-desc").value.trim(), tags: [...tags], rating, notes: $("f-notes").value.trim(), date: today()};
  const problem = !row.name ? "Give it a name."
    : !url ? "Add the link, like https://figma.com."
    : duplicateOf(url) ? "That link is already in Resources."
    : !row.description ? "Add a sentence on what it is and why it's useful."
    : tags.length < 3 ? "Add at least 3 hashtags so it can be found."
    : !rating ? "Rate how useful it is, 1 to 5." : "";
  if (problem) { err.textContent = problem; return; }

  const save = $("dlg-save");
  save.disabled = true;
  save.replaceChildren(h("span", {class: "spin"}), "Saving…");
  try {
    // The sheet may hold a link this page hasn't loaded yet.
    const check = await fetch(`${SHEET_URL}?action=checkUrl&url=${encodeURIComponent(urlKey(url))}`).then(r => r.json()).catch(() => ({}));
    if (check.duplicate) { err.textContent = `That link is already in the Google Sheet as "${check.name}".`; return; }
    // The script takes the row as JSON. The browser can't read its answer from another site, so a sent row counts as saved.
    await fetch(SHEET_URL, {method: "POST", mode: "no-cors", headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify({name: row.name, category: row.category, subcategory: row.subcategory, description: row.description, url: row.url,
        ...Object.fromEntries(row.tags.map((t, i) => [`tag${i + 1}`, t])), contributor: "", date: row.date, rating: row.rating, notes: row.notes})});
    items.unshift(row);
    dlg.close();
    toast("Added to Resources");
    render();
  } catch (e2) {
    err.textContent = `Couldn't reach the Google Sheet: ${e2.message}. Try again in a moment.`;
  } finally {
    save.disabled = false;
    save.textContent = "Save";
  }
});

start().catch(e => toast(e.message, true));
