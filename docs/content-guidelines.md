# Content Guidelines

## Every question
- Exactly 3 statements: 2 true, 1 false, one unambiguous answer. No trick wording.
- Short, kind explanation that teaches something. Positive tone.
- Complete Simplified Chinese translation, same true/false status. Replace questions that depend on English wordplay.

## Age groups
| Group | Language | Subjects |
|-------|----------|----------|
| 4-6 | Very short, common words, concrete | Animals, food, body, space basics. Hand-written only |
| 7-9 | Short facts, familiar ideas | Animals, planets, dinosaurs |
| 10-12 | Surprising facts, myths busted | Science, deeper animal and space facts |
| 13+ | Nuanced, myth-busting | Science, space, animal biology |

## Never include (any age)
Violence, war atrocities, detailed death or disease, sexual content, drugs, alcohol, gambling, crime, contested political or religious topics, frightening content, stereotypes.

## Review workflow
1. Draft with `reviewStatus: "draft"`. Anything adapted from an external source also needs `origin: "adapted"`, `sourceName`, `sourceUrl`, `license`.
2. Fact-check against an independent reliable source and add it to `sources`.
3. A second person checks tone and age fit; a native speaker checks the Chinese.
4. Only then set `reviewStatus: "approved"`. The app serves approved questions only.
5. `node scripts/validate-content.mjs` must pass. Its blocklist and length limits only flag problems; a person decides.

## External sources
Bright Sprouts, Open Trivia DB and The Trivia API are candidate sources for authoring only, never called at runtime. Verify each license before importing and record it in `docs/sources.md`. Do not copy Bright Sprouts text.
