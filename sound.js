// 所有音效都用 Web Audio 即時合成，不需要音檔。
const Sound = (() => {
  let ctx, out, music = [], on = true;
  const boot = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = on ? .5 : 0;
      out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  };
  const freq = n => 440 * 2 ** ((n - 69) / 12);

  // 單一音符：f 頻率、d 秒數、at 延遲、to 滑音終點
  function tone(f, d = .3, { at = 0, type = 'sine', vol = .3, to, keep } = {}) {
    if (!boot()) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + d + .02);
    if (keep) music.push(o);
  }
  function noise(d = .15, { at = 0, vol = .25, f = 2500, q = .8, type = 'bandpass' } = {}) {
    if (!boot()) return;
    const t = ctx.currentTime + at, len = Math.ceil(ctx.sampleRate * d);
    const b = ctx.createBuffer(1, len, ctx.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < len; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol;
    s.connect(fl).connect(g).connect(out);
    s.start(t);
  }
  const bell = (n, at = 0, d = 1.1, vol = .22, keep) => {
    tone(freq(n), d, { at, vol, keep });
    tone(freq(n) * 3, d * .4, { at, vol: vol * .28, keep });
  };
  // 旋律：[音高, 拍數]，0 是休止符。回傳總秒數。
  function tune(notes, beat = .28, warm) {
    stop();
    let at = .05;
    for (const [n, b] of notes) {
      if (n) warm
        ? (tone(freq(n), b * beat * 1.5, { at, vol: .24, type: 'triangle', keep: 1 }), tone(freq(n - 12), b * beat * 1.5, { at, vol: .1, keep: 1 }))
        : bell(n, at, 1.1, .2, 1);
      at += b * beat;
    }
    return at;
  }
  function stop() { music.forEach(o => { try { o.stop(); } catch {} }); music = []; }

  const SONGS = {
    jingle: [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
      [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]],
    silent: [[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3]],
    wish: [[67,1],[72,1],[72,.5],[74,.5],[72,.5],[71,.5],[69,1],[69,1],[69,1],[74,1],[74,.5],[76,.5],[74,.5],[72,.5],[71,1],[67,1],[67,1],
      [76,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[67,.5],[69,1],[74,1],[71,1],[72,2]]
  };
  return {
    tone, noise, bell, tune, stop, SONGS, boot,
    set(v) { on = v; if (out) out.gain.value = v ? .5 : 0; },
    rustle: () => noise(.09, { vol: .3, f: 1800 + Math.random() * 2600 }),
    pop: () => { tone(260, .18, { to: 900, vol: .35 }); noise(.12, { vol: .3 }); },
    bang: () => { noise(.3, { vol: .8, f: 900, q: .3 }); tone(160, .25, { to: 50, vol: .5 }); },
    tada: () => [72, 76, 79, 84].forEach((n, i) => bell(n, .12 + i * .09, 1.2, .18))
  };
})();
