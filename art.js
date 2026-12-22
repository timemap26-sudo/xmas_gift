// 房間場景與包裝的畫法。借用 gifts.js 的畫圖小工具。
const svg = (inner, box = '0 0 200 200') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;

// 包裝配色：a 紙、b 緞帶、bg 拆禮物時的背景、ray 光芒
const WRAPS = [
  { n: '紅色', a: '#d8343a', d: '#fff1d6', b: '#fff1d6', bg: '#17504a', ray: '#1f645c' },
  { n: '奶油色', a: '#fbe6c4', d: '#d8343a', b: '#d8343a', bg: '#1f3f68', ray: '#2a5080' },
  { n: '藍綠色', a: '#23877f', d: '#7fc9bd', b: '#ffc23d', bg: '#8c2136', ray: '#a12c43' },
  { n: '粉紅色', a: '#f49ab0', d: '#fff', b: '#a81f30', bg: '#5b2147', ray: '#6f2d58' },
  { n: '藍色', a: '#3d7fc4', d: '#fff', b: '#fff1d6', bg: '#93303a', ray: '#a83e48' },
  { n: '芥末黃', a: '#f5b636', d: '#fff1d6', b: '#23877f', bg: '#1d4f6b', ray: '#276281' },
  { n: '酒紅色', a: '#8c2f5a', d: '#f49ab0', b: '#ffc23d', bg: '#1b5a50', ray: '#246e62' },
  { n: '天藍色', a: '#9fd3ea', d: '#fff', b: '#d8343a', bg: '#3b2a63', ray: '#4b3879' }
];
const KINDS = {
  box: { n: '禮物盒', hint: '拉一拉緞帶，或點幾下' },
  tall: { n: '高禮盒', hint: '拉一拉緞帶，或點幾下' },
  paper: { n: '包裝紙禮物', hint: '用手指來回撕開包裝紙' },
  sack: { n: '禮物袋', hint: '搖一搖，把袋口鬆開' },
  cracker: { n: '聖誕拉炮', hint: '往兩邊拉，會「砰」一聲' }
};

const pat = [
  f => C(8, 8, 4, f) + C(24, 24, 4, f),
  f => R(0, 0, 9, 32, 0, f) + R(16, 0, 3, 32, 0, f),
  f => L('M16 5V27M6.5 10.5L25.5 21.5M25.5 10.5L6.5 21.5', f, 2.6),
  f => P('M8 7Q4 1 1 6Q0 11 8 16Q16 11 15 6Q12 1 8 7ZM24 23Q20 17 17 22Q16 27 24 32Q32 27 31 22Q28 17 24 23Z', f),
  f => star(8, 9, 5, f) + star(24, 25, 5, f),
  f => L('M0 8L8 0L16 8L24 0L32 8M0 24L8 16L16 24L24 16L32 24', f, 3),
  f => P('M0 0H32V7H0ZM0 0H7V32H0Z', f, 'opacity=".55"') + R(0, 18, 32, 3, 0, f) + R(18, 0, 3, 32, 0, f),
  f => C(8, 8, 2.5, f) + C(24, 24, 5, f) + C(24, 6, 2, f) + C(6, 25, 3, f)
];
document.getElementById('defs').innerHTML =
  '<linearGradient id="gNight" x2="0" y2="1"><stop stop-color="#1c2f5e"/><stop offset="1" stop-color="#4f7fb5"/></linearGradient>' +
  '<linearGradient id="gFire" x2="0" y2="1"><stop stop-color="#ffd766"/><stop offset="1" stop-color="#ff7a35"/></linearGradient>' +
  '<clipPath id="cGlobe"><circle cx="100" cy="88" r="70"/></clipPath><clipPath id="cWin"><path d="M30 330V130Q30 30 130 30Q230 30 230 130V330Z"/></clipPath>' +
  WRAPS.map((w, i) => `<pattern id="p${i}" width="32" height="32" patternUnits="userSpaceOnUse">${R(0, 0, 32, 32, 0, w.a)}${pat[i](w.d)}</pattern>`).join('');

