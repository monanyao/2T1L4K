# 2 Truths, 1 Lie for Kids: Technical Specification

Derived from [intend.md](intend.md), with later additions: external content sources, stricter age-appropriateness rules, English, Chinese and Norwegian support promoted into the MVP, food-themed topics and categories, a picture (with flags) for every statement, and a Minecraft fan-quiz topic with original artwork only. This document turns the product intent into concrete, buildable requirements for the MVP. Items marked **(Post-MVP)** are explicitly out of the first release.

## 1. Overview
A static, mobile-first web app, titled "2 Truths, 1 Lie For Kids" (translated in each language), hosting a "2 Truths, 1 Lie" trivia game for children and caregivers. Each round shows three statements on a topic; the player taps the one they think is false, then sees a short educational explanation. No backend, accounts, or personal data.

## 2. Goals and Non-Goals
**Goals (MVP):** instant play in a few taps; age-appropriate content; positive, educational feedback; accessible; deployable on GitHub Pages; content expandable without code changes.

**Non-goals:** accounts, leaderboards, multiplayer, monetization/ads, user-generated content, backend/database/API dependency, heavy gamification.

## 3. Functional Requirements

### 3.1 Screens and Flow
1. **Home / Setup**: choose age group, then topics, then Play.
2. **Round**: three statements, tap to answer.
3. **Reveal**: correct/incorrect feedback + explanation + Next Round.
4. **Settings/Change**: change age group or topics at any time; reset saved preferences.

Flow: Open → Age group → Topics (one or more, or *Surprise Me*) → Round → Reveal → Next Round / Change topics / Stop.

### 3.2 Age Groups
| ID | Label | Content guidance |
|----|-------|------------------|
| `4-6` | Ages 4–6 | Very short statements, simple vocabulary, emoji/illustration support, optional adult read-aloud |
| `7-9` | Ages 7–9 | Short facts, familiar concepts, straightforward explanations |
| `10-12` | Ages 10–12 | More surprising facts, moderate difficulty, richer explanations |
| `13+` | Ages 13+ | More challenging claims, nuanced explanations |

Age groups are data-driven (config), so they can be adjusted after testing.

### 3.3 Topics
Animals & Nature, Space & Planets, Dinosaurs & Prehistoric Life, Science & Inventions, Geography & Countries, History & Discoveries, Food & Human Body, Sports & Games, Technology & Everyday Objects, and **Mixed / Surprise Me**.

