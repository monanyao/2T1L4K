# CLAUDE.md

Guidance for the dev agent working on **2 Truths, 1 Lie for Kids**, a static, mobile-first trivia game for children and caregivers, hosted on GitHub Pages.

## Source of Truth
- [intend.md](intend.md): product intent and principles. Read first when a decision is ambiguous.
- [specs.md](specs.md): requirements, data model, acceptance criteria.
- [plan.md](plan.md): phased implementation order. Work phase by phase and tick checkboxes as items complete.

If these documents conflict, intent > specs > plan. Flag the conflict rather than silently choosing.

## Languages and Sources
- English, Simplified Chinese (zh-Hans) and Norwegian Bokmål (nb) are all in the MVP. Every approved question needs a Chinese and a Norwegian translation (Norwegian lives in scripts/translations-nb.mjs and content-minecraft.mjs, keyed by question id; Chinese is inline in the question rows); UI text lives in data/i18n/. To add a language: add it to LANGS in js/i18n.js and scripts/validate-content.mjs, add data/i18n/<id>.json, add labels to age-groups/topics/categories, translate every question, then rebuild.
- Bright Sprouts, Open Trivia DB and The Trivia API are authoring-only sources, never called at runtime. See docs/sources.md and docs/content-guidelines.md. Imported items start as draft; only reviewed, age-appropriate items become approved.

