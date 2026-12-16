// Pure game logic: no DOM, no storage.

export const MINECRAFT_TOPIC = 'minecraft';
export const POKEMON_TOPIC = 'pokemon';

// Each special mode owns exactly one topic. A special mode plays only its own questions;
// normal mode (including Surprise me) never includes any of them.
export const MODE_TOPICS = { minecraft: MINECRAFT_TOPIC, pokemon: POKEMON_TOPIC };

export function modeOfTopic(topicId) {
  return Object.keys(MODE_TOPICS).find((m) => MODE_TOPICS[m] === topicId) || 'normal';
}

export function filterByMode(questions, mode) {
  return questions.filter((q) => modeOfTopic(q.topic) === mode);
}

export function getEligible(questions, ageGroup, topics) {
  const wanted = topics && topics.length ? new Set(topics) : null;
  return questions.filter(
    (q) => q.reviewStatus === 'approved' && q.ageGroup === ageGroup && (!wanted || wanted.has(q.topic)),
  );
}

// Returns { question, reset }. reset=true means every eligible question was already seen,
// so the caller should clear its seen set.
export function pickNext(eligible, seenIds, rng = Math.random) {
  if (!eligible.length) return { question: null, reset: false };
  let pool = eligible.filter((q) => !seenIds.has(q.id));
  let reset = false;
  if (!pool.length) {
    pool = eligible;
    reset = true;
  }
  return { question: pool[Math.floor(rng() * pool.length)], reset };
}

// Fisher-Yates. order[i] = index of the original statement shown at position i.
export function shuffleStatements(question, rng = Math.random) {
  const order = question.statements.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { order, lieDisplayIndex: order.indexOf(question.lieIndex) };
}

export function topicsWithQuestions(questions, ageGroup) {
  return new Set(getEligible(questions, ageGroup, []).map((q) => q.topic));
}
