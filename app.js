{
const $ = id => document.getElementById(id);
const KEY = 'xmas-gift-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const byId = id => GIFTS.find(g => g.id === id);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SPK = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor"/>';

let S = { got: [], pile: [], sound: true, done: false };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && Array.isArray(s.got) && Array.isArray(s.pile)) {
    S = { ...S, ...s, got: s.got.filter(byId), pile: s.pile.filter(p => byId(p.id) && KINDS[p.kind] && WRAPS[p.c]) };
  }
} catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

// 每批 8 個，優先放還沒拆過的，所以三批就能集滿 24 種
function deal() {
  const fresh = shuffle(GIFTS.map(g => g.id).filter(i => !S.got.includes(i)));
  const old = shuffle(S.got.slice());
  const ids = shuffle([...fresh, ...old].slice(0, 8));
  const kinds = shuffle(['box', 'box', 'tall', 'tall', 'paper', 'paper', 'sack', 'cracker']);
  const cols = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
  S.pile = ids.map((id, i) => ({ id, kind: kinds[i], c: cols[i], open: false }));
  save();
}

function room(fresh) {
  const left = S.pile.filter(p => !p.open).length;
  $('tree').innerHTML = treeArt(S.got.length);
  $('count').textContent = `${S.got.length}/${GIFTS.length}`;
  $('pile').innerHTML = S.pile.map((p, i) => {
    const label = p.open ? `${byId(p.id).name}，已拆開，再玩一次` : `${WRAPS[p.c].n}${KINDS[p.kind].n}，還沒拆`;
    return `<button data-i="${i}" class="${p.open ? 'opened' : p.kind}${fresh ? ' land' : ''}" style="--i:${i}" aria-label="${label}">${svg(p.open ? byId(p.id).art(0) : wrapArt(p.kind, p.c))}</button>`;
  }).join('');
  $('more').hidden = left > 0;
  $('hint').hidden = left === 0;
  $('hint').textContent = left === 8 ? '挑一個禮物，點下去拆開' : `樹下還有 ${left} 個沒拆`;
}

function days() {
  const n = new Date(), y = n.getFullYear(), today = new Date(y, n.getMonth(), n.getDate());
  let x = new Date(y, 11, 25);
  if (today > x) x = new Date(y + 1, 11, 25);
  const d = Math.round((x - today) / 864e5);
  $('days').textContent = d ? (d === 1 ? '今晚是平安夜' : `離聖誕節還有 ${d} 天`) : '聖誕快樂！';
}

// 紙花
function confetti(cv, cols, n = 110) {
  if (calm) return;
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), x = cv.getContext('2d');
  cv.width = w * dpr; cv.height = h * dpr;
  const run = cv.run = (cv.run || 0) + 1, pow = Math.min(w, h) / 50 + 5;
  const ps = Array.from({ length: n }, () => {
    const a = Math.random() * 6.28, v = pow * (.3 + Math.random());
    return { x: w / 2, y: h * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, s: 5 + Math.random() * 7, r: a, vr: Math.random() * .3 - .15, c: pick(cols), o: Math.random() < .4 };
  });
  let last = performance.now(), age = 0;
  const step = now => {
    if (cv.run !== run) return;
    const k = Math.min((now - last) / 16.7, 3); last = now; age += k;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    let live = false;
    for (const p of ps) {
      p.vx *= .97 ** k; p.vy = (p.vy + .28 * k) * .985 ** k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.vr * k;
      if (p.y > h + 20) continue;
      live = true;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(age * .12 + p.s)); x.fillStyle = p.c;
      if (p.o) { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 7); x.fill(); } else x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66);
      x.restore();
    }
    if (live && age < 400) requestAnimationFrame(step); else x.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(step);
}

// 拆禮物
let cur = null, prog = 0, taps = 0, timer = 0;
const fx = $('stage').querySelector('canvas');
const say = t => { $('line').textContent = t; };

function openStage(item, fromShelf) {
  cur = { ...item, src: item, fromShelf }; prog = 0; taps = 0;
  const w = WRAPS[item.c];
  $('stage').style.setProperty('--bg', w.bg);
  $('stage').style.setProperty('--ray', w.ray);
  $('stage').classList.remove('shown');
  $('keep').textContent = fromShelf ? '放回櫃子' : '放回樹下';
  $('wrap').hidden = false; $('toy').hidden = true;
  $('stage').showModal();
  if (item.open) return show(false);
  $('wrap').className = item.kind;
  $('wrap').style.setProperty('--p', 0);
  $('wrap').innerHTML = svg(wrapArt(item.kind, item.c));
  $('wrap').setAttribute('aria-label', `拆開${w.n}${KINDS[item.kind].n}`);
  $('name').textContent = '裡面會是什麼？';
  say(KINDS[item.kind].hint);
  $('wrap').focus({ preventScroll: true });
}

function pull(d) {
  if (!cur || prog >= 1) return;
  const before = Math.floor(prog * 12);
  prog = Math.min(1, prog + d);
  $('wrap').style.setProperty('--p', prog);
  if (Math.floor(prog * 12) !== before) Sound.rustle();
  $('wrap').querySelectorAll('.strip').forEach((s, i) => { if (prog > ([2, 4, 1, 5, 0, 3][i] + 1) / 7) s.classList.add('off'); });
  if (prog >= 1) {
    $('wrap').classList.add('open');
    cur.kind === 'cracker' ? Sound.bang() : Sound.pop();
    navigator.vibrate && navigator.vibrate(30);
    timer = setTimeout(() => show(true), calm ? 0 : 420);
  }
}

