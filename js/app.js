import { getEligible, pickNext, shuffleStatements, topicsWithQuestions, filterByMode, modeOfTopic } from './game.js';
import { loadPrefs, savePrefs, clearPrefs } from './storage.js';
import { loadJson } from './data.js';
import { pictureElement } from './pictures.js';
import { logoElement } from './logo.js';
import { LANGS, loadI18n, detectLang, setLang, t, pick, localizeQuestion } from './i18n.js';

const app = document.getElementById('app');
const langBar = document.getElementById('lang-bar');
const modeBar = document.getElementById('mode-bar');
const logoBtn = document.getElementById('logo-btn');
const cardsBtn = document.getElementById('cards-btn');

const state = {
  ageGroups: [],
  topics: [],
  questions: [],
  lang: 'en',
  mode: 'normal', // normal | minecraft | pokemon
  age: null,
  setupStep: 'age', // age | topics (normal mode)
  topicIds: [], // empty = surprise me (all topics)
  screen: 'setup', // setup | round | reveal | credits | end
  seen: new Set(),
  roundNumber: 0,
  played: 0,
  current: null, // { q, order, lieDisplayIndex, chosen }
  notice: '',
  version: null, // { version: 'YYYY.MM.DD', released: 'YYYY-MM-DD' } from data/version.json
};

/* ---------- DOM helpers ---------- */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  for (const c of children) if (c != null) node.append(c);
  return node;
}

// Append to the screen, skipping null/false children.
function show(...nodes) {
  app.append(...nodes.filter(Boolean));
}

function focusHeading() {
  const h = app.querySelector('[data-focus]');
  if (h) {
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: false });
  }
}

/* ---------- Persistence ---------- */
function persist() {
  savePrefs({ lang: state.lang, age: state.age, topicIds: state.topicIds, mode: state.mode });
}

// Questions available in the current mode.
function pool() {
  return filterByMode(state.questions, state.mode);
}

/* ---------- Special modes (top-left buttons): Minecraft, Pokémon ---------- */
// Each mode has its own theme class on <body>, texts, icon and unofficial-fan-quiz notice.
const MODES = {
  minecraft: { cls: 'mc', label: 'mcModeLabel', tagline: 'mcTagline', all: 'mcAllAbout', notice: 'unofficialNotice', icon: 'cube:grass' },
  pokemon: { cls: 'pk', label: 'pkModeLabel', tagline: 'pkTagline', all: 'pkAllAbout', notice: 'unofficialNoticePk', icon: 'pk:orb' },
};

function applyMode() {
  for (const [id, m] of Object.entries(MODES)) document.body.classList.toggle(m.cls, state.mode === id);
  renderCardsButton();
}

/* ---------- Pokémon cards (pop-up, only in Pokémon mode) ---------- */
function renderCardsButton() {
  cardsBtn.hidden = state.mode !== 'pokemon';
  if (cardsBtn.hidden) return;
  cardsBtn.replaceChildren(pictureElement('pk:card'));
  cardsBtn.setAttribute('aria-label', t('pkCardsOpen'));
  cardsBtn.title = t('pkCardsOpen');
  cardsBtn.onclick = openCards;
}

let cardsData = null;
function statRow(label, value, max, isTotal) {
  return el('div', { class: 'stat' + (isTotal ? ' total' : '') },
    el('dt', { text: label }),
    el('dd', { class: 'stat-num', text: String(value) }),
    isTotal ? null : el('dd', { class: 'stat-bar', 'aria-hidden': 'true' }, el('span', { style: 'width:' + Math.min(100, Math.round((value / max) * 100)) + '%' })));
}

