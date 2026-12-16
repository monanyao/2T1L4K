# Content Guidelines

## Every question
- Exactly 3 statements: 2 true, 1 false, one unambiguous answer. No trick wording.
- Short, kind explanation that teaches something. Positive tone.
- Complete Simplified Chinese and Norwegian (Bokmål) translations, same true/false status. Replace questions that depend on English wordplay. Use natural, child-friendly wording at the age group's reading level, not word-for-word.

## Age groups
| Group | Language | Subjects |
|-------|----------|----------|
| 4-6 | Very short, common words, concrete | Animals, food, body, space basics. Hand-written only |
| 7-9 | Short facts, familiar ideas | Animals, planets, dinosaurs |
| 10-12 | Surprising facts, myths busted | Science, deeper animal and space facts |
| 13+ | Nuanced, myth-busting | Science, space, animal biology |

## Pictures
- Every statement needs a picture in `images`: emoji, `flag:xx` (js/flags.js) and/or `cube:name` (js/blocks.js). The picture shows the subject and must not reveal the answer.
- Country statements show that country's flag, even when the statement is the false one.

## Food topics
- Tag questions with `categories` (data/categories.json). Check coverage with the validator.
- No alcohol, and no statements that encourage eating unsafe things (raw or wild foods, or anything allergy-related as a challenge). Stay neutral about diets.
- For "where food comes from" questions, keep animal-sourced facts matter-of-fact and gentle for young ages.
- Use countries only for well-documented origins. Origins of dishes are often disputed: pick claims that are clearly documented, or rephrase as "famous in" rather than "invented in".

## Pokémon mode
- Same rules as Minecraft below: facts in our own words, no Poké Ball or creature drawings of our own; Pokémon pictures are local copies of pokemondb.net sprites (`pkimg:` tokens, `img/pokemon/`, owner decision; rights holders keep the copyright), other pictures are emoji and `pk:` icons from js/orbs.js, no copied Pokédex text, and the unofficial notice (not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company) on the setup screen, during rounds and in Credits.
- Pokémon faint, they never die; no fighting-to-hurt wording. Avoid facts that change with new games.
- Nintendo and The Pokémon Company enforce their IP: recheck their current fan-content rules before promoting or monetizing.

## Minecraft and other brands
- Questions are facts in our own words about the game. Never use official artwork, textures, logos, sounds, screenshots or character likenesses; pictures are emoji or our own `cube:` drawings.
- Keep it unofficial: the notice that the quiz is not affiliated with Mojang or Microsoft must stay on the setup screen and Credits page.
- Prefer facts that stay true across versions. Avoid frightening detail; mobs are described plainly and never with violent wording.
- No commercial use. Recheck Mojang's current usage guidelines before promoting or monetizing.

## Never include (any age)
Violence, war atrocities, detailed death or disease, sexual content, drugs, alcohol, gambling, crime, contested political or religious topics, frightening content, stereotypes.

## Review workflow
1. Draft with `reviewStatus: "draft"`. Anything adapted from an external source also needs `origin: "adapted"`, `sourceName`, `sourceUrl`, `license`.
2. Fact-check against an independent reliable source and add it to `sources`.
3. A second person checks tone and age fit; a native speaker checks each translation (Chinese, Norwegian).
4. Only then set `reviewStatus: "approved"`. The app serves approved questions only.
5. `node scripts/validate-content.mjs` must pass. Its blocklist and length limits only flag problems; a person decides.

## External sources
Bright Sprouts, Open Trivia DB and The Trivia API are candidate sources for authoring only, never called at runtime. Verify each license before importing and record it in `docs/sources.md`. Do not copy Bright Sprouts text.