function show(first) {
  const g = byId(cur.id);
  $('wrap').hidden = true; $('toy').hidden = false;
  $('toy').className = first ? 'pop' : '';
  $('toy').innerHTML = svg(g.art(0));
  $('toy').setAttribute('aria-label', `玩${g.name}`);
  $('name').textContent = g.name;
  say(g.line);
  $('stage').classList.add('shown');
  $('toy').focus({ preventScroll: true });
  if (first) {
    cur.src.open = true;
    if (!S.got.includes(g.id)) S.got.push(g.id);
    save(); room();
    Sound.tada();
    confetti(fx, ['#ffc23d', '#fff1d6', '#d8343a', '#8fd6ee', '#f7a8bd', '#58b894']);
  }
}

function play(ev) {
  if (!cur) return;
  const g = byId(cur.id);
  taps++;
  if (g.before) g.before();
  if (!g.still) {
    $('toy').innerHTML = svg(g.art(taps));
    $('toy').className = 'go';
  }
  g.play(taps, say, ev);
}

function closeStage() { $('stage').close(); }
$('stage').addEventListener('close', () => {
  clearTimeout(timer); Sound.stop(); fx.run = (fx.run || 0) + 1;
  fx.getContext('2d').clearRect(0, 0, fx.width, fx.height);
  // 動畫還沒跑完就關掉，也算拆開了
  if (cur && prog >= 1 && !cur.src.open) { cur.src.open = true; if (!S.got.includes(cur.id)) S.got.push(cur.id); save(); room(); }
  const i = cur ? S.pile.indexOf(cur.src) : -1, shelf = cur && cur.fromShelf;
  cur = null;
  if (shelf) return;
  if (S.got.length === GIFTS.length && !S.done) {
    S.done = true; save();
    confetti($('room').querySelector('canvas'), BULB, 200);
    Sound.tune(Sound.SONGS.jingle, .24);
    $('hint').hidden = false;
    $('hint').textContent = '24 種禮物全部拆完，星星亮了。聖誕快樂！';
  }
  const b = $('pile').children[i];
  if (b) b.focus({ preventScroll: true });
});

{ // 拖曳、搖晃、點擊、鍵盤都能拆
  const w = $('wrap'); let px, py, moved = 0, down = false;
  w.addEventListener('pointerdown', e => { down = true; moved = 0; px = e.clientX; py = e.clientY; try { w.setPointerCapture(e.pointerId); } catch {} });
  w.addEventListener('pointermove', e => {
    if (!down) return;
    const d = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; moved += d;
    if (moved > 8) pull(d / Math.max(420, w.clientWidth * 1.5));
  });
  w.addEventListener('pointerup', () => { down = false; });
  w.addEventListener('pointercancel', () => { down = false; });
  w.addEventListener('click', e => { if (e.detail === 0 || moved <= 8) { pull(.26); w.classList.remove('bump'); w.getBoundingClientRect(); w.classList.add('bump'); } });
}
$('toy').addEventListener('click', play);
$('keep').addEventListener('click', closeStage);
$('closeStage').addEventListener('click', closeStage);
addEventListener('keydown', e => { if (cur && cur.id === 'xylo' && !$('toy').hidden && !e.repeat && e.key >= '1' && e.key <= '8') GIFTS.hit(e.key - 1); });

$('pile').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.boot(); openStage(S.pile[b.dataset.i]); } });
$('more').addEventListener('click', () => { deal(); room(true); Sound.stop(); times(8, i => Sound.tone(150, .12, { at: .1 + i * .07, to: 80, vol: .3 })); $('pile').children[0].focus({ preventScroll: true }); });

// 禮物櫃
let armed = false;
const disarm = () => { armed = false; $('reset').textContent = '把禮物全部包回去，重新開始'; };
function drawShelf() {
  const n = S.got.length;
  $('shelfNote').textContent = n === GIFTS.length ? '全部收集完成。點任何一個都能再玩。' : n ? `收了 ${n} 種，還有 ${GIFTS.length - n} 種在等你。點一個再玩一次。` : '還是空的。先去樹下拆一個吧。';
  $('slots').innerHTML = GIFTS.map(g => S.got.includes(g.id)
    ? `<button data-id="${g.id}">${svg(g.art(0))}<span>${g.name}</span></button>`
    : `<div class="none">${svg(R(46, 84, 108, 92, 4, 'currentColor') + R(38, 66, 124, 26, 5, 'currentColor') + P('M100 64Q84 28 58 40Q52 62 100 64ZM100 64Q116 28 142 40Q148 62 100 64Z', 'currentColor'))}<span>還沒拆到</span></div>`).join('');
  $('reset').hidden = !n;
  disarm();
}
$('openShelf').addEventListener('click', () => { drawShelf(); $('shelf').showModal(); });
$('closeShelf').addEventListener('click', () => $('shelf').close());
$('slots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.boot(); openStage({ id: b.dataset.id, kind: 'box', c: GIFTS.indexOf(byId(b.dataset.id)) % 8, open: true }, true); } });
$('reset').addEventListener('click', () => {
  if (!armed) { armed = true; $('reset').textContent = '收集紀錄會清空，再點一次確定'; return; }
  S.got = []; S.done = false; deal(); room(true); $('shelf').close();
});

function mute() { Sound.set(S.sound); $('mute').setAttribute('aria-pressed', S.sound); $('mute').innerHTML = SPK + (S.sound ? '<path d="M15 9.2q2.6 2.8 0 5.6M17.6 6.8q5 5.2 0 10.4"/></svg>' : '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>'); }
$('mute').addEventListener('click', () => { S.sound = !S.sound; mute(); save(); if (S.sound) Sound.bell(84); });

if (!S.pile.length) deal();
mute(); days(); room(); save();
document.addEventListener('visibilitychange', () => { if (!document.hidden) days(); });
}
