// Reads a site through Jina Reader (r.jina.ai), a free public page reader that needs no key. The reader opens the page
// like a visitor and returns what the site says about itself (its own title and description) and the page's text.
// Some sites turn readers away. The well-known ones are then looked up in Wikidata, the free public database, by
// their official address. No AI: it only reads.

export async function readViaReader(url) {
  let page = null, problem = "";
  try { page = parseReader(await askReader(url), url); } catch (e) { problem = e.message; }
  if (page) return page;
  const known = await lookUp(url).catch(() => null);
  if (known) return known;
  throw new Error(problem || "the page reader found nothing on the page");
}

async function askReader(url, again = true) {
  let res;
  try {
    res = await fetch(`https://r.jina.ai/${url}`, {headers: {Accept: "application/json"}, signal: AbortSignal.timeout(25000)});
  } catch (e) {
    throw new Error(e.name === "TimeoutError" ? "the site took too long to answer" : "the page reader couldn't be reached");
  }
  if (res.status === 429) throw new Error("the free page reader is busy, try again in a minute");
  if (res.status >= 500 && again) { await new Promise(r => setTimeout(r, 1200)); return askReader(url, false); }
  if (!res.ok) throw new Error(res.status === 422 || res.status === 400 ? "the page reader couldn't open that address" : `the page reader answered ${res.status}`);
  return (await res.json()).data || {};
}

const plain = line => line.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/[#*_>`|]+/g, " ").replace(/\s+/g, " ").trim();
const sentence = line => (line.match(/[A-Z0-9][^.!?]{38,300}[.!?]/) || [""])[0];
const tidy = s => String(s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
const GENERIC = /^(home|homepage|home page|welcome|index)$/i;
// Pages shown to robots instead of the site, and the cookie notices many sites put before their own words.
const WALL = /not a robot|you are (a )?human|you're (a )?human|enable javascript|javascript is (disabled|required)|checking your browser|verify(ing)? you|security check|access denied|request blocked|unusual traffic|captcha/i;
const WALL_TITLE = /^(just a moment|attention required|access denied|forbidden|403|404|error|page not found|not found|are you a robot|security check|robot check|blocked)\b/i;
const NOTICE = /cookie|consent|gdpr|storage duration|indexeddb|local ?storage|privacy (policy|notice|preference)|browser (is )?(not supported|out of date)/i;

export const siteHost = url => new URL(url).hostname.replace(/^www\./, "");
// "https://www.ui-colors.app/" → "Ui Colors", for when the site gives no name of its own.
export const nameFromHost = url => siteHost(url).split(".")[0].split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

// Jina's answer: {title, description, content, metadata, warning}. Throws when it isn't really the site.
export function parseReader(data, url) {
  const meta = data.metadata || {};
  const title = tidy(data.title || meta["og:title"] || meta["twitter:title"]);
  const content = String(data.content || "").slice(0, 80000);
  const lines = content.split("\n");
  const seen = new Set();
  const kept = lines.map(plain).filter(l => { const k = l.toLowerCase(); if (!l || seen.has(k) || NOTICE.test(l)) return false; seen.add(k); return true; });
  const text = kept.join(". ").slice(0, 12000);
  const own = tidy(data.description || meta.description || meta["og:description"] || meta["twitter:description"]);

  if (/error (4\d\d|5\d\d)/i.test(data.warning || "") && !own) throw new Error("the site doesn't let page readers in");
  if (WALL_TITLE.test(title) || (text.length < 1500 && !own && WALL.test(content))) throw new Error("the site doesn't let page readers in");
  if (!title && !own && text.length < 50) throw new Error("the page reader found nothing on the page");

  const hostWord = siteHost(url).split(".")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
  const squash = p => p.toLowerCase().replace(/[^a-z0-9]/g, "");
  const parts = [tidy(meta["og:site_name"]), ...title.split(/\s+[|·•–—-]\s+|:\s+/).map(p => p.trim())].filter(p => p && !GENERIC.test(p));
  const name = parts.find(p => squash(p) === hostWord) || parts.find(p => squash(p).includes(hostWord) && p.length <= 40)
    || parts.find(p => p.length <= 40) || nameFromHost(url);
  // The site's own description; without one, the first real sentence on the page (not a heading, menu or cookie notice).
  const description = own || lines.filter(l => !/^\s*#/.test(l) && !NOTICE.test(l)).map(l => sentence(plain(l))).find(Boolean) || sentence(text);
  const h1 = plain((lines.find(l => /^#\s+\S/.test(l)) || ""));
  const keywords = tidy(meta.keywords).split(",").map(k => k.trim()).filter(Boolean).slice(0, 20);
  return {name: name.slice(0, 80), title, description: description.slice(0, 500), keywords, h1, text, finalUrl: url, pagesRead: 1, via: "reader"};
}

// A well-known site by its official address (Wikidata's "official website"), when the site itself can't be read.
async function lookUp(url) {
  const u = new URL(url);
  if (u.pathname !== "/" && u.pathname !== "") return null;  // a page inside a site isn't the site
  const host = siteHost(url);
  if (!/^[a-z0-9.-]+$/i.test(host)) return null;
  const forms = ["https://", "https://www.", "http://", "http://www."].flatMap(p => [`<${p}${host}>`, `<${p}${host}/>`]).join(" ");
  const query = `SELECT ?itemLabel ?itemDescription ?links WHERE { VALUES ?u { ${forms} } ?item wdt:P856 ?u; wikibase:sitelinks ?links.
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". } } ORDER BY DESC(?links) LIMIT 1`;
  const res = await fetch(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`, {signal: AbortSignal.timeout(9000)});
  const hit = res.ok ? (await res.json()).results.bindings[0] : null;
  const name = hit?.itemLabel?.value || "", about = hit?.itemDescription?.value || "";
  if (!name || !about || /^Q\d+$/.test(name)) return null;
  const description = `${about.charAt(0).toUpperCase()}${about.slice(1)}.`;
  return {name: name.slice(0, 80), title: name, description, keywords: [], h1: "", text: description, finalUrl: url, pagesRead: 1, via: "wikidata"};
}