function cardElement(c, index, total) {
  const D = cardsData;
  const name = pick(c.name);
  const labels = D.statLabels;
  const keys = ['hp', 'attack', 'defense', 'spAtk', 'spDef', 'speed'];
  return el('article', { class: 'pk-card', 'aria-roledescription': 'card', 'aria-label': name + ', ' + (index + 1) + ' / ' + total },
    // The frame colour contrasts with the sprite's main colour; the sprite is shifted and scaled so its visible part is centred.
    el('div', { class: 'pk-frame', style: '--pk-bg:' + (c.bg || '#dfe6ff') },
      el('img', {
        class: 'pk-card-img', src: 'img/pokemon/' + c.slug + '.png', alt: name, width: '256', height: '256',
        style: c.frame ? 'transform:translate(' + c.frame[0] + '%,' + c.frame[1] + '%) scale(' + c.frame[2] + ')' : null,
      })),
    el('h3', {}, name, el('span', { class: 'pk-num', text: ' #' + String(c.id).padStart(4, '0') })),
    el('p', { class: 'pk-types' }, ...c.types.map((tp) => el('span', { class: 'pk-type type-' + tp.toLowerCase(), text: pick(D.typeNames[tp]) }))),
    el('dl', { class: 'pk-stats' },
      ...keys.map((k, i) => statRow(pick(labels[k]), c.stats[i], 160, false)),
      statRow(pick(labels.total), c.stats.reduce((x, y) => x + y, 0), 0, true)));
}

async function openCards() {
  if (document.querySelector('dialog.cards-dialog')) return;
  try {
    cardsData = cardsData || await loadJson('data/pokemon-cards.json');
  } catch (err) {
    console.error(err);
    return;
  }
  const cards = cardsData.cards;
  const track = el('div', { class: 'card-track', tabindex: '0', role: 'group', 'aria-label': t('pkCardsTitle') }, ...cards.map((c, i) => cardElement(c, i, cards.length)));
  const counter = el('span', { class: 'card-count', 'aria-live': 'polite', text: '1 / ' + cards.length });
  const step = (dir) => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: dir * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  };
  let scrollTimer;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const i = Math.min(cards.length - 1, Math.max(0, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
      counter.textContent = (i + 1) + ' / ' + cards.length;
    }, 60);
  });
  const dialog = el('dialog', { class: 'cards-dialog', 'aria-labelledby': 'cards-h' },
    el('div', { class: 'cards-head' },
      el('h2', { id: 'cards-h', text: t('pkCardsTitle') }), counter),
    track,
    el('p', { class: 'cards-hint optional', text: t('pkSwipeHint') }),
    el('div', { class: 'cards-nav' },
      el('button', { type: 'button', class: 'secondary', 'aria-label': t('pkPrev'), onclick: () => step(-1) }, '‹'),
      el('button', { type: 'button', class: 'primary', autofocus: true, onclick: () => dialog.close() }, t('pkBack')),
      el('button', { type: 'button', class: 'secondary', 'aria-label': t('pkNext'), onclick: () => step(1) }, '›')));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

function renderModeButton() {
  modeBar.replaceChildren(
    // While a mode is on, only its own button is shown (to switch it off); the other mode's button is hidden.
    ...Object.entries(MODES).filter(([id]) => state.mode === 'normal' || state.mode === id).map(([id, m]) =>
      el('button', {
        type: 'button',
        class: 'mode-btn mode-' + m.cls,
        'aria-pressed': String(state.mode === id),
        'aria-label': t(m.label),
        onclick: () => toggleMode(id),
      }, pictureElement(m.icon), el('span', { text: t(m.label) }))),
  );
}

/* ---------- Logo: back to the landing page, with a warning during a game ---------- */
function renderLogo() {
  logoBtn.replaceChildren(logoElement());
  logoBtn.setAttribute('aria-label', t('logoLabel'));
  logoBtn.onclick = onLogoClick;
}

function inGame() {
  return state.screen === 'round' || state.screen === 'reveal';
}

function goHome() {
  state.screen = 'setup';
  state.setupStep = 'age';
  state.current = null;
  state.seen = new Set();
  state.roundNumber = 0;
  state.notice = '';
  render();
}