function bow(x, y, c, s = 1) {
  return G('bow', `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-4 2L-26 34L-14 32L-8 42L6 6ZM4 2L26 34L14 32L8 42L-6 6Z', c) + P('M-4 2L-26 34L-14 32L-8 42L6 6ZM4 2L26 34L14 32L8 42L-6 6Z', INK, SH) +
    P('M0 0Q-16 -34 -42 -24Q-54 -4 -40 12Q-20 16 0 0ZM0 0Q16 -34 42 -24Q54 -4 40 12Q20 16 0 0Z', c) + P('M0 0Q-18 -16 -34 -12Q-38 -2 -30 4Q-16 6 0 0ZM0 0Q18 -16 34 -12Q38 -2 30 4Q16 6 0 0Z', INK, SH) + R(-10, -11, 20, 21, 7, c) + R(2, -11, 8, 21, 4, INK, SH) + '</g>', x, y);
}
function wrapArt(kind, i) {
  const w = WRAPS[i], f = `url(#p${i})`;
  if (kind === 'box' || kind === 'tall') {
    const [x, y, W, H] = kind === 'box' ? [22, 86, 156, 100] : [46, 58, 108, 128], m = x + W / 2;
    return G('bod', E(100, 188, W / 2 + 8, 6, INK, SH) + R(x, y, W, H, 4, f) + R(x + W * .8, y, W * .2, H, 3, INK, SH) + R(x, y + 24, W, 8, 0, INK, SH) + G('rib', R(m - 11, y, 22, H, 0, w.b) + R(m + 4, y, 7, H, 0, INK, SH), m, y + H)) +
      G('lid', R(x - 8, y - 8, W + 16, 34, 5, f) + R(x - 8, y - 8, W + 16, 34, 5, '#fff', 'opacity=".14"') + R(x + W * .8, y - 8, W * .2 + 8, 34, 4, INK, SH) + G('rib', R(m - 11, y - 8, 22, 34, 0, w.b), m, y) + bow(m, y - 12, w.b), m, y);
  }
  if (kind === 'paper') {
    const e = [20, 46, 73, 100, 127, 154, 180], z = [0, 5, -5, 5, -5, 5, 0];
    const edge = (k, up) => { const pts = Array.from({ length: 9 }, (_, j) => `${e[k] + (k % 6 ? (j % 2 ? z[k] : -z[k]) : 0)} ${52 + j * 16.5}`); return (up ? pts.reverse() : pts).join('L'); };
    return E(100, 188, 88, 6, INK, SH) + G('bod', R(24, 56, 152, 128, 3, '#c99a63') + R(146, 56, 30, 128, 3, INK, SH) + R(92, 56, 16, 128, 0, '#e6c496')) +
      times(6, k => `<g class="strip" style="--k:${k};--x:${(k - 2.5) * 46}px;--r:${(k - 2.5) * 40}deg;transform-origin:${(e[k] + e[k + 1]) / 2}px 120px">${P(`M${edge(k)}L${edge(k + 1, 1)}Z`, f)}${k > 4 ? P(`M${edge(k)}L${edge(k + 1, 1)}Z`, INK, SH) : ''}${R(e[k] + (k ? -3 : 0), 106, 27 + (k ? 3 : 0), 18, 0, w.b)}</g>`) + bow(100, 114, w.b, .95);
  }
  if (kind === 'sack') return E(100, 188, 72, 6, INK, SH) + G('bod', G('neck', P('M66 62Q50 34 60 20Q74 32 84 16Q96 30 106 14Q118 30 130 18Q148 36 134 62Z', f) + P('M66 62Q50 34 60 20Q74 32 84 16Q96 30 106 14Q118 30 130 18Q148 36 134 62Z', '#fff', 'opacity=".16"'), 100, 62) +
    P('M68 58H132Q186 104 172 162Q168 188 140 188H60Q32 188 28 162Q14 104 68 58Z', f) + P('M122 58H132Q186 104 172 162Q168 188 140 188H122Q160 130 122 58Z', INK, SH) + L('M78 68Q70 82 60 92M100 70V88M120 68Q130 84 138 92', INK, 3, SH)) + G('rope', R(60, 52, 80, 14, 7, w.b) + bow(100, 62, w.b, .62), 100, 60);
  const side = P('M34 100L8 62Q0 100 8 138Z', f) + P('M34 100L8 62Q14 100 8 138Z', INK, SH) + R(30, 84, 10, 32, 4, w.b);
  return E(100, 150, 88, 6, INK, SH) + G('left', side + P('M38 74H102L96 87L104 100L96 113L102 126H38Q28 100 38 74Z', f) + R(54, 74, 11, 52, 0, w.b), 60, 100) +
    G('right', `<g transform="translate(200 0) scale(-1 1)">${side}</g>` + P('M102 74H162Q172 100 162 126H102L96 113L104 100L96 87Z', f) + P('M102 112H166Q164 122 162 126H102L96 113Z', INK, SH) + R(135, 74, 11, 52, 0, w.b), 140, 100) + G('rope', star(100, 100, 19, w.b), 100, 100);
}

// 聖誕樹：24 顆燈對應 24 種禮物
const BULB = ['#ff6a4d', '#ffd766', '#8fd6ee', '#f7a8bd'];
function treeArt(lit) {
  const tier = (y, w, h, c, n) => {
    const b = y + h, s = 2 * w / n;
    const hem = times(n, i => `Q${200 + w - s * (i + .5)} ${b + 26} ${200 + w - s * (i + 1)} ${b}`);
    const body = `M200 ${y}Q${200 + w * .32} ${y + h * .66} ${200 + w} ${b}${hem}Q${200 - w * .32} ${y + h * .66} 200 ${y}Z`;
    const half = `M200 ${y}Q${200 + w * .32} ${y + h * .66} ${200 + w} ${b}${times(Math.floor(n * .3), i => `Q${200 + w - s * (i + .5)} ${b + 26} ${200 + w - s * (i + 1)} ${b}`)}Q${200 + w * .34} ${y + h * .5} 200 ${y}Z`;
    return `<g transform="translate(0 12)">${P(body, '#0f3f31')}</g>` + P(body, c) + P(half, '#0f3f31', 'opacity=".35"');
  };
  let k = 0;
  const string = (y, w, sag, n) => L(`M${200 - w} ${y}Q200 ${y + sag * 2} ${200 + w} ${y}`, '#ffd766', 2.5, 'opacity=".7"') + times(n, i => {
    const t = (i + .5) / n, x = 200 - w + 2 * w * t, yy = y + 4 * sag * t * (1 - t), c = BULB[k % 4], on = k++ < lit;
    return (on ? C(x, yy + 7, 17, c, 'opacity=".28"') : '') + R(x - 3, yy - 2, 6, 6, 1, '#c9a24a') + E(x, yy + 9, 7, 8.5, on ? c : '#3f7563') + (on ? C(x - 2, yy + 6, 2.2, '#fff') : '');
  });
  const full = lit >= 24;
  return svg((full ? C(200, 44, 62, '#ffd766', 'opacity=".2"') + C(200, 44, 42, '#ffd766', 'opacity=".3"') : '') + R(180, 440, 40, 60, 0, '#6b3a24') + R(204, 440, 16, 60, 0, INK, SH) +
    tier(270, 178, 180, '#1f6b52', 9) + string(396, 130, 24, 9) + tier(180, 142, 150, '#24755a', 7) + string(290, 97, 20, 7) + tier(104, 106, 122, '#2a8264', 5) + string(200, 68, 16, 5) + tier(44, 70, 96, '#31916f', 4) + string(120, 38, 12, 3) +
    P('M150 492H250L240 540H160Z', '#c9783f') + P('M222 492H250L240 540H214Z', INK, SH) + R(142, 484, 116, 16, 5, '#e09a55') + G('topstar', star(200, 42, 32, full ? '#ffe28a' : '#ffc23d') + star(193, 36, 11, '#fff', 'opacity=".5"'), 200, 42), '0 -20 400 560');
}
document.getElementById('window').innerHTML = svg(
  P('M12 336V130Q12 12 130 12Q248 12 248 130V336Z', '#fff1d6') + '<g clip-path="url(#cWin)">' + R(20, 20, 220, 320, 0, 'url(#gNight)') + C(176, 92, 26, '#fff1d6') + C(166, 86, 22, '#2f4a80') +
  P('M20 262Q70 214 130 250Q190 210 250 254V340H20Z', '#8fb0d6') + P('M20 296Q90 250 150 286Q200 264 250 290V340H20Z', '#e6eff8') + P('M66 290L82 232L98 290ZM188 286L200 246L212 286Z', '#1d4a5e') + R(118, 262, 30, 26, 0, '#7a3245') + P('M112 264L133 244L154 264Z', '#fff') + R(127, 270, 11, 11, 0, '#ffd766') +
  times(34, i => C(24 + (i * 61) % 212, -10, 1.8 + i % 3, '#fff', `class="snow" style="animation-delay:${-(i * 1.37) % 9}s;animation-duration:${7 + i % 5}s"`)) + '</g>' +
  R(125, 30, 10, 300, 0, '#fff1d6') + R(30, 176, 200, 10, 0, '#fff1d6') + R(0, 326, 260, 20, 5, '#f3d5a8') + P('M10 328Q30 312 60 322Q100 308 140 322Q190 308 250 328Z', '#fff'), '0 0 260 350');

const stocking = (x, c, d) => G('hang', `<g transform="translate(${x} 0)">` + P('M0 62H34V112Q36 122 52 126Q64 130 60 142Q56 150 40 150H16Q0 150 0 134Z', c) + P('M46 124Q64 128 60 142Q56 150 40 150H36Q34 132 46 124Z', d) + R(-4, 56, 42, 16, 5, '#fff1d6') + '</g>', x + 17, 56);
document.getElementById('hearth').innerHTML = svg(
  R(70, -500, 240, 560, 0, '#b0574a') + times(28, r => times(5, i => R(74 + i * 48 - (r % 2 ? 24 : 0) + (r % 2 && !i ? 20 : 0), -510 + r * 20, r % 2 && !i ? 22 : 42, 15, 2, (r * 3 + i) % 4 ? '#c0675a' : '#a34a40'))) +
  R(34, 60, 312, 300, 4, '#f3d5a8') + R(300, 60, 46, 300, 3, INK, 'opacity=".1"') + P('M88 360V190Q88 116 190 116Q292 116 292 190V360Z', '#5b2430') + P('M106 360V196Q106 134 190 134Q274 134 274 196V360Z', '#2c1420') +
  C(190, 310, 74, '#ff7a35', 'opacity=".22"') + G('flame', P('M138 344Q126 300 152 268Q158 288 166 280Q168 236 196 208Q192 244 214 260Q222 270 224 254Q252 296 240 344Z', 'url(#gFire)') + P('M164 344Q156 312 184 286Q190 304 204 296Q222 320 212 344Z', '#fff1b8'), 190, 344) +
  R(124, 334, 132, 18, 9, '#7a4a2c') + C(133, 343, 7, '#c9783f') + R(142, 322, 96, 16, 8, '#8f5a34') + R(20, 352, 340, 18, 3, '#d9b07a') + R(10, 40, 360, 26, 6, '#fff1d6') + R(10, 58, 360, 8, 4, '#e5c69c') +
  stocking(58, '#d8343a', '#23877f') + stocking(252, '#23877f', '#ffc23d') + R(60, 4, 14, 36, 2, '#fff1d6') + P('M67 -14Q76 -2 67 4Q58 -2 67 -14Z', '#ffc23d') + R(84, 14, 14, 26, 2, '#fff1d6') + P('M91 -4Q100 8 91 14Q82 8 91 -4Z', '#ffc23d') +
  R(256, -26, 66, 66, 3, '#ffc23d') + R(263, -19, 52, 52, 1, '#bfe0f2') + C(289, 16, 12, '#fff') + C(289, -1, 8, '#fff') + L('M283 6H295', '#d8343a', 4), '0 -150 380 520');
