# 2 Truths, 1 Lie for Kids

A static, mobile-first "2 Truths, 1 Lie" trivia game for kids and families. Pick an age and topics, spot the lie, learn something new. English and Simplified Chinese. No accounts, ads, trackers, or backend.

Live: https://monanyao.github.io/2T1L4K/

See [intend.md](intend.md), [specs.md](specs.md), [plan.md](plan.md).

## Run locally
The game must be served over http (opening index.html directly from disk does not work, because browsers block loading the data files). With Node installed:
```
node scripts/serve.mjs         # then open http://localhost:8080/
node scripts/serve.mjs 3000    # or pick another port
```
Any other static server also works (for example `python -m http.server 8000`).

## Test and validate
```
node scripts/validate-content.mjs
node --test
```

## Add questions
Edit `scripts/author-content.mjs` (general topics) or `scripts/content-food.mjs` (food topics) and run `node scripts/author-content.mjs` (regenerates `data/questions/*.json`), or edit the JSON directly. Each question needs English text, a Chinese translation, and `reviewStatus: "approved"` after review. A new topic needs an entry in `data/topics.json` with its `file`. See [docs/content-guidelines.md](docs/content-guidelines.md).

Every statement needs a picture (`images`: emoji and/or `flag:xx`). Flags live in `js/flags.js`. Food questions also need `categories` from `data/categories.json`.

## Deploy
Pushing to `main` runs `.github/workflows/pages.yml`, which validates content, runs tests, and publishes to GitHub Pages. In the repo settings, set Pages source to **GitHub Actions**. All paths are relative so it works under `/2T1L4K/`.