function onLogoClick() {
  // In Minecraft or Pokémon mode the logo goes back to the normal start page, which leaves the mode: ask first.
  if (MODES[state.mode] && (inGame() || state.screen === 'setup')) {
    const mode = t(MODES[state.mode].label);
    const dlg = el('dialog', { class: 'confirm', 'aria-labelledby': 'leave-h' },
      el('h2', { id: 'leave-h', text: t('leaveModeTitle', { mode }) }),
      el('p', { text: t(inGame() ? 'leaveModeBodyGame' : 'leaveModeBody', { mode }) }),
      el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'primary', autofocus: true, onclick: () => dlg.close() }, t('leaveModeStay', { mode })),
        el('button', { type: 'button', class: 'secondary', onclick: () => { dlg.close(); toggleMode(state.mode); } }, t('leaveConfirm'))));
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
    return;
  }
  if (!inGame()) {
    if (state.screen !== 'setup') goHome();
    return;
  }
  const dialog = el('dialog', { class: 'confirm', 'aria-labelledby': 'leave-h' },
    el('h2', { id: 'leave-h', text: t('leaveTitle') }),
    el('p', { text: t('leaveBody') }),
    el('div', { class: 'actions' },
      el('button', { type: 'button', class: 'primary', autofocus: true, onclick: () => dialog.close() }, t('leaveStay')),
      el('button', { type: 'button', class: 'secondary', onclick: () => { dialog.close(); goHome(); } }, t('leaveConfirm'))));
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

async function toggleMode(target) {
  const next = state.mode === target ? 'normal' : target;
  try {
    await ensureQuestions(next);
  } catch (err) {
    console.error(err);
    showError();
    return;
  }
  state.mode = next;
  state.setupStep = 'age';
  state.topicIds = [];
  state.seen = new Set();
  state.current = null;
  state.notice = '';
  state.screen = 'setup';
  persist();
  applyMode();
  renderModeButton();
  render();
}

/* ---------- Language bar ---------- */
function renderLangBar() {
  langBar.replaceChildren(
    ...LANGS.map((l) =>
      el('button', {
        type: 'button',
        class: 'lang-btn',
        lang: l.id,
        'aria-pressed': String(state.lang === l.id),
        'aria-label': l.name,
        text: l.label,
        onclick: () => switchLang(l.id),
      }),
    ),
  );
}

function switchLang(id) {
  state.lang = setLang(id);
  persist();
  document.title = t('appTitle');
  renderLangBar();
  renderModeButton();
  renderLogo();
  renderCardsButton();
  render(false);
}

/* ---------- Screens ---------- */
// Make every screen fit the viewport without scrolling: shrink text a little, then hide optional
// hints, then (last resort) pictures. The screen can still scroll if it is extremely cramped.
function fit() {
  const over = () => app.scrollHeight > app.clientHeight + 1;
  app.classList.remove('tight', 'tighter');
  const shrink = (from, to) => {
    for (let fs = from; fs >= to; fs -= 0.5) {
      app.style.setProperty('--fs', fs + 'px');
      if (!over()) return true;
    }
    return false;
  };
  app.style.removeProperty('--fs');
  if (!over()) return;
  if (shrink(17.5, 14.5)) return;
  app.classList.add('tight');
  if (shrink(17.5, 13)) return;
  app.classList.add('tighter');
  shrink(14, 11);
}

let fitTimer;
window.addEventListener('resize', () => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(fit, 120);
});

function render(moveFocus = true) {
  app.replaceChildren();
  // The Minecraft mode button is only offered before a game starts.
  modeBar.hidden = state.screen !== 'setup';
  const screens = { setup: renderSetup, round: renderRound, reveal: renderReveal, credits: renderCredits, end: renderEnd };
  screens[state.screen]();
  if (MODES[state.mode] && (state.screen === 'round' || state.screen === 'reveal')) {
    show(el('p', { class: 'disclaimer', text: t(MODES[state.mode].notice) }));
  }
  fit();
  if (moveFocus) focusHeading();
}

function startGame() {
  state.notice = '';
  state.seen = new Set();
  state.roundNumber = 0;
  state.played = 0;
  nextRound();
}

