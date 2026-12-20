// Runs a lesson page: story steps over an isometric scene, then (if the lesson has them)
// real-world scenarios and a quiz. The lesson file (lessons/<slug>.js) is plain data plus scene
// drawings; all lesson text is escaped here.
//
// Lesson vocabulary (anything else gets no special style):
//   step.tag:      Setup | Problem | Idea | Fix | Recap
//   callout.kind:  key | watch
//   changed:       ['+' | '-' | '!', text]
//   code:          { php, ts, sql, http, shell, … }: one tab per key
//   quiz item:     { q, options, answer, why, step: <step id>, code? }
import { esc } from './iso.js';

const $ = (sel) => document.querySelector(sel);

// Each lesson has its own small page (<slug>.html) with its own title, description and link
// preview. The layout below is shared by every lesson, so a change here reaches all of them.
// An old cached page may still carry the layout itself; then don't add it a second time.
if (!document.querySelector('main.grid')) document.body.insertAdjacentHTML('afterbegin', `
<header class="top">
  <a class="brand" href="../">Syed Mostain Ahmed</a>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="./">Interactive lessons</a><span aria-hidden="true">/</span><span id="lesson-title" aria-current="page">Lesson</span></nav>
  <div id="meta" class="meta"></div>
</header>
<main class="grid">
  <section class="stage-card" aria-label="Scene">
    <div class="stage-bar"><div id="metrics" class="metrics" aria-live="polite"></div><button type="button" id="code-toggle" class="btn ghost small" aria-expanded="false" aria-controls="code-panel" hidden>Show code</button></div>
    <div id="stage" class="stage"></div>
    <div id="code-panel" class="code-panel" hidden></div>
  </section>
  <aside class="panel">
    <div id="story" class="story" aria-live="polite"></div>
    <div class="nav-row">
      <button type="button" id="back" class="btn ghost">Back</button>
      <button type="button" id="next" class="btn">Next</button>
    </div>
    <p class="keys"><kbd>←</kbd> <kbd>→</kbd> step through</p>
  </aside>
  <nav class="timeline-card" aria-label="Steps in this lesson">
    <div class="tl-head"><span>In this lesson</span><span id="progress-label"></span></div>
    <ol id="timeline" class="timeline"></ol>
  </nav>
  <aside class="learn-card" aria-label="What you will learn">
    <h3>You'll learn</h3>
    <ul id="learn-list" class="learn-list"></ul>
  </aside>
</main>`);

const slug = document.body.dataset.lesson;
// The page loads engine.js?v=N; the lesson file gets the same version, so a browser never mixes
// a new engine with an old cached lesson (or the other way round).
const version = new URL(import.meta.url).search;
const lesson = (await import(`./lessons/${slug}.js${version}`)).default;

// Progress stays in this browser only (seen steps, best quiz score). Nothing is sent anywhere.
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: this visit only */ } };
const KEY = `learn.${slug}`;
const saved = load(KEY, {});
saved.seen = new Set(saved.seen || []);
const persist = () => store(KEY, { ...saved, seen: [...saved.seen] });

// Inline markdown: **bold**, *italic*, `code`. Escaped first, so lesson text can't inject markup.
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
const paras = (s) => String(s).split(/\n{2,}/).map((p) => `<p>${inline(p)}</p>`).join('');

const STEPS = lesson.steps.length;
const stepNumber = new Map(lesson.steps.map((s, i) => [s.id, i + 1]));
const QUIZ = lesson.quiz || [];
const PASS = lesson.pass ?? Math.ceil(QUIZ.length * 0.7);

// The pages of a lesson: every story step, then the practice pages this lesson has.
const PAGES = [
  ...lesson.steps.map((s, i) => ({ id: String(i + 1), short: s.short, node: String(i + 1), render: () => renderStep(i) })),
  ...(lesson.scenarios?.length ? [{ id: 'scenarios', short: 'Scenarios', node: '✎', practice: true, render: renderScenarios }] : []),
  ...(QUIZ.length ? [{ id: 'quiz', short: 'Quiz', node: '?', practice: true, render: renderQuiz }] : []),
];
const pageIndex = (id) => PAGES.findIndex((p) => p.id === id);

// ---------- page frame ----------
document.title = `${lesson.title} · Interactive lesson · Syed Mostain Ahmed`;
$('#lesson-title').textContent = lesson.title;
$('#meta').innerHTML = `<span class="chip">${lesson.minutes} min</span><span class="chip">${esc(lesson.level)}</span><span class="chip">${STEPS} steps${PAGES.length > STEPS ? ' + practice' : ''}</span>`;
$('#learn-list').innerHTML = lesson.learn.map((l, i) => `<li data-learn="${i}">${esc(l)}</li>`).join('');

