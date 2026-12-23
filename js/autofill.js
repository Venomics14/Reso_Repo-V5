// Resources → Add: the studio's own little model (no AI). It knows what kinds of tools a creative agency uses,
// spots which of them a website is from its own pages, and from that decides the hashtags, category,
// sub-category and how useful it is to Solaris Studios, with a one-line reason.
//
// To teach it something new, add a line to SKILLS: the hashtag, the words that give it away, where it's filed,
// and how useful that kind of tool is to the studio (1 to 5).

export const CATEGORIES = ["AI Tools", "Design", "Typography", "Assets", "Productivity", "Strategy & Research", "Inspiration", "Techniques", "Other"];

// tag: the hashtag · words: phrases that give it away · cat / sub: where it's filed · use: how useful to the studio (1–5)
export const SKILLS = [
  // Type
  {tag: "Fonts", words: ["font", "typeface", "type foundry", "foundry", "glyph", "variable font", "font family", "webfont"], cat: "Typography", sub: "Fonts", use: 5},
  {tag: "Font Pairing", words: ["font pairing", "font pair", "pair fonts", "type pairing", "font combination"], cat: "Typography", sub: "Font pairing", use: 4},
  {tag: "Lettering", words: ["lettering", "calligraphy", "hand lettering", "custom type"], cat: "Typography", sub: "Lettering", use: 3},
  // Brand
  {tag: "Logo Design", words: ["logo maker", "logo design", "logo generator", "logomark", "wordmark", "brand mark", "create a logo", "design a logo", "logo designer"], cat: "Design", sub: "Logo design", use: 5},
  {tag: "Brand Guidelines", words: ["brand guideline", "brand book", "style guide", "brand identity", "brand system", "brand kit"], cat: "Design", sub: "Brand identity", use: 5},
  {tag: "Colour Palettes", words: ["color palette", "colour palette", "palette generator", "color scheme", "colour scheme", "gradient", "color picker", "colour picker"], cat: "Design", sub: "Colour", use: 4},
  // Design
  {tag: "UI Design", words: ["ui design", "user interface", "ui kit", "design system", "component", "app design", "dashboard design"], cat: "Design", sub: "UI design", use: 5},
  {tag: "Wireframes", words: ["wireframe", "wireframing", "low fidelity", "lo fi", "sketch layout", "ascii"], cat: "Design", sub: "Wireframing", use: 4},
  {tag: "Prototyping", words: ["prototype", "prototyping", "user flow", "clickable", "interactive prototype"], cat: "Design", sub: "Prototyping", use: 4},
  {tag: "Web Design", words: ["website builder", "landing page", "web design", "no code", "nocode", "webflow", "framer", "build a website", "create a website", "make a website", "free website", "site builder", "responsive"], cat: "Design", sub: "Web design", use: 5},
  {tag: "Ecommerce", words: ["ecommerce", "e commerce", "online store", "shopify", "storefront", "checkout", "product page"], cat: "Design", sub: "Ecommerce", use: 4},
  {tag: "Motion Design", words: ["animation", "animate", "motion", "lottie", "transition", "keyframe", "motion graphic"], cat: "Design", sub: "Motion", use: 4},
  {tag: "WebGL", words: ["webgl", "shader", "three js", "threejs", "interactive effect", "3d web"], cat: "Design", sub: "WebGL / Motion", use: 4},
  {tag: "3D", words: ["3d", "blender", "3d model", "render", "rendering", "spline"], cat: "Design", sub: "3D", use: 3},
  {tag: "Illustration", words: ["illustration", "illustrator", "vector art", "drawing", "hand drawn"], cat: "Assets", sub: "Illustrations", use: 4},
  {tag: "Icons", words: ["icon", "iconography", "svg icon", "icon set", "icon pack"], cat: "Assets", sub: "Icons", use: 4},
  {tag: "Mockups", words: ["mockup", "mock up", "device mockup", "product mockup", "packaging mockup", "scene creator"], cat: "Assets", sub: "Mockups", use: 5},
  {tag: "Templates", words: ["template", "preset", "starter kit", "theme"], cat: "Assets", sub: "Templates", use: 3},
  {tag: "Stock Photos", words: ["stock photo", "royalty free", "free photo", "free image", "photography", "high resolution photo", "stock image"], cat: "Assets", sub: "Stock images", use: 4},
  {tag: "Stock Video", words: ["stock video", "footage", "b roll", "video clip", "stock footage"], cat: "Assets", sub: "Stock video", use: 3},
  {tag: "Textures", words: ["texture", "seamless pattern", "pattern pack", "grain", "noise texture", "paper texture", "overlay"], cat: "Assets", sub: "Textures", use: 3},
  {tag: "Music & SFX", words: ["royalty free music", "sound effect", "sfx", "music library", "audio track"], cat: "Assets", sub: "Audio", use: 3},
  // AI-powered tools (the tool uses AI; the model itself doesn't)
  {tag: "Image Generation", words: ["image generation", "generate image", "text to image", "ai image", "ai art", "image generator", "ai generated image"], cat: "AI Tools", sub: "Image generation", use: 4},
  {tag: "Upscaling", words: ["upscale", "upscaler", "upscaling", "enhance resolution", "super resolution", "image enhancer"], cat: "AI Tools", sub: "Upscaling", use: 3},
  {tag: "Background Removal", words: ["remove background", "background remover", "background removal", "cut out", "cutout"], cat: "AI Tools", sub: "Background removal", use: 3},
  {tag: "AI Video", words: ["ai video", "text to video", "video generation", "generate video", "ai avatar"], cat: "AI Tools", sub: "Video generation", use: 3},
  {tag: "AI Writing", words: ["ai writer", "ai writing", "copy generator", "content generator", "ai copy"], cat: "AI Tools", sub: "Writing", use: 2},
  {tag: "AI Tool", words: ["artificial intelligence", "ai powered", "powered by ai", "generative ai", "machine learning", "gpt", "llm", "ai model", "ai tool", "creative ai", "ai research", "ai assistant", "ai agent", "ai platform", "chatgpt", "gemini"], cat: "AI Tools", sub: "AI models", use: 3, weak: true},
  // A site that calls itself a design tool, whatever kind
  {tag: "Design Tools", words: ["design tool", "designer", "design", "graphic design", "product design"], cat: "Design", sub: "Design tools", use: 4, weak: true},
  // Content
  {tag: "Video Editing", words: ["video editor", "edit video", "video editing", "caption", "subtitle", "reel"], cat: "Productivity", sub: "Video editing", use: 4},
  {tag: "Social Media", words: ["social media", "instagram", "linkedin", "tiktok", "youtube short", "content calendar", "schedule post", "carousel"], cat: "Productivity", sub: "Social media", use: 4},
  {tag: "Copywriting", words: ["copywriting", "copywriter", "headline", "tagline", "tone of voice", "brand voice"], cat: "Techniques", sub: "Copywriting", use: 3},
  {tag: "Presentations", words: ["presentation", "pitch deck", "slide deck", "slides"], cat: "Productivity", sub: "Presentations", use: 3},
  // Strategy & research
  {tag: "SEO", words: ["seo", "search engine", "keyword research", "backlink", "ranking", "serp"], cat: "Strategy & Research", sub: "SEO", use: 4},
  {tag: "Analytics", words: ["analytics", "heatmap", "session recording", "user behaviour", "user behavior", "conversion rate"], cat: "Strategy & Research", sub: "Analytics", use: 3},
  {tag: "Market Research", words: ["market research", "competitor", "audience insight", "survey", "persona", "user research"], cat: "Strategy & Research", sub: "Research", use: 3},
  {tag: "Trends", words: ["trend", "trending", "trend report", "forecast"], cat: "Strategy & Research", sub: "Trends", use: 3, weak: true},
  // Inspiration
  {tag: "Web Inspiration", words: ["inspiration", "showcase", "showcasing", "creative work", "creative network", "gallery", "curated", "award", "best website", "site of the day", "hall of fame"], cat: "Inspiration", sub: "Website inspo", use: 4},
  {tag: "Studios", words: ["creative studio", "design studio", "branding studio", "creative agency", "design agency", "branding agency", "digital agency"], cat: "Inspiration", sub: "Studios", use: 3},
  {tag: "Moodboards", words: ["moodboard", "mood board", "visual research", "collect image", "save image", "visual bookmark", "curate", "connecting idea", "collect and connect"], cat: "Inspiration", sub: "Moodboards", use: 4},
  // Ways of working
  {tag: "Collaboration", words: ["collaborat", "whiteboard", "feedback", "comment", "multiplayer", "team workspace"], cat: "Productivity", sub: "Collaboration", use: 3, weak: true},
  {tag: "Project Management", words: ["project management", "task", "kanban", "roadmap", "sprint", "client portal"], cat: "Productivity", sub: "Project management", use: 3},
  {tag: "Automation", words: ["automation", "automate", "workflow", "zapier", "integration"], cat: "Productivity", sub: "Automation", use: 2, weak: true},
  {tag: "Email Design", words: ["email template", "newsletter", "email design", "email marketing"], cat: "Productivity", sub: "Email", use: 3},
  {tag: "Tutorials", words: ["tutorial", "course", "learn", "lesson", "masterclass", "how to", "guide"], cat: "Techniques", sub: "Learning", use: 3, weak: true},
  {tag: "Dev Tools", words: ["developer", "api", "sdk", "react", "css", "javascript", "github", "npm", "code snippet"], cat: "Techniques", sub: "Development", use: 3, weak: true},
];

