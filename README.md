# Reso Repo V5

The Resources page from the Solaris Studios hub, as a site of its own: tools, type, assets and inspiration,
found, rated and tagged. No sign-in, and no emails anywhere.

**Live:** https://venomics14.github.io/Reso_Repo-V5/

## What it does

- **Browse:** search by name, tool, description or `#tag`; filter by category; sort by newest, top rated or A to Z.
  Hashtags read A to Z, with the most used ones shown first and the rest behind "All tags".
- **Add a resource:** paste a link and the form fills itself in (name, description, category, sub-category,
  3 to 5 hashtags and a suggested rating). Hashtags take their A–Z place as they're added, with suggestions from
  the tags already in use. Links already in the list are flagged before saving.

## Where the resources come from

- `data/resources.json`: the 93 resources saved in the hub when this copy was made (December 2026), without
  who added them.
- The Reso Repo Google Sheet, read live through its Apps Script (the one in
  [Reso_Repo-V4](https://github.com/Venomics14/Reso_Repo-V4/blob/main/google-apps-script.js)). Anything there
  that isn't already in the saved list is shown too.

New resources are added to that Google Sheet, through the same script, the way V4 adds them. The site has no
editing or deleting: change or remove a row in the Google Sheet itself.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `js/resources.js` | Browsing, the hashtag bar, and the Add form |
| `js/autofill.js` | Works out the category, hashtags and rating from what a site says about itself (no AI) |
| `js/reader.js` | Reads a site's own title, description and text through [Jina Reader](https://r.jina.ai), a free page reader that needs no key. Well-known sites that refuse readers are looked up in [Wikidata](https://www.wikidata.org) instead |
| `js/ui.js` | Small shared helpers |
| `brand/` | The Solaris Studios stylesheet and S marks |
| `data/resources.json` | The saved resources |

It's a static site: GitHub Pages serves it as it is, with no build step.

After changing a file in `js/`, raise the `?v=` number in `index.html` and at the top of `js/resources.js`, so browsers
load the new files together instead of mixing them with saved copies.
