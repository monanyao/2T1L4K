# 2 Truths, 1 Lie for Kids: Implementation Plan

Based on [specs.md](specs.md). Phases are ordered so each one ends with something runnable. Section references (§) point to specs.md.

## Phase 0: Project Setup
**Goal:** Empty-but-deployable skeleton.
- [ ] Create folder structure (§6.2): `index.html`, `css/`, `js/`, `data/`, `scripts/`, `.github/workflows/`.
- [ ] Add `README.md` stub (purpose, local preview command, deploy notes).
- [ ] Add `index.html` with viewport meta, `lang`, relative asset paths, placeholder heading.
- [ ] Create GitHub repo, enable Pages (GitHub Actions source).
- [ ] Add `.github/workflows/pages.yml` that publishes the static files.

**Done when:** the placeholder page loads from the GitHub Pages project URL.

## Phase 1: Data and Content Pipeline
**Goal:** Content is structured, validated, bilingual, and expandable without code changes.
- [ ] Write `data/age-groups.json` and `data/topics.json` (§3.2, §3.3), with labels in English and Chinese.
- [ ] Define the question schema (§4.1) and a JSON Schema file for editor support. Extend it beyond the spec with:
  - `translations`: `{ "zh-Hans": { "statements": [3], "explanation": "..." } }`. `lieIndex` is shared across languages.
  - `reviewStatus`: `draft` | `reviewed` | `approved`. Only `approved` questions ship to players.
  - `origin`: `original` | `adapted` plus `sourceName` / `sourceUrl` / `license` for attribution (see "Data Sources" below).
- [ ] Write `scripts/validate-content.mjs` (§4.3): schema, 3 statements, `lieIndex` 0–2, unique IDs, valid topic/age refs, non-empty explanation, length limits, **a Chinese translation present for every approved question** (3 statements + explanation), and age-appropriateness checks (see Phase 6).
- [ ] Add validation step to the Pages workflow so a bad question fails the build.
- [ ] Author ~5 sample questions (English + Chinese) to exercise the pipeline.

**Done when:** `node scripts/validate-content.mjs` passes on good data and fails on deliberately broken data (including a missing Chinese translation).

## Data Sources
Three sources feed question **authoring**. None may be called at runtime: gameplay stays fully static with no external requests (specs §5.2, §5.4). Everything is imported ahead of time into `data/`.