// A general hashtag for each category, used to make up at least three when the site gives fewer clues.
const CATEGORY_TAG = {"AI Tools": "AI Tool", "Design": "Design Tools", "Typography": "Typography", "Assets": "Assets",
  "Productivity": "Productivity", "Strategy & Research": "Research", "Inspiration": "Inspiration", "Techniques": "Learning", "Other": ""};

// Things that make a tool more (or less) handy for a small studio, whatever it does.
const BONUSES = [
  {words: ["free", "free forever", "open source", "no credit card", "free plan", "freemium", "100 free", "free to use"], add: 0.5, say: "free to use"},
  {words: ["commercial use", "commercial license", "commercial licence", "personal and commercial"], add: 0.5, say: "OK for client work"},
  {words: ["figma plugin", "figma", "adobe", "photoshop", "illustrator", "after effects", "premiere", "canva"], add: 0.25, say: "fits our design tools"},
];

const single = w => w.length > 3 && /[^s]s$/.test(w) && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w;
export const words = s => String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean).map(single);

// Times a phrase appears as whole words; a phrase ending in a word stem ("collaborat") matches its endings too.
function count(phrase, list) {
  const p = words(phrase);  // every word counts: "how to" isn't just "how"
  if (!p.length) return 0;
  const stem = phrase.trim().length > 6 && !/[aeiouy]$/.test(phrase.trim()) && !phrase.includes(" ") && p.length === 1;
  let n = 0;
  outer: for (let i = 0; i <= list.length - p.length; i++) {
    for (let j = 0; j < p.length; j++) {
      const ok = list[i + j] === p[j] || (stem && j === p.length - 1 && list[i + j].startsWith(p[j]));
      if (!ok) continue outer;
    }
    n++;
  }
  return n;
}