// Setup is two short steps in normal mode (age, then topics) so each fits on a phone screen without scrolling.
function renderSetup() {
  const cfg = MODES[state.mode];
  const mc = Boolean(cfg);
  const onTopics = !mc && state.age && state.setupStep === 'topics';
  const ageGroup = state.ageGroups.find((a) => a.id === state.age);
  const notice = state.notice ? el('p', { class: 'notice', role: 'status', text: state.notice }) : null;
  state.notice = '';
  const playButton = el('button', { type: 'button', class: 'primary', disabled: !state.age, onclick: startGame }, t('play'));

  if (onTopics) {
    const available = topicsWithQuestions(pool(), state.age);
    const topicButtons = state.topics.filter((tp) => available.has(tp.id)).map((tp) =>
      el('button', {
        type: 'button',
        class: 'choice',
        'aria-pressed': String(state.topicIds.includes(tp.id)),
        onclick: () => {
          state.topicIds = state.topicIds.includes(tp.id) ? state.topicIds.filter((id) => id !== tp.id) : [...state.topicIds, tp.id];
          persist();
          render(false);
        },
      }, el('span', { class: 'emoji', 'aria-hidden': 'true', text: tp.emoji }), pick(tp.label)));
    const surprise = el('button', {
      type: 'button',
      class: 'choice',
      'aria-pressed': String(state.topicIds.length === 0),
      onclick: () => { state.topicIds = []; persist(); render(false); },
    }, t('surprise'));
    show(
      notice,
      el('div', { class: 'age-bar' },
        el('span', { class: 'age-chip' }, el('span', { class: 'emoji', 'aria-hidden': 'true', text: ageGroup.emoji }), ' ' + pick(ageGroup.label)),
        el('button', { type: 'button', class: 'link', onclick: () => { state.setupStep = 'age'; render(); } }, t('changeAge'))),
      el('h1', { 'data-focus': true, text: t('chooseTopics') }),
      el('p', { class: 'hint optional', text: t('chooseTopicsHint') }),
      el('div', { class: 'choices topics' }, surprise, ...topicButtons),
      playButton,
    );
    return;
  }

  const ageButtons = state.ageGroups.map((ag) =>
    el('button', {
      type: 'button',
      class: 'choice',
      'aria-pressed': String(state.age === ag.id),
      onclick: () => {
        state.age = ag.id;
        const valid = new Set(topicsWithQuestions(pool(), ag.id));
        state.topicIds = state.topicIds.filter((id) => valid.has(id));
        state.setupStep = 'topics';
        persist();
        render(true);
      },
    }, el('span', { class: 'emoji', 'aria-hidden': 'true', text: ag.emoji }), pick(ag.label)));

  show(
    el('h1', { 'data-focus': true, text: t('appTitle') }),
    mc ? el('p', { class: 'mode-banner' }, pictureElement(cfg.icon), t(cfg.label)) : null,
    el('p', { class: 'lead optional', text: mc ? t(cfg.tagline) : t('tagline') }),
    notice,
    el('section', { class: 'grow', 'aria-labelledby': 'age-h' },
      el('h2', { id: 'age-h', text: t('chooseAge') }),
      el('div', { class: 'choices ages' }, ...ageButtons)),
    mc ? el('p', { class: 'hint optional', text: t(cfg.all) }) : null,
    mc ? el('p', { class: 'disclaimer', text: t(cfg.notice) }) : null,
    mc ? playButton : null,
    footer(),
  );
}

function footer() {
  return el('div', { class: 'footer' },
    el('button', { type: 'button', class: 'link', onclick: () => { state.screen = 'credits'; render(); } }, t('credits')),
    el('button', {
      type: 'button',
      class: 'link',
      onclick: async () => {
        clearPrefs();
        state.age = null;
        state.topicIds = [];
        state.mode = 'normal';
        await ensureQuestions('normal'); // the saved mode may have been Minecraft
        applyMode();
        renderModeButton();
        state.notice = t('resetDone');
        render(false);
      },
    }, t('reset')),
  );
}