## Pictures and Food Content
- Every statement has a picture in `images` (emoji, `flag:xx` and/or `cube:name`). Flags are SVG in js/flags.js because emoji flags do not render on Windows. Add a flag there before using its code. Never use external image files.
- Questions can carry `categories` from data/categories.json (fruits, vegetables, grains-cereals, beans-legumes, nuts-seeds, meat, fish-seafood, dairy, eggs, herbs-spices, mushrooms-fungi, oils-fats, sweeteners, seasonings-condiments, beverages, cuisines, dishes, plants). Food questions must have them.
- Questions: bulk files in scripts/content-src/<topic>.json (rules in docs/content-authoring-brief.md; validate with `node scripts/check-src.mjs <topic>`), older rows in scripts/author-content.mjs, content-food.mjs, content-minecraft.mjs. Run `node scripts/author-content.mjs` to regenerate data/questions/*.json (target: 100 per active topic), then validate and rebuild the offline bundle.
- Content was AI-written, checked by a separate AI reviewer, and then reviewed by the project owner, who reported (2026-12) that all reviews are done and fine. New or changed questions are not reviewed until the owner says so: say so when you add some.

## Offline bundle
index.html works from file:// via offline/bundle.js (generated, do not edit). After any change to js/ or data/ run `node scripts/build-offline.mjs` and commit the result; CI fails if it is stale. Keep modules bundle-safe: single-line imports, unique top-level names across js/*.js, load JSON only through js/data.js (never raw fetch).

## Logo and Minecraft mode
- The logo (js/logo.js, top-left) returns to the start page; during a game it must show the leave-game confirmation dialog (specs §3.7.2). Never navigate away from a running game without it.
- The "Minecraft mode" button is visible only on the setup screen. In a mode the logo asks "Leave {mode}?" before going to the normal start page (onLogoClick).
- Minecraft is a mode (state.mode, toggle button), not a normal topic: normal mode never serves topic `minecraft` and Minecraft mode serves only it (filterByMode in js/game.js). Theme is `body.mc` in css/styles.css. Keep every text pair at >= 4.5:1 contrast when changing colors.

## Pokémon mode
- Same pattern as Minecraft mode: a mode (state.mode === 'pokemon', MODES table in js/app.js, MODE_TOPICS in js/game.js), topic `pokemon`, theme `body.pk`, never in normal play or Minecraft mode. While a mode is on, hide the other modes' buttons (renderModeButton). To add another mode, add it to MODES and MODE_TOPICS, a topic, a theme class, i18n keys and a notice.
- Pictures: statements naming a Pokémon use `pkimg:<name>`, a local sprite in img/pokemon/<name>.png (copied from pokemondb.net at the owner's request; the pages workflow copies img/). Keep the onerror fallback to the `pk:orb` icon. Never hotlink external images and never add other copyrighted artwork; no Poké Ball or creature drawings of our own, no copied Pokédex text. Otherwise use emoji and our own `pk:` icons (js/orbs.js). Keep the unofficial notice (unofficialNoticePk, creditsBody) in every language. Pokémon faint, never die.
- Cards: data/pokemon-cards.json (validated: names in all languages, six stats, known types, picture file present). To add a card, add the entry (stats and types from pokemondb.net/pokedex/all) and download its sprite to img/pokemon/<slug>.png, run `node scripts/analyze-sprites.mjs` (centres the picture and picks a contrasting background colour), then rebuild the bundle. Type tags use the pokemondb.net type colours (css `.pk-type.type-*`). Keep the pop-up a native dialog with a Back to game button, Esc and swipe/arrow support.

## Third-party IP (Minecraft)
- Never add Minecraft (or any game) icons, textures, sprites, logos, screenshots, fonts, sounds, or character likenesses. Use emoji and our own generic `cube:` drawings (js/blocks.js). Do not trace or recreate game textures. See specs §4.5.
- Mention Minecraft only as a topic name and in facts. Keep the unofficial-fan-quiz notice (i18n key unofficialNotice, plus creditsBody) in every language. Do not use the name in the app title, domain or logo.
- Game facts can change between versions: keep statements version-safe or say which version.

## Hard Constraints
- **Static only.** No backend, database, server API, or build step required to run the game.
- **Vanilla stack.** Plain HTML, CSS, JavaScript (ES modules). Add a framework or dependency only if it clearly improves maintainability, and say why. Node is used only for the content validator and tests.
- **No third-party requests.** No CDNs, web fonts, analytics, trackers, ads, or cookies. Use the system font stack.
- **Privacy.** No accounts, profiles, or personal data. `localStorage` holds only non-sensitive preferences (age group, topics) and must have a visible Reset. The app must work if storage is blocked.
- **Relative paths everywhere** (assets, fetches, imports) so it works under `/<repo>/` on GitHub Pages.
- **No timers or time pressure** by default.
- **Payload budget:** under 100 KB gzipped excluding question data.

## Content Rules (critical)
Content is the product. Never compromise it for speed.
- Every question has exactly **3 statements, 2 true and 1 false**, with `lieIndex` 0-2, a short child-friendly `explanation`, and valid `topic` and `ageGroup` IDs.
- One unambiguous answer: no disputed, context-dependent, or trick-worded claims.
- No stereotypes, frightening, or unnecessarily sensitive material.
- Language must fit the age group (4-6 simplest, 13+ most nuanced).
- Do not invent facts. Add `sources` for anything non-obvious, and mark any question you are unsure about for human fact-checking instead of shipping it as reviewed. You are not a substitute for fact-checking: state clearly which questions still need human review.
- Content lives in `data/` JSON, separate from code. Adding questions or topics must never require code changes.

## Planned Structure
```
index.html
css/styles.css
js/app.js      # bootstrap, screen routing
js/game.js     # pure logic: getEligible, pickNext, shuffleStatements
js/ui.js       # rendering and events
js/storage.js  # safe localStorage wrapper
js/i18n.js     # translations
js/data.js     # loadJson (fetch, or embedded data offline)
js/flags.js    # SVG flags
js/blocks.js   # original generic voxel cubes
js/logo.js     # app logo
js/pictures.js # emoji and flag rendering
data/age-groups.json, data/topics.json, data/questions/*.json
scripts/validate-content.mjs
.github/workflows/pages.yml
```
Keep `game.js` free of DOM and storage access so it stays unit-testable.

## Coding Conventions
- Small, readable modules; no clever abstractions. Prefer clarity over cleverness.
- Use Fisher-Yates for shuffling; always map the shuffled display order back to the lie's displayed index.
- Handle failure paths: data fetch error (friendly message + Retry), empty eligible question set, exhausted pool (reset seen list and tell the player).
- Never `innerHTML` with data from JSON; use `textContent` or safe DOM creation.
- Keep comments to the non-obvious "why".

## Accessibility (WCAG 2.2 AA target, non-negotiable)
- Semantic HTML, keyboard-operable controls, visible focus.
- Touch targets at least 48x48 CSS px; contrast at least 4.5:1.
- **Never convey correct/incorrect by color alone**: always use text plus icon.
- Announce reveal results via an `aria-live` region; manage focus after answering and on Next Round.
- Respect `prefers-reduced-motion`; gameplay must work without audio.
- Design portrait-first from 320 px width; no horizontal scroll; usable at 200% zoom.
- **No scrolling on phones** (specs 5.2): screens must fit the viewport; keep sizes in em and keep fit() in js/app.js working when you add UI. Question files load lazily per mode (ensureQuestions).

## Tone of UI Copy
Positive and curious. Wrong answers get encouragement ("Good guess! The sneaky one was..."), never shaming or harsh penalties.

## Commands
(Update as these are created.)
- Preview locally: any static server from the project root, e.g. `npx serve .` or `python -m http.server`. Opening index.html directly also works through offline/bundle.js.
- Validate content: `node scripts/validate-content.mjs`
- Unit tests: `node --test`

## Releases
- The version is the release date: run `node scripts/set-version.mjs [YYYY-MM-DD]` and `node scripts/build-offline.mjs` before pushing a release. Contact details in the credits (js/app.js renderCredits) were given by the owner; do not change or add personal details without being asked.

## Definition of Done (per task)
1. Behavior matches specs.md and the relevant plan.md phase.
2. `node scripts/validate-content.mjs` and `node --test` pass (once they exist).
3. Verified in a browser at 320, 375, and 414 px widths, plus keyboard-only operation, for any UI change.
4. No new external requests, no console errors.
5. plan.md checkboxes updated; README updated if usage or deployment changed.

## Working Style
- Work one plan phase at a time; do not build ahead of the current phase except content authoring, which may run in parallel.
- Out of scope for MVP (do not add unless asked): scores/streaks, round limits, favorites, read-aloud, PWA/offline, languages beyond English, Simplified Chinese and Norwegian, sound, parent mode, multiplayer, leaderboards, monetization.
- The open questions in specs.md section 9 (illustrations for ages 4-6, preference persistence default, fact-check sources, source links in a parent view) need a user decision. Ask rather than assume.
- Do not commit or push unless asked.
