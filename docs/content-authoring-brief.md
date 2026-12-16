# Content authoring brief (for writing large batches of questions)

Each question is one JSON object in `scripts/content-src/<topic>.json` (an array). Check with `node scripts/check-src.mjs <topic>`.

```json
{ "age": "7-9", "d": 1,
  "s": ["true statement", "the lie", "true statement"], "lie": 1,
  "x": "Short explanation of why the lie is false (English).",
  "zh": ["...", "...", "..."], "zx": "Chinese explanation",
  "nb": ["...", "...", "..."], "nx": "Norwegian (Bokmål) explanation",
  "img": ["🐙", "🦈", "🦋"],
  "cats": ["fruits"] }
```

## Rules
- Exactly 2 true statements and 1 false one. `lie` is the 0-based index of the false one; vary it (about a third each).
- One unambiguous answer. Only well-established, easily checkable facts. No disputed, opinion, record-that-changes, or "always/never" tricks (unless busting a well-known myth). If unsure, do not write it.
- The false statement should be plausible and wrong in a way the explanation can clearly teach.
- Age fit: 4-6 = very short, common words, concrete (statement max 60 chars, explanation max 120). 7-9 = max 90/170. 10-12 = max 130/220. 13+ = max 170/260.
- Kind, curious tone. No violence, death, alcohol, drugs, gambling, crime, politics/religion, stereotypes, scary or sensitive content.
- Every statement is a full sentence. Do not repeat a statement already in the game (the checker enforces this) or in your own file.
- Chinese (`zh`, `zx`): natural Simplified Chinese for a child of that age. Norwegian (`nb`, `nx`): natural Bokmål. Translate meaning, keep true/false identical. Never copy the English.
- Pictures `img` (one per statement, same order as `s`): one or a few common emoji (Unicode 12 or older so every device draws them; avoid 🫐 🫒 🫘 🫚 and other very new ones). A picture shows the subject; it must not give the answer away. Never use the same single emoji for all three.
- Food topics (`amazing-fruits`, `wonderful-vegetables`, `food-world`, `sweet-treats`, `food-origins`) require `cats`: ids from fruits, vegetables, grains-cereals, beans-legumes, nuts-seeds, meat, fish-seafood, dairy, eggs, herbs-spices, mushrooms-fungi, oils-fats, sweeteners, seasonings-condiments, beverages, cuisines, dishes, plants. No alcohol.
- `food-world` only: add a country flag token to a picture when the statement names that country, e.g. `"🍕 flag:it"`. Allowed flags: it fr ie be pe de nl pl se ch jp cn in th tr gr no dk fi is at hu ru ua id ee lt bg lu ng co vn. For other countries (e.g. Mexico, Spain, USA, UK, Brazil, Korea) use emoji only. Use well-documented "famous in" claims; avoid disputed dish origins.
- `minecraft` only: facts about the game in your own words, stable across versions (mobs, blocks, tools, crafting, dimensions, biomes, history of the game). No official artwork/text copied. Pictures: emoji, or `cube:name` with name from grass stone wood sand diamond gold iron obsidian lava dirt leaves ice emerald coal snow water. Keep it gentle (no gore).
- `pokemon` only (Pokémon mode; authored as `pokemon-a.json` for ages 4-6 and 7-9 and `pokemon-b.json` for 10-12 and 13+, merged into `pokemon.json`): facts about the Pokémon franchise in your own words, stable across game versions (types and their strengths, evolution, regions, trainers, gym badges, the Pokédex idea, famous Pokémon and what they look like or do, the anime, the card game basics, how the games work, history of the franchise). Use names descriptively only. Never copy official text, descriptions or Pokédex entries, and avoid claims that change with new games (exact totals, newest releases). Pokémon "faint", they never die; no fighting-to-hurt wording. Pictures: common emoji (⚡ 🔥 💧 🌿 🥚 ⭐ 🐾 🎒 🗺️ 🏆 🐭 🐉 🦊 🐢 and so on) or our own `pk:name` icons with name from orb spark flame drop leaf star egg paw. Never use the same single icon for all three statements and never let a picture give the answer away.
- `pokemon`: statements naming a Pokémon are given `pkimg:<name>` pictures automatically (script-assigned; the slug is the file name in img/pokemon/); you do not write those.