function nextRound() {
  const eligible = getEligible(pool(), state.age, state.topicIds);
  if (!eligible.length) {
    state.notice = t('noQuestions');
    state.screen = 'setup';
    render();
    return;
  }
  const { question, reset } = pickNext(eligible, state.seen);
  if (reset) {
    state.seen = new Set();
    state.notice = t('allSeen');
  } else {
    state.notice = '';
  }
  state.seen.add(question.id);
  state.roundNumber += 1;
  const { order, lieDisplayIndex } = shuffleStatements(question);
  state.current = { q: question, order, lieDisplayIndex, chosen: null };
  state.screen = 'round';
  render();
}

function statementList(reveal) {
  const { q, order, lieDisplayIndex, chosen } = state.current;
  const text = localizeQuestion(q).statements;
  const items = order.map((origIdx, pos) => {
    const label = el('span', { class: 'stmt-text', text: text[origIdx] });
    const pic = pictureElement(q.images?.[origIdx]);
    const letter = el('span', { class: 'letter', 'aria-hidden': 'true', text: 'ABC'[pos] });
    if (!reveal) {
      return el('li', {}, el('button', {
        type: 'button',
        class: 'statement',
        onclick: () => {
          state.current.chosen = pos;
          state.played += 1;
          state.screen = 'reveal';
          render();
        },
      }, letter, pic, label));
    }
    const isLie = pos === lieDisplayIndex;
    const tags = [];
    tags.push(el('span', { class: `tag ${isLie ? 'lie' : 'true'}`, text: isLie ? `❌ ${t('theLie')}` : `✅ ${t('isTrue')}` }));
    if (pos === chosen) tags.push(el('span', { class: 'tag pick', text: `👆 ${t('yourPick')}` }));
    return el('li', {}, el('div', { class: `statement revealed ${isLie ? 'is-lie' : 'is-true'}${pos === chosen ? ' picked' : ''}` },
      letter, pic, el('span', { class: 'stmt-body' }, label, el('span', { class: 'tags' }, ...tags))));
  });
  return el('ol', { class: 'statements' }, ...items);
}

function renderRound() {
  show(
    el('p', { class: 'round-no', text: t('round', { n: state.roundNumber }) }),
    el('h1', { 'data-focus': true, text: t('whichLie') }),
    state.notice ? el('p', { class: 'notice', role: 'status', text: state.notice }) : null,
    el('p', { class: 'lead optional', text: t('tapLie') }),
    statementList(false),
    el('p', { class: 'hint optional', text: t('adultTip') }),
    el('div', { class: 'footer' },
      el('button', { type: 'button', class: 'link', onclick: goSetup }, t('change'))),
  );
}

function goSetup() {
  state.screen = 'setup';
  state.setupStep = state.age ? 'topics' : 'age';
  render();
}

function renderReveal() {
  const { q, lieDisplayIndex, chosen } = state.current;
  const correct = chosen === lieDisplayIndex;
  const { explanation } = localizeQuestion(q);
  show(
    el('p', { class: 'round-no', text: t('round', { n: state.roundNumber }) }),
    el('h1', { 'data-focus': true, class: `result ${correct ? 'good' : 'ok'}`, role: 'status', text: correct ? t('resultCorrect') : t('resultWrong') }),
    statementList(true),
    el('section', { class: 'why', 'aria-labelledby': 'why-h' },
      el('h2', { id: 'why-h', text: `💡 ${t('whyHeading')}` }),
      el('p', { text: explanation })),
    el('div', { class: 'actions' },
      el('button', { type: 'button', class: 'primary', onclick: nextRound }, t('next')),
      el('button', { type: 'button', class: 'secondary', onclick: goSetup }, t('change')),
      el('button', { type: 'button', class: 'secondary', onclick: () => { state.screen = 'end'; render(); } }, t('end'))),
  );
}

