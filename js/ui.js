// Small helpers the page shares, as the Solaris hub writes them (web/solaris.js), without its sign-in.

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k instanceof Node ? k : document.createTextNode(k));
  return el;
}

// An icon from the page's SVG sprite, with an optional label for screen readers.
export function icon(id, label) {
  const NS = "http://www.w3.org/2000/svg";
  const el = document.createElementNS(NS, "svg");
  const use = document.createElementNS(NS, "use");
  use.setAttribute("href", `#${id}`);
  el.setAttribute("aria-hidden", "true");
  el.append(use);
  return label ? [el, h("span", {class: "sr-only"}, label)] : el;
}

export function toast(msg, bad = false) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(t._t); t._t = setTimeout(() => t.className = "toast", bad ? 6000 : 2500);
}

export const host = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
export const safeHref = url => /^(https?:|mailto:)/i.test(url || "") ? url : null;
export const day = iso => new Date(iso).toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"}).replace("Sept", "Sep");

// A web address typed any old way ("canva.com/x", "hello@x.com") as a proper link, or "" if it isn't one.
export function normalizeUrl(raw) {
  let v = String(raw || "").trim();
  if (!v) return "";
  if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(v)) v = `mailto:${v}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    return ["http:", "https:", "mailto:"].includes(u.protocol) ? u.href : "";
  } catch { return ""; }
}
