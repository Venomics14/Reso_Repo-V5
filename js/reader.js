// Reads a site through Jina Reader (r.jina.ai), a free public page reader that needs no key. Used from the browser
// when the hub's server can't read a site itself: some sites refuse server visits, others build their page with
// JavaScript. The reader opens the page like a visitor and returns its text; the reader refuses server-side calls,
// so this runs from the teammate's own browser. No AI: it only reads the page.

export async function readViaReader(url) {
  const res = await fetch(`https://r.jina.ai/${url}`, {headers: {Accept: "text/plain"}, signal: AbortSignal.timeout(20000)});
  if (!res.ok) throw new Error(`the page reader answered ${res.status}`);
  return parseReader(await res.text(), url);
}

const plain = line => line.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/[#*_>`|]+/g, " ").replace(/\s+/g, " ").trim();
const sentence = line => (line.match(/[A-Z0-9][^.!?]{38,300}[.!?]/) || [""])[0];
const GENERIC = /^(home|homepage|home page|welcome|index)$/i;

// "Title: …", "URL Source: …", then "Markdown Content:" and the page (or just the page's text).
export function parseReader(raw, url) {
  raw = String(raw || "").slice(0, 80000);
  const title = ((raw.match(/^Title:\s*(.*)$/m) || [])[1] || "").trim();
  const lines = (/Markdown Content:/i.test(raw) ? raw.replace(/^[\s\S]*?Markdown Content:\s*/i, "") : raw).split("\n");
  const seen = new Set();
  const kept = lines.map(plain).filter(l => { const k = l.toLowerCase(); if (!l || seen.has(k)) return false; seen.add(k); return true; });
  const text = kept.join(". ").slice(0, 12000);
  if (!title && text.length < 50) throw new Error("the page reader found nothing on the page");
  const host = new URL(url).hostname.replace(/^www\./, "");
  const hostWord = host.split(".")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
  const parts = title.split(/\s+[|·•–—-]\s+|:\s+/).map(p => p.trim()).filter(p => p && !GENERIC.test(p));
  const name = parts.find(p => p.toLowerCase().replace(/[^a-z0-9]/g, "") === hostWord)
    || parts.find(p => p.toLowerCase().replace(/[^a-z0-9]/g, "").includes(hostWord)) || parts[0]
    || hostWord.charAt(0).toUpperCase() + hostWord.slice(1);
  // The first real sentence on the page (not a heading or a menu) stands in for the site's own description.
  const description = lines.filter(l => !/^\s*#/.test(l)).map(l => sentence(plain(l))).find(Boolean) || sentence(text);
  return {name: name.slice(0, 80), title, description: description.slice(0, 500), keywords: [], h1: "", text, finalUrl: url, pagesRead: 1, via: "reader"};
}