function renderEnd() {
  show(
    el('h1', { 'data-focus': true, text: t('appTitle') }),
    el('p', { class: 'lead', text: state.played ? t('thanks', { n: state.played }) : t('thanksNone') }),
    el('button', { type: 'button', class: 'primary', onclick: goSetup }, t('play')),
  );
}

// "Version 2026.12.16" plus the release date written in the player's language.
function versionBlock() {
  const v = state.version;
  if (!v) return null;
  let when = v.released;
  try { when = new Date(v.released + 'T00:00:00').toLocaleDateString(state.lang === 'zh-Hans' ? 'zh-CN' : state.lang, { year: 'numeric', month: 'long', day: 'numeric' }); } catch { /* keep ISO date */ }
  return el('p', { class: 'version' }, el('strong', { text: t('versionLabel') + ' ' + v.version }), ' · ' + t('releasedOn') + ' ' + when);
}

function renderCredits() {
  show(
    el('h1', { 'data-focus': true, text: t('creditsTitle') }),
    el('p', { class: 'lead', text: t('creditsBody') }),
    versionBlock(),
    el('section', { class: 'credits-info', 'aria-labelledby': 'contact-h' },
      el('h2', { id: 'contact-h', text: t('contactTitle') }),
      el('p', { text: 'Monan Yao' }),
      el('p', {}, el('a', { href: 'mailto:monan.yao@gmail.com', text: 'monan.yao@gmail.com' })),
      el('p', {}, el('a', { href: 'https://www.monanyao.com/', target: '_blank', rel: 'noopener noreferrer', text: 'www.monanyao.com' }))),
    el('button', { type: 'button', class: 'primary', onclick: goSetup }, t('back')),
  );
}

/* ---------- Bootstrap ---------- */
async function load() {
  const [ageGroups, topics] = await Promise.all([loadJson('data/age-groups.json'), loadJson('data/topics.json')]);
  state.ageGroups = ageGroups;
  state.topics = topics;
  try { state.version = await loadJson('data/version.json'); } catch { state.version = null; }
}

// Question files are loaded per mode, so normal play never downloads the Minecraft or Pokémon questions and each mode downloads only its own.
const loadedFiles = new Set();
async function ensureQuestions(mode) {
  const files = state.topics.filter((tp) => tp.file && !loadedFiles.has(tp.file) && modeOfTopic(tp.id) === mode);
  const lists = await Promise.all(files.map((tp) => loadJson(`data/questions/${tp.file}`)));
  files.forEach((tp) => loadedFiles.add(tp.file));
  state.questions.push(...lists.flat().filter((q) => q.reviewStatus === 'approved'));
}

function showError() {
  app.replaceChildren(
    el('h1', { 'data-focus': true, text: 'Oops! / 哎呀！' }),
    el('p', { class: 'lead', role: 'alert', text: t('loadError') === 'loadError' ? 'Oops! We could not load the game. 游戏加载失败了。' : t('loadError') }),
    location.protocol === 'file:'
      ? el('p', { class: 'hint', text: 'Tip / 提示: run "node scripts/serve.mjs" and open http://localhost:8080/ (the page cannot be opened directly from a file).' })
      : null,
    el('button', { type: 'button', class: 'primary', onclick: start }, t('retry') === 'retry' ? 'Retry / 重试' : t('retry')),
  );
}

async function start() {
  try {
    await loadI18n();
    const prefs = loadPrefs();
    state.lang = setLang(prefs.lang || detectLang());
    document.title = t('appTitle');
    renderLangBar();
    renderLogo();
    await load();
    state.mode = MODES[prefs.mode] ? prefs.mode : 'normal';
    await ensureQuestions(state.mode);
    applyMode();
    renderModeButton();
    if (prefs.age && state.ageGroups.some((a) => a.id === prefs.age)) {
      state.age = prefs.age;
      state.setupStep = 'topics';
      const valid = topicsWithQuestions(pool(), state.age);
      state.topicIds = (prefs.topicIds || []).filter((id) => valid.has(id));
    }
    state.screen = 'setup';
    render(false);
  } catch (err) {
    console.error(err);
    showError();
  }
}

start();
