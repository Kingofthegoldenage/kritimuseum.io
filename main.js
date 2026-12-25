// Page logic: story panel, library view, hall buttons and links. The 3D part lives in gallery.js.
import { HALLS, WORKS } from './data.js';
import { LANGS, say, sorry, gaps, isRtl, fontOf } from './i18n.js';
import { translate } from './translate.js';

const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const hallOf = w => HALLS.find(h => h.id === w.hall);
let gallery = null, current = null, lib = false, returnTo = null, place = -1;

// --- Language ---
// Menu words come from i18n.js. Everything else is translated when it is first needed, and stays English until then.
let lang = 'en', blocked = false, drawTimer = 0; const got = {}, asked = new Set();
try { const s = localStorage.getItem('lang'); if (LANGS[s]) lang = s; } catch {}
const PAGE = { courtyard: 'Front garden', above: 'From above', ways: 'Doors to every hall', model: 'Drag to turn the building. Scroll or pinch to move closer. Tap a hall to walk into it.', artist: 'Artist', unknown: 'Not recorded', material: 'Material', size: 'Real size', photo: 'Photo', museum: 'Museum', number: 'Number', rights: 'Image rights', original: 'See the original photo', record: 'See the museum’s record', wall: 'See it on the wall', one: '1 artwork', many: '{n} artworks', none: 'Nothing matches. Try a place, a material or a name.', held: 'Look anywhere, and click what the centre dot points at. Hold Shift to walk faster, and press Space to jump. Press Esc to get the mouse back for the buttons.', mouse: 'Move the mouse to look around. Click once to hold it in the centre. Click the doors to go in, the floor to walk, or an artwork to read its story. Walk with the arrow keys, hold Shift to go faster and press Space to jump.', hint: 'Try bronze, Krishna or Mathura', larger: '(shown much larger than life)', poem: 'The poem', meaning: 'What it means', tale: 'The story', source: 'Read more at the source', camOn: 'Camera on. Press Esc for the normal cursor.', camOff: 'Normal cursor. Click the view or press C for the camera.' };
document.querySelectorAll('[data-t]').forEach(e => { PAGE[e.dataset.t] = e.textContent; });
const has = id => got[lang + ' ' + id], page = k => has('page')?.[k] || PAGE[k], ui = k => has('page')?.[k] && gaps(lang)[k] ? has('page')[k] : say(lang, k);
const hallText = h => ({ dates: h.dates, intro: h.intro, ...has('hall-' + h.id)?.hall, name: ui(h.id) }), workText = w => has('hall-' + w.hall)?.works[w.id] || w;
async function fetchText(id, text) { const l = lang, v = await translate(l, id, text); got[l + ' ' + id] = v; return v; }
// Background texts: ask once, and stop asking if translation is not possible.
function need(id, text) { const k = lang + ' ' + id; if (lang === 'en' || blocked || got[k] || asked.has(k)) return; asked.add(k); const l = lang; fetchText(id, text).then(() => { if (l === lang) { clearTimeout(drawTimer); drawTimer = setTimeout(refresh, 120); } }, () => { blocked = true; }); }
const needHall = h => need('hall-' + h.id, { hall: { dates: h.dates, intro: h.intro }, works: Object.fromEntries(WORKS.filter(w => w.hall === h.id).map(w => [w.id, { title: w.title, date: w.date }])) });
const storyText = w => ({ place: w.place, see: w.see, then: w.then, why: w.why, material: w.material, ...(w.artist && { artist: w.artist }), ...(w.size && { size: w.size }), ...(w.tale && { tale: w.tale }) });
const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) needHall(HALLS.find(h => h.id === e.target.dataset.hall)); }, { rootMargin: '200px' });
function refresh() {
  const rtl = isRtl(lang), font = fontOf(lang); document.documentElement.lang = lang; document.body.classList.toggle('tr', lang !== 'en');
  document.body.style.setProperty('--script', font ? `"${font}"` : 'Mukta');
  for (const id of ['story', 'library', 'help', 'title', 'enter']) $(id).dir = rtl ? 'rtl' : 'ltr';
  for (const [id, k] of [['title', 'title'], ['to-walk', 'walk'], ['to-library', 'library'], ['to-over', 'overview'], ['enter', 'enter'], ['prev', 'prev'], ['next', 'next'], ['s-close', 'close'], ['l-q', 'search'], ['l-hall', 'hall'], ['l-every', 'every']]) $(id).textContent = ui(k);
  $('s-close').removeAttribute('aria-label'); $('q').placeholder = page('hint'); $('hall-pick').options[0].textContent = ui('all');
  helpText();
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = page(e.dataset.t); });
  [...$('halls').children].forEach((b, j) => { const t = j > 2 ? hallText(HALLS[j - 3]) : j === 2 ? { name: ui('court'), dates: page('ways') } : j ? { name: ui('entrance'), dates: page('courtyard') } : { name: ui('overview'), dates: page('above') }; b.children[0].textContent = t.name; b.children[1].textContent = t.dates; if (j > 2) $('hall-pick').options[j - 2].textContent = t.name; });
  drawShelves(); gallery?.relabel();
}
async function setLang(l) {
  lang = l; blocked = false; asked.clear(); $('lang').value = l; try { localStorage.setItem('lang', l); } catch {}
  const f = fontOf(l); if (f && ![...document.querySelectorAll('link[data-font]')].some(x => x.dataset.font === f)) { const k = document.createElement('link'); k.rel = 'stylesheet'; k.dataset.font = f; k.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@400;700&display=swap'; const done = new Promise(r => { k.onload = k.onerror = r; setTimeout(r, 4000); }); document.head.append(k); await done; await Promise.race([Promise.all([400, 700].map(w => document.fonts.load(w + ' 40px "' + f + '"', say(l, 'title') + say(l, 'help')))), new Promise(r => setTimeout(r, 4000))]).catch(() => {}); if (l !== lang) return; }
  refresh(); if (l !== 'en') { const w = current && !$('story').hidden && WORKS.find(x => x.id === current); need('page', { ...PAGE, ...gaps(l) }); needHall(w ? hallOf(w) : HALLS[Math.max(0, gallery?.hall() ?? 0)]); }
  if (!$('story').hidden) open(current);
}

function setHash(id) { history.replaceState(null, '', id ? '#' + id : '#walk'); }

function showStory(w, english = lang === 'en') {
  const l = lang, sid = 'story-' + w.id, tr = english ? null : has(sid), x = tr || w, t = english ? w : workText(w), L = english ? k => say('en', k) : ui, P = english ? k => PAGE[k] : page;
  const b = $('s-body'); b.replaceChildren();
  const title = el('h2', t.title); title.id = 's-title'; b.append(title);
  const note = el('p', '', 'note');
  if (l !== 'en') {
    b.append(note);
    if (english) { const s = el('button', LANGS[l][0]); s.onclick = () => showStory(w, false); note.append(s); }
    else if (tr) { const s = el('button', ui('orig')); s.onclick = () => showStory(w, true); note.append(el('span', ui('note')), s); }
    else { note.append(el('span', ui('wait'))); needHall(hallOf(w)); const here = () => current === w.id && lang === l && !$('story').hidden && note.isConnected; fetchText(sid, storyText(w)).then(() => { if (here()) { const y = $('story').scrollTop; showStory(w); $('story').scrollTop = y; } }, () => { if (here()) note.textContent = sorry(l); }); }
  }
  b.append(el('p', t.date + ', ' + x.place, 'when'));
  if (w.poem) { const p = el('p', w.poem, 'poem'); p.lang = w.tongue; p.dir = isRtl(w.tongue) && !/[a-z]/.test(w.poem) ? 'rtl' : 'ltr'; b.append(el('h3', P('poem')), p); }
  for (const k of [...(w.tale ? ['tale'] : []), 'see', 'then', 'why']) { const p = el('p', x[k]); if (!tr && l !== 'en') { p.lang = 'en'; p.dir = 'ltr'; } b.append(el('h3', k === 'tale' ? P('tale') : k === 'see' && w.poem ? P('meaning') : L(k)), p); }
  const dl = el('dl');
  const rows = [['artist', x.artist || w.artist || P('unknown')], ['material', x.material], ...(w.size ? [['size', x.size]] : []), ...(w.photo ? [['photo', w.photo + ', via Wikimedia Commons. Resized.']] : [['museum', w.museum], ...(w.number ? [['number', w.number]] : [])]), ['rights', w.licence]];
  for (const [k, v] of rows) { const d = el('dd', v); if (k === 'rights' && w.licenceUrl) { const a = el('a', v); a.href = w.licenceUrl; a.target = '_blank'; a.rel = 'noopener'; d.replaceChildren(a); } dl.append(el('dt', P(k)), d); }
  const a = el('a', P(w.poem ? 'source' : w.photo || w.scan ? 'original' : 'record')); if (w.url) a.href = w.url; a.target = '_blank'; a.rel = 'noopener';
  b.append(dl); if (w.url) b.append(a);
  if (lib && gallery) { const p = el('p'); p.style.marginTop = '16px'; const s = el('button', P('wall')); s.style.cssText = 'background:#8e1538;color:#fff'; s.onclick = () => { setView(false); open(w.id); }; p.append(s); b.append(p); }
  $('story').hidden = false; $('story').scrollTop = 0; $('help').hidden = true;
}
function open(id) {
  const w = WORKS.find(x => x.id === id); if (!w) return;
  if ($('story').hidden) returnTo = document.activeElement;
  current = id; showStory(w); setHash(id);
  if (gallery && !lib) gallery.goToWork(id);
  $('s-body').focus({ preventScroll: true });
}
function closeStory() {
  if ($('story').hidden) return;
  $('story').hidden = true; setHash(lib ? 'library' : ''); gallery?.release();
  (returnTo?.isConnected ? returnTo : $('scene')).focus({ preventScroll: true });
}
function step(d) {
  let i = WORKS.findIndex(w => w.id === current);
  if (i < 0) { const h = gallery ? Math.max(0, gallery.hall()) : 0; i = WORKS.findIndex(w => w.hall === HALLS[h].id) - (d > 0 ? 1 : 0); }
  open(WORKS[(i + d + WORKS.length) % WORKS.length].id);
}
function markView() { const over = !lib && place === -2; $('to-library').setAttribute('aria-pressed', lib); $('to-over').setAttribute('aria-pressed', over); $('to-walk').setAttribute('aria-pressed', !lib && !over); }
function setView(toLib) {
  if (!toLib && !gallery) return;
  lib = toLib; $('story').hidden = true; gallery?.release();
  document.body.classList.toggle('lib', lib); $('library').hidden = !lib;
  markView();
  gallery?.pause(lib); setHash(lib ? 'library' : ''); camNote();
}
function goOver() { $('story').hidden = true; current = null; gallery?.overview(); setHash('overview'); }
function goHall(i) { $('story').hidden = true; current = null; gallery?.release(); gallery?.goToHall(i); setHash(i === -3 ? 'court' : i < 0 ? 'entrance' : 'hall-' + HALLS[i].id); }
// place is -2: overview, -1: outside the entrance, -3: central court, 0 and up: the halls
let holding = false, quiet = 0;
const helpText = () => { camNote(); $('help').textContent = holding ? page('held') : place === -2 ? page('model') : matchMedia('(hover: hover) and (pointer: fine)').matches && (lang === 'en' || has('page')?.mouse) ? page('mouse') : ui('help'); };
// The note that says how to switch between the camera and the normal cursor.
const mouseUser = matchMedia('(any-hover: hover) and (any-pointer: fine)');
function camNote() { $('cam').hidden = !gallery || lib || place === -2 || !$('story').hidden || !mouseUser.matches; $('cam').textContent = page(holding ? 'camOn' : 'camOff'); $('cam').classList.toggle('on', holding); }
function markHall(i) {
  if (gallery) needHall(HALLS[Math.max(0, i)]);
  if (i === -2) $('help').hidden = false; else if (place === -2) $('help').hidden = true;
  place = i; helpText(); markView(); $('enter').hidden = i !== -1; i = i < 0 ? { '-2': 0, '-1': 1, '-3': 2 }[i] : i + 3; // the first three buttons are the overview, the entrance and the court
  [...$('halls').children].forEach((b, j) => b.setAttribute('aria-current', i === j));
  const b = $('halls').children[i], box = $('halls'); box.scrollTo({ left: b.offsetLeft - box.offsetLeft - (box.clientWidth - b.clientWidth) / 2 });
}

function drawShelves() {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean), pick = $('hall-pick').value;
  const hit = WORKS.filter(w => { if (pick && w.hall !== pick) return false;
    const t = [w.title, w.date, w.place, w.material, w.artist, w.museum, w.see, w.then, w.why, w.tale, w.poem, hallOf(w).name, workText(w).title, workText(w).date, ui(w.hall), ...Object.values(has('story-' + w.id) || {})].join(' ').toLowerCase(); return words.every(x => t.includes(x)); });
  $('count').textContent = hit.length === 1 ? page('one') : hit.length ? (page('many').includes('{n}') ? page('many').replace('{n}', hit.length) : String(hit.length)) : page('none');
  seen.disconnect();
  $('shelves').replaceChildren(...HALLS.filter(h => hit.some(w => w.hall === h.id)).map(h => {
    const s = el('section', '', 'shelf'), ul = el('ul'), ht = hallText(h); s.dataset.hall = h.id; s.append(el('h3', ht.name + ', ' + ht.dates), el('p', ht.intro), ul); if (lang !== 'en') seen.observe(s);
    for (const w of hit.filter(x => x.hall === h.id)) {
      const li = el('li'), b = el('button', '', 'card'), im = el('img'); im.src = 'img/' + w.id + '.jpg'; im.alt = ''; im.loading = 'lazy';
      b.append(im, el('b', workText(w).title), el('span', workText(w).date)); b.onclick = () => open(w.id); li.append(b); ul.append(li);
    } return s; }));
}
function route() {
  const h = location.hash.slice(1);
  if (h === 'library') setView(true);
  else if (h === 'overview') { if (gallery) { if (lib) setView(false); goOver(); } }
  else if (h === 'entrance') { if (gallery) { if (lib) setView(false); goHall(-1); } }
  else if (h === 'court') { if (gallery) { if (lib) setView(false); goHall(-3); } }
  else if (WORKS.some(w => w.id === h)) { if (lib && gallery) setView(false); open(h); }
  else if (h.startsWith('hall-')) { const i = HALLS.findIndex(x => 'hall-' + x.id === h); if (i >= 0 && gallery) { if (lib) setView(false); goHall(i); } }
}