Food-themed topics (added after the first draft): **Amazing Fruits**, **Wonderful Vegetables**, **Food Around the World** (statements about countries show the country's flag), **Sweet Treats**, and **Where Food Comes From**.

Also: **Minecraft**, available only in Minecraft mode (3.7.1), a fan-quiz about the game (mobs, blocks, crafting, dimensions, history). It is unofficial, so see 4.5 for the rules that keep it clear of copyright and trademark problems.

Content categories (tags on questions, `data/categories.json`), used to make sure the food and plant subject areas are covered: Fruits, Vegetables, Grains & Cereals, Beans & Legumes, Nuts & Seeds, Meat, Fish & Seafood, Dairy Products, Eggs, Herbs & Spices, Mushrooms & Fungi, Oils & Fats, Sweeteners, Seasonings & Condiments, Beverages, Cuisines, Food Dishes, and Plants. A question can carry several categories. Categories are not shown to players; validation reports coverage per category.

- Multi-select topics; selecting Surprise Me (or none) draws from all topics available for the age group.
- Only topics with at least one question for the chosen age group are offered (or shown disabled).
- Topics are defined in data; adding a topic requires no game-logic change.

### 3.4 Round Behaviour
- Pick a question matching the selected age group and topics.
- Present exactly three statements in **randomized order** (shuffle at display time; map back to `lieIndex`).
- Each statement is a large, separately tappable control.
- Selecting a statement locks the answer and moves to Reveal (optionally a confirm step is **not** required; keep taps minimal).
- No timers by default.

### 3.4.1 Reveal
- State clearly whether the player was correct, using **text and icon, not color alone**.
- Visually mark the lie and the player's choice.
- Show the explanation for why the lie is false, plus optional context on the truths.
- Tone is encouraging for wrong answers (e.g. "Good guess! The sneaky one was…"). No harsh penalties or shaming.
- Buttons: **Next Round**, **Change Topics**, **End**.

### 3.5 Question Selection
- Random selection among eligible questions.
- Do not repeat a question within a session while unseen eligible questions remain; when exhausted, reset the seen pool and tell the player they've seen them all.
- Seen-question tracking is in-memory per session (optionally in `sessionStorage`).
- Handle empty eligible set with a friendly message and a prompt to change selections.

### 3.6 Persistence
- Optionally store non-sensitive preferences (age group, topics) in `localStorage`.
- Provide a visible "Reset" action that clears all stored data.
- Must work fully if storage is unavailable or blocked.

### 3.7 Language (English, Chinese, Norwegian)
Localization is **in MVP scope** (promoted from post-MVP).
- Supported languages: English (`en`), Simplified Chinese (`zh-Hans`), and Norwegian Bokmål (`nb`).
- Default is taken from `navigator.language` (Chinese variants → Chinese; `nb`, `nn` and `no` → Norwegian; otherwise English). The user's choice overrides it and is saved with other preferences.
- A language switcher (EN / 中文 / NO) is reachable from every screen and works mid-session without losing the current round.
- All UI text comes from per-language string files (`data/i18n/en.json`, `zh-Hans.json`, `nb.json`); no hard-coded user-facing text in code.
- Question statements and explanations are rendered from the question's translation for the active language. `lieIndex` and shuffle mapping are language-independent.
- `<html lang>` is updated on every switch so assistive technology pronounces text correctly.
- If a translation is missing, fall back to English (flagged in development). Approved questions must always have a Chinese and a Norwegian translation (enforced by validation). Age-group, topic and category labels are also translated into all languages.
- Typography uses a system font stack that includes CJK fonts with no web fonts; layouts must not clip or overflow in either language.

### 3.7.1 Minecraft Mode
Minecraft is a dedicated **mode**, not an ordinary topic.
- A **"Minecraft mode" button** (own cube icon plus the translated words "Minecraft mode", with a check mark when on) sits in the top-left area of the header, next to the logo (3.7.2). It is a toggle (`aria-pressed`), keyboard-operable, with a translated accessible name.
- The button is shown **only on the start (setup) screen, before a game begins**. It is hidden during rounds and answer reveals, and on the credits and end screens.
- **On:** only Minecraft questions are played. The topic chooser is replaced by a note that every question is about Minecraft; the player still picks an age. A mode banner is shown, and the unofficial fan-quiz notice appears on the setup, round and reveal screens.
- **Off (default):** Minecraft questions never appear, including in Surprise Me.
- Switching modes returns to setup and clears the topic selection and the seen-question list. The mode is saved with the other preferences and cleared by Reset.
- **Theme:** Minecraft mode uses an earthy stone-grey / dirt-brown / grass-green palette with square, chunky, hard-shadow shapes and a subtle block-grid background (`body.mc` in `css/styles.css`). It is original styling: no game textures, logo or font. Every text/background pair keeps at least 4.5:1 contrast, correctness is still shown by text and icon, and `prefers-reduced-motion` is respected.

### 3.7.2 App Logo and Returning to the Start Page
- An app **logo** sits in the **top-left corner** of every screen. It is an original SVG drawing (`js/logo.js`): three statement cards, two with a green check and one, nudged sideways, with a red cross, echoing "2 Truths, 1 Lie". It is a button with a translated accessible name ("2 Truths, 1 Lie For Kids: go to the start page").
- Clicking it returns to the start (landing/setup) page. On the setup screen it does nothing; on the credits and end screens it goes straight back.
- **During a game** (round or answer reveal), clicking it first opens a modal confirmation dialog: "Leave this game?" / "Going back to the start page ends your current game." with **Keep playing** (the default, focused button) and **Go to start page**. Esc also keeps playing. Confirming ends the game (seen-question list and round counter reset) and shows the setup screen with the age and topic choices still selected. The dialog is translated and follows the Minecraft theme.

### 3.8 Post-MVP (not in first release)
Score/streaks (non-punitive), 5/10-round modes, favorites, read-aloud (Web Speech API), PWA/offline, additional languages (including Traditional Chinese, pinyin and Nynorsk), animations/sound (respecting preferences), parent mode.

## 4. Content Specification

### 4.1 Data Model
Content lives in static JSON, separate from code.

```json
{
  "id": "animals-0001",
  "topic": "animals",
  "ageGroup": "7-9",
  "statements": [
    "Octopuses have three hearts.",
    "Sharks are mammals.",
    "A group of crows is called a murder."
  ],
  "lieIndex": 1,
  "explanation": "Sharks are fish, not mammals. Octopuses really do have three hearts!",
  "difficulty": 2,
  "sources": ["https://example.org/source"],
  "reviewStatus": "approved",
  "origin": "original",
  "translations": {
    "zh-Hans": {
      "statements": [
        "章鱼有三颗心脏。",
        "鲨鱼是哺乳动物。",
        "……"
      ],
      "explanation": "鲨鱼是鱼类，不是哺乳动物。章鱼真的有三颗心脏！"
    }
  }
}
```

(English text is in the top-level `statements` and `explanation`; the example's third Chinese statement is elided. A real record must have all three.)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | string | yes | Unique, stable, `<topic>-<number>` |
| `topic` | string | yes | Must match a topic ID |
| `ageGroup` | string | yes | Must match an age group ID |
| `statements` | string[3] | yes | Exactly 3 |
| `lieIndex` | integer 0–2 | yes | Index of the false statement |
| `explanation` | string | yes | Short, child-friendly |
| `difficulty` | integer 1–3 | no | Within age group |
| `sources` | string[] | no | Reliable references for fact-checking |
| `images` | string[3] | yes | One picture per statement, in the same order as `statements` (see 4.1.2) |
| `categories` | string[] | no | Category IDs from `data/categories.json` (required for food questions) |
| `reviewStatus` | `draft` \| `reviewed` \| `approved` | yes | Only `approved` questions are served to players |
| `origin` | `original` \| `adapted` | yes | `adapted` means derived from an external source |
| `sourceName`, `sourceUrl`, `license` | string | if `adapted` | Attribution for the external source |
| `translations` | object | yes for approved | Keyed by language ID (`zh-Hans`), each with `statements` (3) and `explanation` |

Suggested layout: `data/topics.json`, `data/age-groups.json`, `data/questions/<topic>.json`, `data/i18n/<lang>.json`. Topic and age-group labels are also provided in both languages.

### 4.1.2 Pictures and Flags
Every statement is shown with a picture, which helps children who are still learning to read.
- A picture is **emoji text, `flag:xx` and/or `cube:name` tokens** separated by spaces, e.g. `"🍕 flag:it"`. The picture illustrates the statement's subject, not whether it is true, so it must not give the answer away.
- Flags are drawn as inline SVG from `js/flags.js` (emoji flags do not render on Windows). Current flags: Italy, France, Ireland, Belgium, Peru, Germany, Netherlands, Poland, Sweden, Switzerland, Japan, China, India, Thailand, Türkiye, Greece. A new flag is added to `FLAGS` in `js/flags.js`; validation rejects unknown flag codes.
- `cube:name` draws an original, generic three-tone isometric cube (`js/blocks.js`: grass, stone, wood, sand, diamond, gold, iron, obsidian, lava, water). They are our own flat-color drawings, not game textures. Validation rejects unknown cube names.
- Flag questions that name a country show that country's flag, including when the statement is the false one.
- Pictures are decorative: `aria-hidden`, because the statement text carries the full meaning. No external image files or requests.
- Every approved question must have exactly 3 non-empty pictures (validated).

### 4.1.1 Data Sources
Questions are authored from the sources below. **They are used at authoring time only; the shipped app makes no external requests.**
Subject areas covered by the content (see categories in 3.3): food groups (fruits, vegetables, grains and cereals, beans and legumes, nuts and seeds, meat, fish and seafood, dairy, eggs, herbs and spices, mushrooms and fungi, oils and fats, sweeteners, seasonings and condiments, beverages), cuisines, food dishes, and plants. Food content avoids alcohol and anything that encourages unsafe eating; keep it neutral about diets and allergies.

External sources:
- **[Bright Sprouts: Two Truths and a Lie](https://www.brightsprouts.com/two-truths-and-a-lie/)**: inspiration for format, tone, and topics only. Its text must not be copied; write original statements.
- **[Open Trivia DB](https://opentdb.com/api.php?amount=10&category=17&difficulty=easy)** (category 17, Science & Nature): multiple-choice items. A correct answer becomes a true statement and an incorrect answer a false one. Licensed CC BY-SA 4.0 (verify).
- **[The Trivia API](https://the-trivia-api.com/v2/questions?limit=10&categories=science&difficulties=easy)**: same conversion. Free use is non-commercial with attribution (verify).

Rules:
- Imports are written to a staging area as `draft` and are never served until reviewed.
- Source difficulty gives only a starting age-group guess (easy → 7–9, medium → 10–12, hard → 13+); nothing from these sources is used for ages 4–6 unless rewritten by hand.
- API data is not treated as fact-checked; every adapted fact is verified against an independent reliable source.
- Licenses are verified before first import and recorded; a Credits page in the app lists sources and licenses.

### 3.7.3 Pokémon Mode
Pokémon is a second dedicated **mode**, built exactly like Minecraft mode (3.7.1) and sitting next to it in the top-left header area.
- A **"Pokémon mode" button** (own "orb" icon plus the translated words, check mark when on) is a toggle, visible only on the setup screen. While one mode is on, the other mode's button is hidden, so only its own button (to switch it off) is shown; the player turns the mode off first to pick the other one.
- **On:** only Pokémon questions are played (topic `pokemon`, 100 questions: 25 per age group), the player picks an age, a mode banner and the unofficial fan-quiz notice (key `unofficialNoticePk`) are shown, and the notice stays visible during rounds.
- **Off (default):** Pokémon questions never appear in normal play, including Surprise Me, and never in Minecraft mode. Each mode loads only its own question file.
- **Theme:** `body.pk` in `css/styles.css`: bright blue / yellow palette, round bouncy shapes, original styling, text pairs at >= 4.5:1.
- **Pictures:** statements that name a Pokémon show its picture via a `pkimg:<name>` token. By the owner's decision these are **local copies** of the sprites from https://img.pokemondb.net/sprites/home/normal/<name>.png (the sprite site behind https://pokemondb.net/pokedex/national), stored in `img/pokemon/<name>.png` (32 files, about 1 MB) and loaded lazily only in Pokémon mode. No request leaves the site, so the "no third-party requests" rule (5.2) still holds. If a file is missing, our own generic `pk:orb` icon from `js/orbs.js` is shown instead. Other statements use emoji and our own generic `pk:` icons (orb, spark, flame, drop, leaf, star, egg, paw).
- **Bigger pictures:** Pokémon pictures in statements are shown large (about 4 text-heights square) inside the statement panel with padding to the borders; they scale with the `fit()` text size.
- **Pokémon cards:** in Pokémon mode only, a trading-card icon button (own drawing) sits next to the logo and stays visible during rounds. It opens a modal pop-up (`dialog.cards-dialog`) of cards, one per Pokémon (32, those pictured in the questions), each showing the picture (centred on its visible part, on a background with a soft radiance (glow and slowly turning light rays, static under reduced motion), colour chosen from the picture's dominant colour for contrast; computed by `scripts/analyze-sprites.mjs`), the name in the current language (Norwegian uses the English names), the Pokédex number, the type(s) as colour-coded tags (the same colours as https://pokemondb.net/pokedex/all, text colour chosen for 4.5:1 contrast, type name always written out) and the base stats HP, Attack, Defense, Sp. Atk, Sp. Def, Speed and Total (numbers plus bars, never colour alone). Data: `data/pokemon-cards.json` (stats and types from https://pokemondb.net/pokedex/all, names in en / zh-Hans / nb). The user swipes left/right (CSS scroll-snap), or uses the ‹ › buttons or arrow keys, to see other cards; a counter shows the position. **Back to game** (or Esc) closes the pop-up and returns to exactly where the player was. It must fit the viewport without scrolling from 320x568.
- The mode is saved in preferences like the Minecraft mode.

### 3.7.4 Leaving a mode with the logo
While Minecraft or Pokémon mode is on, clicking the logo (on the setup screen or during a round or reveal) goes back to the normal start page, which switches the mode off. The player is warned first in a modal dialog: "Leave {mode}?" / "Going back to the start page switches off {mode}." (during a game: "... and ends your current game.") with **Stay in {mode}** (default focus, Esc stays) and **Go to start page**. The wording is translated; {mode} is the translated mode name. In normal mode the logo behaves as in 3.7.2. From the credits page the logo returns to the mode's own setup screen without a warning.

### 3.8 Version and Contact
- **Version from the release date:** the game version is the release date written `YYYY.MM.DD` (for example 2026.12.16), stored in `data/version.json` with the ISO date. It is shown on the About & credits page ("Version 2026.12.16 · Released December 16, 2026", date formatted for the current language). Run `node scripts/set-version.mjs [YYYY-MM-DD]` (default today) before each release, then rebuild the offline bundle. The validator fails if the version and date disagree.
- **Contact in the credits:** Monan Yao, monan.yao@gmail.com (mailto link) and https://www.monanyao.com/ (opens in a new tab with `rel="noopener noreferrer"`). The heading is translated (Contact / Kontakt / 联系方式). This is the only personal information in the app and it was supplied by the owner for this purpose.

### 4.5 Third-Party Brands and Copyright (Minecraft and Pokémon)
Pokémon follows the same rules as Minecraft below: its names, logos, artwork, sprites, sounds and characters belong to Nintendo, Creatures Inc., GAME FREAK inc. and The Pokémon Company. Exception chosen by the owner: Pokémon pictures are copies of official artwork sprites taken from pokemondb.net and shipped in `img/pokemon/` (3.7.3). The artwork stays the property of its rights holders, so the copyright risk of publishing it is the owner's, not removed by the unofficial notice; removing the folder falls back to our own icons. Otherwise: no Poké Ball or creature drawings of our own, facts in our own words (never copied Pokédex or game text), names only to say what a question is about, never in the app title, domain or logo, and the unofficial fan-quiz notice stays on the setup screen, during rounds and in Credits in every language. Nintendo and The Pokémon Company actively enforce their rights, so this mode needs a fresh trademark check before any promotion or monetization.

The Minecraft rules:
Minecraft, its name, logo, textures, sprites, characters and sounds belong to Mojang Studios / Microsoft. To avoid copyright and trademark problems:
- **No Minecraft assets.** No official icons, textures, block or item sprites, logos, screenshots, fonts, sounds, or likenesses of characters (for example the Creeper face or the default player skins). Pictures for this topic are standard emoji and our own generic `cube:` drawings only. Do not trace or recreate Minecraft textures pixel by pixel.
- **Facts only.** Questions state facts about the game in our own words. The name "Minecraft" and mob/block names are used only to say what the questions are about, never as the name of this app, its domain, or its logo.
- **Clear disclaimer.** The app says it is an unofficial fan quiz, not made, approved or sponsored by Mojang or Microsoft: on the setup screen when the topic is available, and on the Credits page, in every language.
- **Non-commercial.** No ads, payments or monetization (already a non-goal). Before any commercial use or wider promotion, re-read Mojang's current usage guidelines and the EULA; this spec does not replace legal advice.
- A request or contribution that adds official artwork must be refused or replaced with an original drawing.

### 4.2 Content Quality Rules
- Exactly two true and one false statement; one unambiguous answer.
- No disputed, context-dependent, or trick-worded claims.
- Language fits the age group; short explanation teaches something useful.
- No stereotypes, frightening or unnecessarily sensitive content.
- Fact-checked against reliable sources before publication.

### 4.2.1 Age Appropriateness
Imported trivia is general-audience, so no question is assumed kid-safe.
- A written checklist per age group (`docs/content-guidelines.md`) defines allowed topics, vocabulary and sentence length, concept difficulty, and tone.
- Excluded for all ages: violence, war atrocities, detailed death or disease, sexual content, drugs, alcohol, gambling, crime, contested political or religious topics, frightening content, and stereotypes.
- Ages 4–6: original or hand-rewritten statements only; very short, common words, concrete subjects.
- Automated screening (keyword blocklist, statement length and readability limits per age group) flags items for human review; it does not replace review.
- A human reviewer sets `approved` only after the checklist passes, and a parent or teacher spot-checks a random sample per age group before release.

### 4.2.2 Translation Quality
- Every approved question has a Simplified Chinese and a Norwegian (Bokmål) translation of all three statements and the explanation.
- Translate for meaning at the age group's reading level, and confirm the false statement is still false and the true ones still true.
- Questions relying on English wordplay or names are replaced, not forced into translation.
- A native speaker of each language reviews translations. The Norwegian and Chinese texts were drafted by an AI assistant; the project owner has reviewed them and reports all fine.

### 4.3 Validation
A build-time/CI script (e.g. Node) validates all question files: schema, three statements, `lieIndex` range, unique IDs, valid topic/age references, non-empty explanation, reasonable length limits per age group, attribution fields for `adapted` questions, a complete Chinese and Norwegian translation for every `approved` question, and the age-appropriateness screen. CI fails on violations; the app only loads `approved` questions.

### 4.4 Starter Content
Ship a reviewed starter set: at least **3 topics per age group** and **≥ 10 questions per topic/age combination offered**, with all MVP topics covered across the age groups where feasible. Every shipped question is `approved`, has a picture per statement, and is available in English and Chinese.

Current state: 1,200 questions, exactly 100 for each of the 12 active topics (Minecraft and Pokémon are each served only in their own mode). Per age group a topic has roughly 21 to 26 questions, so every topic/age combination meets the 10 target. The topics geography, history, sports and technology are still empty and hidden. All questions were written by an AI assistant, passed an independent AI fact-check pass, and were then reviewed by the project owner, who reports all fine.

Content is authored in bulk files under `scripts/content-src/<topic>.json` (see docs/content-authoring-brief.md) and merged by `scripts/author-content.mjs`.

## 5. Non-Functional Requirements

### 5.1 Accessibility (target WCAG 2.2 AA)
- Semantic HTML; all controls keyboard-operable with visible focus.
- Touch targets ≥ 48×48 CSS px; clear selected states.
- Contrast ≥ 4.5:1 for text; correctness never conveyed by color alone.
- Respect `prefers-reduced-motion`; no required audio; no time limits.
- Announce reveal results to assistive tech (`aria-live` region); logical focus management after answer and on Next Round.
- Readable typography, scalable with user font size; supports zoom to 200%.
- Accessibility checks (screen reader, keyboard) are run in both English and Chinese; the language switcher is keyboard-operable and labelled in both languages.
- Large text and simple wording for early readers (emoji/icon cues at 4–6).

### 5.2 Performance
- Initial payload (HTML+CSS+JS, excluding question data) < 100 KB gzipped.
- Load question data per topic lazily, per mode: normal mode never downloads the Minecraft file, and Minecraft mode downloads only it. Each topic file is about 90 to 105 KB (roughly 25 KB gzipped). First interactive < 2 s on a typical 4G mobile connection.
- **No scrolling on phones.** Every screen (setup, round, reveal, end, credits excluded) must fit the viewport from 320x568 up without the page or the app area scrolling. Setup is two steps (age group, then topics). The layout is a flex column in `em` units, and `fit()` in js/app.js shrinks text, then hides optional hints, then pictures and the Minecraft notice (which stays on other screens and in Credits) as a last resort. Verified in headless Chrome at 320x568, 360x640, 375x667, 390x844 and 412x915 in English, Chinese and Norwegian.
- No external fonts, CDNs, trackers, or third-party requests (system font stack incl. CJK fonts). The content source APIs are never called by the shipped app.

### 5.3 Compatibility and Responsiveness
- Portrait phone layout first (320 px width and up); supports tablet and desktop.
- Latest two versions of Chrome, Safari (iOS), Firefox, and Edge.
- Works when JavaScript modules are served statically from a subpath.

### 5.4 Privacy and Safety
- No accounts, profiles, analytics identifiers, cookies, or personal-data collection.
- No ads or external links in the gameplay flow (source links, if shown, only in a parent-facing area).
- Local storage limited to non-sensitive preferences, resettable.

## 6. Technical Design

### 6.1 Stack
Plain HTML, CSS, and vanilla JavaScript (ES modules). No framework or build step required for MVP; a small Node script is used only for content validation.

### 6.2 Proposed Structure
```
2T1L4K/
├─ index.html
├─ css/styles.css
├─ js/
│  ├─ app.js          # bootstrap, screen routing
│  ├─ game.js         # selection, shuffling, seen-tracking (pure logic)
│  ├─ ui.js           # rendering and event handling
│  └─ storage.js      # safe localStorage wrapper
├─ data/
│  ├─ age-groups.json
│  ├─ topics.json
│  └─ questions/*.json
├─ scripts/validate-content.mjs
├─ .github/workflows/pages.yml
└─ README.md
```

### 6.3 Key Logic
- `game.js` is pure and unit-testable: `getEligible(questions, ageGroup, topics)`, `pickNext(eligible, seenIds)`, `shuffleStatements(question)` returning display order and the displayed lie index.
- Use an unbiased shuffle (Fisher–Yates).
- Screens are managed with simple state (single `state` object) and hash or in-memory navigation; browser Back should not break the game.

### 6.3.1 Opening from disk
Browsers block ES modules and `fetch` on `file://` pages. So the page also works when double-clicked: if the module script fails to load, `index.html` loads `offline/bundle.js`, a generated classic script that contains all code and data (`scripts/build-offline.mjs`). All JSON loading goes through `js/data.js`, which reads embedded data when present. CI fails if the bundle is out of date.

### 6.4 Deployment (GitHub Pages)
- All asset and fetch paths are **relative** so the app works under `/<repo>/`.
- A GitHub Actions workflow runs content validation, then deploys the static files to Pages (or the repo serves from the `main` branch root/`docs`).
- README documents local preview (e.g. any static server) and the deploy process.

## 7. Testing
- **Unit:** selection, no-repeat logic, shuffle mapping, empty-set handling.
- **Content:** validation script runs in CI.
- **Manual/device:** iOS Safari and Android Chrome at 320, 375, and 414 px widths; tablet and desktop.
- **Accessibility:** keyboard-only pass, screen reader pass (VoiceOver/TalkBack), automated check (axe/Lighthouse), 200% zoom, reduced motion.
- **Offline-failure behaviour:** friendly error if data fails to load, with a Retry button.

## 8. Acceptance Criteria (MVP)
- [ ] A user can select an age group and topic(s) and be playing within a few taps, with no sign-in.
- [ ] Each round shows three tappable statements in randomized order, exactly one of which is false.
- [ ] Reveal shows correct/incorrect (non-color-reliant) and an explanation; Next Round works.
- [ ] No question repeats in a session until the eligible pool is exhausted.
- [ ] Mixed-topic / Surprise Me mode works.
- [ ] Changing age group or topics is possible at any time.
- [ ] No data collected; preferences (if saved) are resettable.
- [ ] Meets accessibility requirements in §5.1.
- [ ] Each statement is shown with a picture; statements naming a country show its flag, on every platform.
- [ ] A logo in the top-left corner returns to the start page; during a game it first asks for confirmation and lets the player keep playing.
- [ ] The "Minecraft mode" button is shown only before a game starts, and toggles Minecraft mode: only Minecraft questions are played, the Minecraft theme is applied, normal mode never shows Minecraft questions, and the choice is remembered.
- [ ] Minecraft mode uses no Minecraft artwork, and the unofficial-fan-quiz notice is shown on the setup screen and Credits page in every language.
- [ ] Food topics (Amazing Fruits, Wonderful Vegetables, Food Around the World, Sweet Treats, Where Food Comes From) are playable, and every food/plant category has questions.
- [ ] The game can be played fully in English, Simplified Chinese or Norwegian, switchable at any time, with the choice remembered.
- [ ] Only `approved`, age-appropriate questions with Chinese translations are served; imported content is attributed on a Credits page.
- [ ] Adding a new question file/entry requires no code change and is checked by validation.
- [ ] Deploys and runs entirely from GitHub Pages under a project subpath.

## 9. Open Questions
- Confirm final age-group boundaries after user testing.
- Which reliable source set will be used for fact-checking, and who reviews content?
- Illustrations for ages 4–6: emoji only, or custom/licensed images?
- Should preferences persist by default, or only when the user opts in?
- Should source links be exposed in a parent-facing view in MVP?
- Simplified Chinese only, or Traditional as well? Should ages 4–6 get pinyin? Is Bokmål enough for Norway, or is Nynorsk also wanted?
- Is the app strictly non-commercial (needed for The Trivia API terms)? Confirm the licenses of all three sources before importing.