// ---------- scenes ----------
let sceneName = null;
const viewBoxes = new Map(); // measured once per scene: hidden parts only fade, so the size never changes
function showScene(name) {
  if (name === sceneName) return;
  sceneName = name;
  const stage = $('#stage');
  stage.innerHTML = lesson.scenes[name];
  const svg = stage.querySelector('svg');
  if (!viewBoxes.has(name)) {
    const b = svg.querySelector('.content').getBBox();
    const pad = 36;
    viewBoxes.set(name, `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
  }
  svg.setAttribute('viewBox', viewBoxes.get(name));
  svg.classList.add('enter');
  requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('enter')));
}
function applyStep(step) {
  const show = new Set(step.show);
  const focus = step.focus ? new Set(step.focus) : null;
  for (const el of $('#stage').querySelectorAll('[data-k]')) {
    const k = el.dataset.k;
    el.classList.toggle('off', !show.has(k));
    el.classList.toggle('dim', show.has(k) && focus !== null && !focus.has(k));
  }
}

function metrics(list = []) {
  const old = new Map([...document.querySelectorAll('#metrics .metric')].map((el) => [el.dataset.label, el.dataset.value]));
  $('#metrics').innerHTML = list.map((m) => `<div class="metric${m.tone ? ` m-${m.tone}` : ''}${old.has(m.label) && old.get(m.label) !== m.value ? ' changed' : ''}" data-label="${esc(m.label)}" data-value="${esc(m.value)}"><span>${esc(m.label)}</span><strong>${esc(m.value)}</strong></div>`).join('');
}

// ---------- code blocks: one tab per language the lesson gives ----------
const LANG_LABELS = { php: 'PHP', ts: 'TypeScript', js: 'JavaScript', sql: 'SQL', http: 'HTTP', shell: 'Shell' };
let lang = load('learn.lang', 'php');
const pickLang = (code) => (code[lang] !== undefined ? lang : Object.keys(code)[0]);
function codeBlock(code) {
  if (!code) return '';
  const langs = Object.keys(code);
  const shown = pickLang(code);
  const tabs = langs.map((l) => (langs.length > 1
    ? `<button type="button" role="tab" aria-selected="${l === shown}" data-lang="${l}">${LANG_LABELS[l] || esc(l)}</button>`
    : `<span>${LANG_LABELS[l] || esc(l)}</span>`)).join('');
  return `<div class="code" data-code="${esc(JSON.stringify(code))}"><div class="code-tabs"${langs.length > 1 ? ' role="tablist" aria-label="Language"' : ''}>${tabs}</div><pre><code>${esc(code[shown])}</code></pre></div>`;
}
function switchLang(to) {
  lang = to;
  store('learn.lang', lang);
  for (const box of document.querySelectorAll('.code[data-code]')) {
    const code = JSON.parse(box.dataset.code);
    const shown = pickLang(code);
    box.querySelector('code').textContent = code[shown];
    box.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.lang === shown)));
  }
}

// The step's code sits in the scene card, behind a "Show code" button, so the story stays short.
let codeOpen = false;
function showCode(code) {
  const toggle = $('#code-toggle');
  const panel = $('#code-panel');
  toggle.hidden = !code;
  panel.hidden = !code || !codeOpen;
  panel.innerHTML = codeBlock(code);
  toggle.textContent = codeOpen ? 'Hide code' : 'Show code';
  toggle.setAttribute('aria-expanded', String(Boolean(code) && codeOpen));
}

// ---------- story steps ----------
function renderStep(i) {
  const step = lesson.steps[i];
  document.body.classList.remove('practice');
  showScene(step.scene);
  applyStep(step);
  metrics(step.metrics);
  const callout = step.callout ? `<div class="callout c-${step.callout.kind}"><span>${step.callout.kind === 'watch' ? 'Watch out' : 'Key idea'}</span><p>${inline(step.callout.text)}</p></div>` : '';
  const changed = step.changed ? `<div class="changed"><span>What changed</span><ul>${step.changed.map(([kind, t]) => `<li class="ch-${kind === '+' ? 'add' : kind === '-' ? 'del' : 'warn'}">${inline(t)}</li>`).join('')}</ul></div>` : '';
  const recap = step.recap ? `<ul class="recap">${step.recap.map((r) => `<li>${inline(r)}</li>`).join('')}</ul>` : '';
  $('#story').innerHTML = `
    <div class="story-head"><span class="step-count">Step ${i + 1} of ${STEPS}</span><span class="step-tag t-${step.tag.toLowerCase()}">${esc(step.tag)}</span></div>
    <h2>${esc(step.title)}</h2>
    <div class="story-text">${(step.text || []).map((t) => `<p>${inline(t)}</p>`).join('')}${recap}</div>
    ${callout}${changed}`;
  showCode(step.code);
  saved.seen.add(String(i + 1));
  if (step.learn !== undefined) saved.learned = Math.max(saved.learned ?? -1, step.learn);
  persist();
}

// ---------- practice pages share one frame: the content left, a short guide right ----------
function practice(tag, title, guideHtml, bodyHtml) {
  document.body.classList.add('practice');
  sceneName = null;
  metrics();
  showCode(null);
  $('#stage').innerHTML = `<div class="practice-body">${bodyHtml}</div>`;
  $('#story').innerHTML = `<div class="story-head"><span class="step-count">Practice</span><span class="step-tag t-practice">${esc(tag)}</span></div>
    <h2>${esc(title)}</h2>${guideHtml}`;
}
const quizNote = () => `<div class="callout c-key"><span>Pass mark</span><p>${PASS} of ${QUIZ.length}. Below that, you'll get the exact steps to look at again.</p></div>`;

const scratch = {};
function renderScenarios() {
  practice('Scenarios', 'Think like you\'re in the interview',
    `<div class="story-text"><p>Each scenario is a short story with a problem. Say your answer out loud or type it, then open the model answer.</p><p>Look at <strong>the trap</strong>: it is the answer most people give first.</p></div>${QUIZ.length ? quizNote() : ''}`,
    `<h2>Real-world scenarios</h2>
    <p class="lead">These are the kind of situations interviewers describe. Write your answer first, then compare.</p>
    ${lesson.scenarios.map((s, i) => `<article class="scenario">
      <h3><span>${i + 1}</span>${esc(s.title)}</h3>
      <div class="sc-story">${paras(s.story)}</div>
      <ol class="sc-asks">${s.asks.map((a) => `<li>${inline(a)}</li>`).join('')}</ol>
      <label class="sc-scratch"><span>Your answer (only on this page, not sent anywhere)</span><textarea rows="3" data-i="${i}">${esc(scratch[i] || '')}</textarea></label>
      <details><summary>Show the model answer</summary><div>${paras(s.answer)}<p class="trap"><strong>The trap:</strong> ${inline(s.trap)}</p></div></details>
    </article>`).join('')}`);
  saved.seen.add('scenarios');
  persist();
}

let quiz = { at: 0, picks: [] };
const scoreOf = () => quiz.picks.filter((p, i) => p === QUIZ[i].answer).length;
function renderQuiz() {
  if (quiz.at >= QUIZ.length) { renderResult(); return; }
  const q = QUIZ[quiz.at];
  const picked = quiz.picks[quiz.at];
  const answered = picked !== undefined;
  const right = picked === q.answer;
  practice('Quiz', 'Check what stuck',
    `<div class="story-text"><p>Pick one answer. You'll see right away if it's correct, with a short reason.</p><p>Score so far: <strong>${scoreOf()} of ${quiz.at + (answered ? 1 : 0)}</strong></p></div>${quizNote()}`,
    `<div class="quiz">
    <div class="q-progress" aria-hidden="true">${QUIZ.map((x, i) => `<span class="${i < quiz.at ? (quiz.picks[i] === x.answer ? 'right' : 'wrong') : i === quiz.at ? 'now' : ''}"></span>`).join('')}</div>
    <p class="q-count">Question ${quiz.at + 1} of ${QUIZ.length}</p>
    ${codeBlock(q.code)}
    <fieldset class="q${answered ? ' answered' : ''}">
      <legend>${inline(q.q)}</legend>
      ${q.options.map((o, i) => `<button type="button" class="opt${answered && i === q.answer ? ' right' : ''}${answered && i === picked && !right ? ' wrong' : ''}" data-opt="${i}"${answered ? ' disabled' : ''}><span class="opt-key">${'ABCDEF'[i]}</span>${inline(o)}</button>`).join('')}
    </fieldset>
    ${answered ? `<div class="feedback ${right ? 'fb-right' : 'fb-wrong'}" role="status">
      <strong>${right ? 'Correct.' : `Not quite. The right answer is ${'ABCDEF'[q.answer]}: ${inline(q.options[q.answer])}`}</strong>
      <p>${inline(q.why)}</p>
      <button type="button" class="btn" data-action="next-q">${quiz.at + 1 < QUIZ.length ? 'Next question' : 'See my score'}</button>
    </div>` : ''}
    </div>`);
  if (answered) $('#stage').querySelector('[data-action="next-q"]').focus();
}
function renderResult() {
  const score = scoreOf();
  const total = QUIZ.length;
  const pass = score >= PASS;
  const missed = [...new Set(QUIZ.filter((q, i) => quiz.picks[i] !== q.answer).map((q) => stepNumber.get(q.step)).filter(Boolean))].sort((a, b) => a - b);
  saved.best = Math.max(saved.best ?? 0, score);
  persist();
  practice('Result', pass ? 'Well done' : 'Revise, then retry',
    `<div class="story-text"><p>${pass ? 'Next, try explaining each idea out loud with your own example. That is what interviewers listen for.' : 'Open each step listed, read the key idea, then take the quiz again. Most people pass on the second try.'}</p></div>`,
    `<div class="score ${pass ? 'pass' : 'low'}"><strong>${score}</strong><span>/ ${total}</span></div>
    <h2>${score === total ? 'Perfect score.' : pass ? 'You have the basics.' : 'Worth one more pass.'}</h2>
    <p class="lead">${pass ? 'You can explain these ideas in an interview. ' : `Scores under ${PASS} mean a few ideas haven't landed yet. That's normal on a first try. `}${missed.length ? 'Look again at the steps you missed:' : ''}</p>
    ${missed.length ? `<ul class="revise-list">${missed.map((n) => `<li><a href="#/${n}">Step ${n}: ${esc(lesson.steps[n - 1].title)}</a></li>`).join('')}</ul>` : ''}
    <div class="actions"><button type="button" class="btn" data-action="retry">Try the quiz again</button><a class="btn ghost" href="#/1">Back to the start</a></div>
    <p class="best">Your best score on this device: ${saved.best} / ${total}</p>`);
}

// ---------- routing, timeline, controls ----------
const current = () => { const id = (location.hash.match(/^#\/(\w+)/) || [])[1]; return pageIndex(id) >= 0 ? id : '1'; };
function render() {
  const at = pageIndex(current());
  PAGES[at].render();
  // A faded bottom edge tells the reader the story text continues below.
  const story = $('#story');
  story.scrollTop = 0;
  story.classList.toggle('more', story.scrollHeight > story.clientHeight + 2);
  $('#timeline').innerHTML = PAGES.map((p, i) => `<li class="${i === at ? 'now' : ''}${saved.seen.has(p.id) && i !== at ? ' seen' : ''}${p.practice ? ' practice-node' : ''}"><a href="#/${p.id}"${i === at ? ' aria-current="step"' : ''}><span class="node">${p.node}</span><span class="node-label">${esc(p.short)}</span></a></li>`).join('');
  const learned = saved.learned ?? -1;
  document.querySelectorAll('[data-learn]').forEach((li) => li.classList.toggle('done', Number(li.dataset.learn) <= learned));
  const next = PAGES[at + 1];
  $('#back').disabled = at === 0;
  $('#next').disabled = !next;
  $('#next').textContent = next ? `Next: ${next.short}` : 'Done';
  $('#progress-label').textContent = `${at + 1} / ${PAGES.length}`;
  // Scroll only the strip (scrollIntoView would also scroll the page down to it).
  const strip = $('#timeline');
  const now = strip.querySelector('.now');
  if (now) strip.scrollLeft = now.offsetLeft - (strip.clientWidth - now.offsetWidth) / 2;
}
const go = (delta) => { const to = PAGES[pageIndex(current()) + delta]; if (to) location.hash = `#/${to.id}`; };

$('#back').addEventListener('click', () => go(-1));
$('#next').addEventListener('click', () => go(1));
document.addEventListener('keydown', (e) => {
  if (e.target.closest('textarea, input') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
});
document.addEventListener('input', (e) => { if (e.target.dataset.i !== undefined) scratch[e.target.dataset.i] = e.target.value; });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'code-toggle') { codeOpen = !codeOpen; render(); }
  else if (b.dataset.lang) switchLang(b.dataset.lang);
  else if (b.classList.contains('opt')) { quiz.picks[quiz.at] = Number(b.dataset.opt); renderQuiz(); }
  else if (b.dataset.action === 'next-q') { quiz.at += 1; renderQuiz(); }
  else if (b.dataset.action === 'retry') { quiz = { at: 0, picks: [] }; renderQuiz(); }
});
// Visitor counter: the lesson page tells GoatCounter to add the step to the path (#/3, #/quiz).
// GoatCounter counts the first step itself; count each step change here.
window.addEventListener('hashchange', () => { render(); window.goatcounter.count?.(); });
render();