{ const b = el('button'); b.append(el('b', 'Overview'), el('span', 'From above')); b.onclick = goOver; $('halls').append(b); }
{ const b = el('button'); b.append(el('b', 'Entrance'), el('span', 'Front garden')); b.onclick = () => goHall(-1); $('halls').append(b); }
{ const b = el('button'); b.append(el('b', 'Central court'), el('span', 'Doors to every hall')); b.onclick = () => goHall(-3); $('halls').append(b); }
HALLS.forEach((h, i) => {
  const b = el('button'); b.append(el('b', h.name), el('span', h.dates)); b.onclick = () => goHall(i); $('halls').append(b);
  const o = el('option', h.name); o.value = h.id; $('hall-pick').append(o);
});
for (const [k, [own, en]] of Object.entries(LANGS)) { const o = el('option', own === en ? en : own + ', ' + en); o.value = k; $('lang').append(o); }
$('lang').onchange = e => setLang(e.target.value);
$('q').oninput = $('hall-pick').onchange = drawShelves;
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
$('s-close').onclick = () => { closeStory(); if (!lib) gallery?.hold(); };
$('enter').onclick = () => { $('help').hidden = true; goHall(-3); gallery?.hold(); };
$('to-library').onclick = () => setView(true); $('to-walk').onclick = () => { const over = place === -2; if (lib) setView(false); if (over) goHall(-1); };
$('to-over').onclick = () => { if (lib) setView(false); goOver(); };
let freedAt = 0;
addEventListener('keydown', e => {
  const open = !$('story').hidden; if (e.key === 'Escape') closeStory();
  // C, or Escape where the browser allows it, turns the camera on.
  if (!open && !holding && !lib && place !== -2 && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,select') && (e.key.toLowerCase() === 'c' || e.key === 'Escape' && performance.now() - freedAt > 1300)) gallery?.hold();
});
new MutationObserver(camNote).observe($('story'), { attributes: true, attributeFilter: ['hidden'] });
addEventListener('hashchange', route);
const barSize = new ResizeObserver(() => document.body.style.setProperty('--bar', $('bar').offsetHeight + 'px')); barSize.observe($('bar'));
markHall(-1); drawShelves();

try {
  await Promise.race([Promise.all(['110px "Rozha One"', '56px Mukta', '700 46px Mukta'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const { createGallery } = await import('./gallery.js');
  gallery = createGallery($('scene'), HALLS, WORKS, {
    words: () => ({ hall: hallText, work: workText, larger: page('larger'), court: ui('court'), title: lang === 'en' ? '' : ui('title'), font: fontOf(lang) ? `"${fontOf(lang)}",` : '', rtl: isRtl(lang) }),
    onWork: open, onHall: markHall, onVisit: goHall, panel: () => $('story').hidden ? null : $('story').getBoundingClientRect(),
    onHold: on => { holding = on; if (!on) freedAt = performance.now(); $('aim').hidden = !on; helpText(); clearTimeout(quiet); $('help').hidden = !on; if (on) quiet = setTimeout(() => { $('help').hidden = true; }, 7000); },
    onAim: on => $('aim').classList.toggle('on', on),
    onMove: () => { $('help').hidden = true; },
    onLoad: (n, all) => { $('status').textContent = n < all ? `Hanging artwork ${n} of ${all}` : ''; }
  });
  camNote(); if (lang !== 'en') await setLang(lang);
  // Every visit starts outside the entrance. Only a fresh link to one artwork opens that artwork.
  if (performance.getEntriesByType('navigation')[0]?.type !== 'reload' && WORKS.some(w => w.id === location.hash.slice(1))) route(); else setHash('entrance');
} catch (err) {
  console.error(err);
  $('to-walk').disabled = $('to-over').disabled = true; $('to-walk').title = '3D is not available in this browser'; setView(true); if (lang !== 'en') await setLang(lang); route();
  $('count').textContent += '. The 3D halls could not open in this browser, so here is the full library.';
}