// What the site says about itself counts most; the rest of its pages count a little.
function sources(info) {
  return {strong: words([info.name, info.title, info.description, info.h1, ...(info.keywords || [])].join(" ")), weak: words(info.text)};
}
const hits = (list, src) => list.reduce((acc, w) => {
  const s = count(w, src.strong), b = count(w, src.weak);
  return {strong: acc.strong + s, weak: acc.weak + b};
}, {strong: 0, weak: 0});
const points = h => (h.strong ? 3 + Math.min(h.strong, 4) : 0) + Math.min(h.weak, 8) * 0.5;

// The model: returns {category, subcategory, tags, rating, reason, found} for what a site's pages say.
export function judge(info) {
  const src = sources(info);
  // General-purpose skills (learning, dev, automation…) turn up on most sites' menus, so they only count
  // when the site's own title, description or keywords say so.
  const scored = SKILLS.map(s => { const h = hits(s.words, src); return {...s, said: h.strong > 0, score: s.weak ? (h.strong ? points(h) * 0.6 : 0) : points(h)}; })
    .sort((a, b) => b.said - a.said || b.score - a.score || b.use - a.use);
  // Clear evidence is what the site says about itself (name, title, description, keywords). Big sites repeat menu
  // words on every page, so a skill only seen further down needs many mentions to count once there is clear evidence.
  const said = scored.filter(s => s.said && s.score >= 2);
  let found = said.length ? [...said, ...scored.filter(s => !s.said && s.score >= 4)] : scored.filter(s => s.score >= 2);
  if (!found.length) found = scored.filter(s => s.score >= 1).slice(0, 2);
  // Extra hashtags may come from lighter mentions, once the main ones are clear: those mentioned a couple of times
  // first, then single passing mentions.
  const extraTags = [...scored.filter(s => s.score >= (said.length ? 3 : 1) && !s.weak), ...scored.filter(s => s.score >= (said.length ? 2 : 0.5) && !s.weak)]
    .filter((s, i, a) => !found.includes(s) && a.indexOf(s) === i);
  if (!found.length) return {category: "", subcategory: "", tags: [], rating: null, reason: "", found};

  const main = found.find(s => !s.weak) || found[0];
  // The category most of the evidence points to, starting from the main skill's.
  const byCat = new Map();
  for (const s of found.slice(0, 5)) byCat.set(s.cat, (byCat.get(s.cat) || 0) + s.score);
  const category = byCat.get(main.cat) >= Math.max(...byCat.values()) * 0.7 ? main.cat : [...byCat.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const subcategory = (found.find(s => s.cat === category && s.sub) || {}).sub || "";

  const tags = [...found, ...extraTags.slice(0, Math.max(0, 3 - found.length))].slice(0, 5).map(s => s.tag);
  const top = found.slice(0, 3);
  // Usefulness: what the tool mainly does (weighted by how clearly), plus what makes it handy for a small studio.
  const base = top.reduce((sum, s) => sum + s.use * s.score, 0) / top.reduce((sum, s) => sum + s.score, 0);
  const extras = BONUSES.filter(b => points(hits(b.words, src)) >= 2.5);
  if (extras.some(b => b.say === "free to use") && tags.length < 5) tags.push("Free");
  if (tags.length < 3 && CATEGORY_TAG[category] && !tags.includes(CATEGORY_TAG[category])) tags.push(CATEGORY_TAG[category]);
  if (tags.length < 3 && extras.some(b => b.say === "OK for client work")) tags.push("Commercial Use");
  for (const s of scored) if (tags.length < 3 && s.score >= (said.length ? 1.5 : 0.5) && !tags.includes(s.tag)) tags.push(s.tag);  // any other clue
  const rating = Math.max(1, Math.min(5, Math.round(base + extras.reduce((sum, b) => sum + b.add, 0))));

  const what = top.filter(s => !s.weak).map((s, i) => i ? s.tag : s.tag).slice(0, 2);
  const why = rating >= 4 ? "core to our brand and web work" : rating === 3 ? "handy on some projects" : "only now and then for a brand and web studio";
  const reason = `${what.length ? `${join(what)}: ` : ""}${why}${extras.length ? `, ${join(extras.map(b => b.say))}` : ""}.`;
  return {category, subcategory, tags, rating, reason, found: found.map(s => s.tag)};
}

const join = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;