| Source | What it offers | How we use it | Watch out for |
|--------|----------------|---------------|---------------|
| [Bright Sprouts: Two Truths and a Lie](https://www.brightsprouts.com/two-truths-and-a-lie/) | Kid-oriented game format and example statements | **Inspiration for tone, topics, and difficulty only.** Write our own original statements | Copyrighted web content: do **not** copy text. Check their terms before reusing anything beyond ideas |
| [Open Trivia DB](https://opentdb.com/api.php?amount=10&category=17&difficulty=easy) (category 17, Science & Nature) | Multiple-choice questions with one correct and several incorrect answers | Convert to statements: a correct answer becomes a **true** statement; an incorrect answer on the same question becomes a **false** one. Build each round from 2 true + 1 false | Community-contributed, so accuracy varies. Licensed CC BY-SA 4.0 (attribution + share-alike): verify and record. Request `encode=url3986` to avoid HTML-entity text. Rate limit is about 1 request per 5 seconds. Not written for kids |
| [The Trivia API](https://the-trivia-api.com/v2/questions?limit=10&categories=science&difficulties=easy) | Multiple-choice questions by category and difficulty | Same conversion as Open Trivia DB | Free tier is for non-commercial use with attribution: verify terms. Not written for kids |

Verify the current license and terms of every source before first import and record the result in `docs/sources.md`.

### Import workflow (build-time, not runtime)
- [ ] `scripts/import-opentdb.mjs` and `scripts/import-triviaapi.mjs`: fetch a batch (respecting rate limits), decode text, and write raw output to `data/staging/` (git-ignored or clearly separated from shipped data).
- [ ] Convert each item into a **draft** question: pick topic, map source difficulty to an age group (starting point only: easy → 7–9, medium → 10–12, hard → 13+; nothing from these sources goes to 4–6 unless rewritten by hand), draft the explanation, set `origin: "adapted"` with attribution fields and `reviewStatus: "draft"`.
- [ ] Combine items so a round's two true statements are on a related subtopic, and the false statement is a plausible, unambiguous falsehood (not a trick).
- [ ] Reject items that fail the age-appropriateness screen (Phase 6), are opinion- or time-sensitive, depend on "which of these" wording that does not convert cleanly, or have ambiguous answers.
- [ ] Add an in-app **Credits** page listing sources and licenses (required by attribution terms).
- [ ] Re-verify any adapted fact against an independent reliable source. API data alone is never treated as fact-checked.

## Phase 2: Game Logic (pure, tested)
**Goal:** Core rules working independent of UI.
- [ ] `js/game.js`: `getEligible`, `pickNext` (no repeats until pool exhausted), `shuffleStatements` (Fisher–Yates, maps back to displayed lie index) (§6.3).
- [ ] Handle empty eligible set and pool-exhausted reset (§3.5).
- [ ] `js/storage.js`: safe `localStorage` wrapper that degrades silently, plus `reset()` (§3.6).
- [ ] Unit tests using Node's built-in test runner (`node --test`) for selection, no-repeat, shuffle mapping, empty set.

**Done when:** all unit tests pass.

## Phase 3: UI Shell and Flow
**Goal:** Full playable loop, functional but unpolished.
- [ ] `js/app.js` + `js/ui.js`: single `state` object, screen switching (Setup → Round → Reveal).
- [ ] Setup screen: age-group choice, multi-select topics, Surprise Me, Play; hide/disable topics with no questions for the age group.
- [ ] Round screen: three large tappable statement buttons in shuffled order.
- [ ] Reveal screen: correct/incorrect text + icon, marked lie and player's choice, explanation, **Next Round / Change Topics / End** (§3.4.1).
- [ ] Load question data (single fetch or per-topic lazy), with friendly error + Retry.
- [ ] Persist age group, topics, and language; add visible Reset (§3.6).
- [ ] Ensure browser Back does not break the game.
- [ ] **Language support (English + Chinese):**
  - `js/i18n.js` with a `t(key)` helper; UI strings in `data/i18n/en.json` and `data/i18n/zh-Hans.json` (no hard-coded user-facing text in JS or HTML).
  - Language switcher (EN / 中文) reachable from every screen, switchable mid-session without losing the current round.
  - Default from `navigator.language` (Chinese variants → Chinese, otherwise English); the user's choice overrides and is saved with the other preferences.
  - Set `<html lang>` (`en` / `zh-Hans`) on every switch so screen readers pronounce correctly.
  - Render question text from `translations[lang]`; `lieIndex` and shuffle mapping are language-independent. If a translation is missing, fall back to English and flag it in the console during development.
  - Credits and Reset copy translated too.

**Done when:** a full session can be played end to end on desktop.

## Phase 4: Styling and Mobile Polish
**Goal:** Looks and feels right on a phone (§5.1, §5.3).
- [ ] `css/styles.css`: system font stack, portrait-first layout from 320 px up, tablet/desktop scaling.
- [ ] Touch targets ≥ 48×48 px, clear selected/focus states, one-handed reachable controls.
- [ ] Palette with ≥ 4.5:1 contrast; correctness shown by icon + text, not color alone.
- [ ] Larger text and emoji cues for ages 4–6.
- [ ] Chinese typography: system CJK font stack (e.g. `PingFang SC`, `Microsoft YaHei`, `Noto Sans CJK SC`) with no web fonts; sensible line-height and no clipping when text length changes between English and Chinese; layouts tested in both languages.
- [ ] `prefers-reduced-motion` respected; any animation gentle and optional.
- [ ] Encouraging copy for wrong answers.

**Done when:** layout is verified at 320, 375, and 414 px with no horizontal scroll or clipped text.

## Phase 5: Accessibility Pass
**Goal:** Meet the WCAG 2.2 AA target (§5.1).
- [ ] Semantic markup (`main`, headings, `button`, fieldset/legend for choices).
- [ ] Keyboard-only operation with visible focus and logical focus management after answer and on Next Round.
- [ ] `aria-live` announcement of reveal result.
- [ ] 200% zoom and large-font checks.
- [ ] Run axe/Lighthouse; screen reader pass with VoiceOver and TalkBack, in **both English and Chinese**.
- [ ] Confirm the language switcher is keyboard-operable and labelled in both languages.
- [ ] Fix all findings.

**Done when:** automated checks are clean and manual passes find no blockers.

## Phase 6: Starter Content Authoring, Age Appropriateness, and Translation
**Goal:** Enough reviewed, age-appropriate, bilingual questions to play several sessions (§4.4).

### Authoring
- [ ] Draft questions for all MVP topics across age groups using the import workflow and original writing; target ≥ 10 per offered topic/age combination, and ≥ 3 topics per age group.
- [ ] Add `sources` and `difficulty` where available.
- [ ] Fact-check every question against an independent reliable source; second-person review for tone, safety, and ambiguity (§4.2).

### Age appropriateness
The imported sources are general-audience trivia, so nothing from them is trusted as kid-safe by default.
- [ ] Define a written **age-appropriateness checklist** in `docs/content-guidelines.md` per age group: allowed topics, vocabulary and sentence length, concept difficulty, and tone.
- [ ] Hard exclusions for all ages: violence, war atrocities, death and disease detail, sexual content, drugs, alcohol, gambling, crime, politics and religion controversies, frightening content, and personal or sensitive stereotypes.
- [ ] Automated screen in the validator and import scripts: keyword blocklist, max statement length and a readability limit per age group. Matches are flagged for human review, not silently dropped or passed.
- [ ] Ages 4–6: original or hand-rewritten statements only, very short, common words, concrete subjects (animals, food, space basics).
- [ ] A human reviewer marks each question `approved` only after the checklist passes; the app **never** serves `draft` or `reviewed` questions.
- [ ] Add a spot-check task: a parent or teacher reads a random sample per age group before release.

### Chinese translation
- [ ] Translate every approved question (3 statements + explanation) into Simplified Chinese; translate topic and age-group labels and all UI strings.
- [ ] Translate for meaning, not word-for-word, and keep reading level aligned with the age group; keep the statement true/false status identical to English (re-check the lie still holds after translation).
- [ ] Watch for facts that depend on English wordplay (e.g. names, riddles, "a group of crows is called…"); replace those questions rather than forcing a translation.
- [ ] Native Chinese speaker reviews all translations for accuracy, naturalness, and age fit.
- [ ] Validator enforces a translation for every approved question.

### Finish
- [ ] Run validator in CI; fix failures.

**Done when:** validator is green, every shipped question is `approved`, has an independent fact-check and a reviewed Chinese translation, and every age group has at least 3 playable topics.

## Phase 7: Performance, Privacy, and Compatibility Audit
**Goal:** Verify non-functional requirements (§5.2–5.4).
- [ ] Confirm initial payload < 100 KB gzipped and no third-party requests, cookies, or trackers (the source APIs must never be called from the shipped app).
- [ ] Confirm the data payload with both languages stays small; load only the active language's text if it grows.
- [ ] Verify the Credits page and license attribution are present and correct.
- [ ] Measure load on throttled 4G; first interactive < 2 s.
- [ ] Test on iOS Safari, Android Chrome, plus desktop Chrome, Firefox, Edge.
- [ ] Verify the app works with storage blocked.
- [ ] Confirm all paths are relative and work under `/<repo>/`.

**Done when:** every item in the audit passes or has a logged, accepted exception.

## Phase 8: Release
**Goal:** Ship the MVP.
- [ ] Walk through the MVP acceptance checklist (§8) and tick every item.
- [ ] Finalize README: local preview, adding questions, validation, deploy.
- [ ] Tag `v1.0.0` and confirm the live Pages deployment.
- [ ] Do a short real-world trial with a family on a commute; record feedback.

## Phase 9: Food Topics, Categories, and Pictures
**Goal:** Add food and plant content, and show a picture for each statement (specs §3.3, §4.1.2).
- [x] Add `data/categories.json` (fruits, vegetables, grains and cereals, beans and legumes, nuts and seeds, meat, fish and seafood, dairy, eggs, herbs and spices, mushrooms and fungi, oils and fats, sweeteners, seasonings and condiments, beverages, cuisines, dishes, plants) with English and Chinese labels.
- [x] Add topics: Amazing Fruits, Wonderful Vegetables, Food Around the World, Sweet Treats, Where Food Comes From.
- [x] Author food questions (`scripts/content-food.mjs`): 8 per topic, 2 per age group, each with Chinese translation, pictures, and categories.
- [x] Add `images` (3 per question) to all questions; validator requires them.
- [x] Draw SVG flags in `js/flags.js` and render pictures in `js/pictures.js`; flags shown for country statements.
- [x] Validator: unknown category or flag fails the build; prints category coverage and warns on empty categories.
- [x] Grow every active topic to 100 questions (about 21 to 26 per age group) via `scripts/content-src/*.json`, with an independent AI review pass; 32 flags and 22 cubes cover the pictures.
- [x] Human fact-check, age-appropriateness review, and native-speaker review of the new questions (done by the project owner, who reports all fine).
- [x] Add Norwegian (Bokmål, `nb`): UI strings, labels, and a translation for every question (`scripts/translations-nb.mjs`); validator requires it.
- [x] Review of the Norwegian and Chinese translations (done by the project owner, who reports all fine).
- [x] Add the Minecraft topic (12 questions, 3 languages) with original `cube:` drawings and emoji only, plus an unofficial-fan-quiz notice on the setup screen and Credits page (specs §4.5).
- [x] Add an app logo (top left, `js/logo.js`) that returns to the start page, with a leave-game confirmation dialog during play (specs §3.7.2).
- [x] Show the "Minecraft mode" button only on the start screen (before a game begins).
- [x] Make Minecraft a dedicated mode: toggle button, Minecraft-only questions (excluded from normal play), Minecraft-style theme (`body.mc`), mode saved in preferences (specs §3.7.1).
- [x] Grow the Minecraft topic to 100 questions (served only in Minecraft mode, never in Surprise me). [x] Reviewed by the project owner (all fine). Facts can still change between game versions (versions change; tag facts with the game version if needed).
- [x] No-scroll phone layout: two-step setup, flex-fill screens, `fit()` shrinking, lazy loading of question files per mode.
- [x] Add Pokémon mode (specs 3.7.3): isolated like Minecraft mode, 100 questions, `body.pk` blue/yellow theme, own generic `pk:` icons (js/orbs.js), unofficial notice; modes generalized via MODES in js/app.js and MODE_TOPICS in js/game.js. [x] Reviewed by the project owner (all fine).
- [x] Pokémon pictures: `pkimg:` tokens show local sprites (`img/pokemon/`, copied from pokemondb.net, owner decision) for statements that name a Pokémon; fallback icon on error. [ ] Owner to confirm they are comfortable publishing the artwork.
- [x] Pokémon cards pop-up (card icon next to the logo, swipeable cards with picture, localized name, types and stats, Back to game) and larger Pokémon statement pictures.
- [x] Version from the release date (`data/version.json`, `scripts/set-version.mjs`) and contact details on the credits page (specs 3.8).
- [x] Logo leaves a mode with a warning dialog (specs 3.7.4).
- [ ] Optional: import candidate food questions from Open Trivia DB or The Trivia API as drafts once licenses are verified.

## Dependencies and Order
```
0 Setup → 1 Data → 2 Logic → 3 UI → 4 Styling → 5 Accessibility
                       └────────→ 6 Content (can run in parallel from Phase 1)
5 + 6 → 7 Audit → 8 Release
```
Phase 6 can start as soon as the schema is fixed (end of Phase 1) and runs alongside Phases 2–5.

## Risks and Mitigations
| Risk | Mitigation |
|------|------------|
| Incorrect or ambiguous facts reach kids | Source required in review, second reviewer, validator checks structure |
| Imported trivia is not kid-safe or is too hard | Draft-only import, age-appropriateness checklist and blocklist, human `approved` gate, parent/teacher spot-check |
| License or attribution breach (CC BY-SA / non-commercial terms, copied Bright Sprouts text) | Verify terms first, record in `docs/sources.md`, Credits page, never copy Bright Sprouts text |
| Pokémon trademark/copyright claim (strictly enforced) | No official assets or creature/ball drawings, own icons + emoji, facts in own words, unofficial notice everywhere, non-commercial; recheck before promoting |
| Minecraft trademark/copyright claim | No official assets (emoji + own cubes only), facts in our own words, unofficial disclaimer, non-commercial, recheck Mojang's guidelines before any promotion |
| Poor or inconsistent Chinese translation | Native-speaker review, re-check true/false after translating, drop wordplay-dependent questions |
| Translation doubles content workload | Validator makes it visible early; ship fewer questions rather than untranslated ones |
| Content volume is the bottleneck | Start authoring early (Phase 6 in parallel); ship with fewer topics for some age groups rather than weak questions |
| Broken paths on GitHub Pages subpath | Relative paths from day one; verify deploy in Phase 0 |
| Age-group boundaries are wrong | Keep them data-driven; adjust after the family trial |
| Accessibility regressions late | Build semantics and focus handling in Phase 3, not only Phase 5 |

## Open Decisions to Resolve Early
These come from §9 and affect the plan:
- Illustration approach for ages 4–6 (emoji only vs. images): decide before Phase 4.
- Preference persistence default (opt-in vs. automatic): decide before Phase 3.
- Fact-check sources and reviewer: decide before Phase 6.
- Whether source links appear in a parent-facing view: decide before Phase 3.
- Is Bokmål enough for Norwegian, or is Nynorsk also wanted? Simplified (`zh-Hans`) only, or Traditional Chinese as well? This plan assumes Simplified; decide before Phase 3.
- Should Chinese for ages 4–6 include pinyin? Not planned; decide before Phase 6.
- Is the app strictly non-commercial? This determines whether The Trivia API's terms allow use: confirm before importing from it.
