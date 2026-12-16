# 2 Truths, 1 Lie for Kids

A static, mobile-first "2 Truths, 1 Lie" trivia game for kids and families. Pick an age and topics, spot the lie, learn something new. English, Simplified Chinese and Norwegian (Bokmål). No accounts, ads, trackers, or backend.

Live: https://monanyao.github.io/2T1L4K/

See [intend.md](intend.md), [specs.md](specs.md), [plan.md](plan.md).

## Run locally
Just double-click `index.html`. It works from disk using a pre-built bundle (`offline/bundle.js`: all code and data in one plain script).

On the web (and with a local server) the page uses the normal modular code and loads the data with `fetch`. To run that way:
```
node scripts/serve.mjs         # then open http://localhost:8080/
```

**After changing anything in `js/` or `data/`, rebuild the bundle:** `node scripts/build-offline.mjs` (CI fails if it is out of date). Modules must use single-line `import ... from './x.js';` lines and unique top-level names, because the bundle puts them in one scope.

## Test and validate
```
node scripts/validate-content.mjs
node --test
```

## Add questions
Bulk questions live in `scripts/content-src/<topic>.json` (format in docs/content-authoring-brief.md; check one with `node scripts/check-src.mjs <topic>`). The older hand-written rows are in `scripts/author-content.mjs`, `scripts/content-food.mjs` and `scripts/content-minecraft.mjs`. Run `node scripts/author-content.mjs` to merge everything into `data/questions/*.json` (each topic has 100 questions), then `node scripts/validate-content.mjs` and `node scripts/build-offline.mjs`. You can also edit the JSON directly. Each question needs English text, a Chinese translation (inline), a Norwegian translation (`scripts/translations-nb.mjs`, keyed by question id), and `reviewStatus: "approved"` after review. A new topic needs an entry in `data/topics.json` with its `file`. See [docs/content-guidelines.md](docs/content-guidelines.md).

Every statement needs a picture (`images`: emoji, `flag:xx` and/or `cube:name`). Flags live in `js/flags.js`. Food questions also need `categories` from `data/categories.json`.

## Minecraft mode and trademarks
On the start screen, tap **Minecraft mode** (next to the logo) to switch to Minecraft-only questions with a stone/dirt/grass theme. Tap it again to go back. The button is only shown before a game starts.

The **logo** in the top-left corner returns to the start page; during a game, or while Minecraft or Pokémon mode is on, it asks you to confirm first (leaving a mode switches it off).


The Minecraft mode is an **unofficial fan quiz**, not affiliated with, made, approved or sponsored by Mojang Studios or Microsoft. Minecraft is their trademark. The project contains no Minecraft artwork, textures, logos, sounds or characters: pictures are standard emoji and original generic cube drawings (`js/blocks.js`). See specs §4.5 before changing this topic.

## Pokémon mode
Next to the Minecraft button, **Pokémon mode** switches to Pokémon-only questions (100 of them) with a blue and yellow theme. The two modes are isolated: neither shows up in normal play or Surprise me, and while one mode is on the other mode's button is hidden (turn the mode off first). Questions live in `scripts/content-src/pokemon.json`. Statements that name a Pokémon show its picture, from local copies of sprites taken from pokemondb.net (`img/pokemon/`, owner's decision; the artwork belongs to its rights holders; a fallback icon shows if a file is missing). In Pokémon mode a **card icon** next to the logo opens a pop-up with Pokémon cards (picture, name in the current language, types and base stats); swipe or use the arrows to browse, and "Back to game" returns to your round. Card data is in `data/pokemon-cards.json`. Other pictures are emoji and our own generic icons (`js/orbs.js`). Like Minecraft mode it is an **unofficial fan quiz**, not affiliated with Nintendo, Creatures Inc., GAME FREAK inc. or The Pokémon Company.

## Version and contact
The version is the release date (`YYYY.MM.DD`, in `data/version.json`) and is shown on the About & credits page together with the contact details. Before a release run `node scripts/set-version.mjs` (optionally with a date), then `node scripts/build-offline.mjs`.

## Deploy
Pushing to `main` runs `.github/workflows/pages.yml`, which validates content, runs tests, and publishes to GitHub Pages. In the repo settings, set Pages source to **GitHub Actions**. All paths are relative so it works under `/2T1L4K/`.
