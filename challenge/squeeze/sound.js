/* Bezi's sounds, made in the browser: a rubber-toy squeak, eye pops, a boing back. */
(() => {
  /* a pitch that follows [time, Hz] points */
  const glide = (param, t0, points) => points.forEach(([t, v], i) => (i ? param.exponentialRampToValueAtTime(v, t0 + t) : param.setValueAtTime(v, t0)));
  const env = (ctx, t0, attack, hold, release, peak) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.setValueAtTime(peak, t0 + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
    return g;
  };
  const noise = (ctx, secs) => {
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * secs), ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; return src;
  };

  /* the squeaky toy: a reedy tone that climbs and wobbles, with a puff of air */
  function squeak(ctx, out, t0) {
    const o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = env(ctx, t0, 0.02, 0.2, 0.14, 0.5);
    o.type = 'sawtooth';
    glide(o.frequency, t0, [[0, 520], [0.09, 1180], [0.24, 960], [0.36, 700]]);
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 26; depth.gain.value = 55; lfo.connect(depth).connect(o.frequency);
    bp.type = 'bandpass'; bp.Q.value = 3.5; glide(bp.frequency, t0, [[0, 900], [0.1, 2300], [0.36, 1400]]);
    o.connect(bp).connect(g).connect(out);
    o.start(t0); o.stop(t0 + 0.4); lfo.start(t0); lfo.stop(t0 + 0.4);
    const air = noise(ctx, 0.22), hp = ctx.createBiquadFilter(), ag = env(ctx, t0, 0.02, 0.05, 0.13, 0.12);
    hp.type = 'highpass'; hp.frequency.value = 2600; air.connect(hp).connect(ag).connect(out); air.start(t0);
  }
  /* one eye popping out */
  function pop(ctx, out, t0, pitch) {
    const o = ctx.createOscillator(), g = env(ctx, t0, 0.005, 0.01, 0.09, 0.55);
    o.type = 'sine'; glide(o.frequency, t0, [[0, pitch], [0.05, pitch * 2.6]]);
    o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.13);
  }
  /* letting go: a bouncy "boing" and the air coming back in */
  function boing(ctx, out, t0) {
    const o = ctx.createOscillator(), g = env(ctx, t0, 0.01, 0.06, 0.34, 0.42);
    o.type = 'triangle'; glide(o.frequency, t0, [[0, 160], [0.12, 430], [0.4, 230]]);
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 15; depth.gain.setValueAtTime(90, t0); depth.gain.exponentialRampToValueAtTime(1, t0 + 0.4); lfo.connect(depth).connect(o.frequency);
    o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.42); lfo.start(t0); lfo.stop(t0 + 0.42);
    const air = noise(ctx, 0.25), bp = ctx.createBiquadFilter(), ag = env(ctx, t0, 0.09, 0.02, 0.13, 0.1);
    bp.type = 'bandpass'; bp.frequency.value = 1100; air.connect(bp).connect(ag).connect(out); air.start(t0);
  }

  const PLAY = {
    squeeze(ctx, out, t0) { squeak(ctx, out, t0); pop(ctx, out, t0 + 0.12, 330); pop(ctx, out, t0 + 0.2, 400); },
    release(ctx, out, t0) { boing(ctx, out, t0); }
  };

  let ac = null;
  /* phones only allow sound after a tap, so this is called from the first touch or key */
  function unlock() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state !== 'running') ac.resume();
    } catch (e) {}
  }
  function play(name) {
    unlock();
    if (!ac) return;
    try { PLAY[name](ac, ac.destination, ac.currentTime + 0.01); } catch (e) {}
  }
  window.DCSound = { play, unlock, PLAY };
})();
