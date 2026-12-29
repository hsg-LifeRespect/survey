(function () {
  var C = window.Common, CFG = window.SITE_CONFIG.SOUND || {};
  var AC = window.AudioContext || window.webkitAudioContext;
  function level(v) { v = Number(v); return isNaN(v) ? 1 : Math.min(2, Math.max(0, v)); }
  var WATER = level(CFG.WATER), BELL = level(CFG.BELL);
  function noise(ctx) {
    var rate = ctx.sampleRate, n = Math.floor(rate * 6), x = Math.floor(rate * .5), buf = ctx.createBuffer(2, n, rate);
    for (var ch = 0; ch < 2; ch++) {
      var raw = new Float32Array(n + x), out = buf.getChannelData(ch), b0 = 0, b1 = 0, b2 = 0, i, w, k;
      for (i = 0; i < n + x; i++) {
        w = Math.random() * 2 - 1;
        b0 = .99765 * b0 + w * .0990460; b1 = .96300 * b1 + w * .2965164; b2 = .57000 * b2 + w * 1.0526913;
        raw[i] = (b0 + b1 + b2 + w * .1848) * .11;
      }
      for (i = 0; i < n; i++) {
        if (i < x) { k = i / x; out[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k); } else out[i] = raw[i];
      }
    }
    return buf;
  }
  var LOW = { g: .10, f: 520 }, HIGH = { g: .62, f: 1700 };
  function Graph(ctx) {
    var g = this; g.ctx = ctx;
    g.master = ctx.createGain(); g.master.gain.value = 0; g.master.connect(ctx.destination);
    var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 220;
    g.lp = ctx.createBiquadFilter(); g.lp.type = "lowpass"; g.lp.frequency.value = LOW.f; g.lp.Q.value = .3;
    g.water = ctx.createGain(); g.water.gain.value = 0;
    g.src = ctx.createBufferSource(); g.src.buffer = noise(ctx); g.src.loop = true;
    g.src.connect(hp); hp.connect(g.lp); g.lp.connect(g.water); g.water.connect(g.master);
    g.src.start(0);
  }
  Graph.prototype.glide = function (param, to, at, tau) { param.setTargetAtTime(to, at, Math.max(.01, tau)); };
  Graph.prototype.clear = function (at) { this.water.gain.cancelScheduledValues(at); this.lp.frequency.cancelScheduledValues(at); };
  Graph.prototype.rise = function (sec, at) {
    this.glide(this.water.gain, (LOW.g + HIGH.g) * .5 * WATER, at, sec * .3); this.glide(this.water.gain, HIGH.g * WATER, at + sec * .45, sec * .22);
    this.glide(this.lp.frequency, HIGH.f, at, sec * .45);
  };
  Graph.prototype.fall = function (sec, at) {
    this.glide(this.water.gain, LOW.g * WATER, at, sec * .34); this.glide(this.lp.frequency, LOW.f, at, sec * .4);
  };
  Graph.prototype.bed = function (at) { this.glide(this.water.gain, LOW.g * WATER, at === undefined ? this.ctx.currentTime : at, 1.2); };
  Graph.prototype.phase = function (ph, sec, at) {
    at = at === undefined ? this.ctx.currentTime : at; this.clear(at);
    if (ph === "in") { this.rise(sec, at); this.bell(392, .36, at); }
    else if (ph === "out") { this.fall(sec, at); this.bell(329.63, .36, at); }
    else { this.glide(this.water.gain, HIGH.g * .72 * WATER, at, sec * .5); }
  };
  Graph.prototype.wave = function (sec, at) {
    at = at === undefined ? this.ctx.currentTime : at; this.clear(at);
    this.rise(sec * .45, at); this.fall(sec * .55, at + sec * .45);
  };
  Graph.prototype.bell = function (freq, vol, at) {
    if (!BELL) return;
    var ctx = this.ctx, master = this.master; at = at === undefined ? ctx.currentTime : at;
    [[1, 1, .85], [2, .22, .5], [3, .06, .3]].forEach(function (p) {
      var o = ctx.createOscillator(), a = ctx.createGain();
      o.type = "sine"; o.frequency.value = freq * p[0];
      a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(.12 * vol * p[1] * BELL, at + .07); a.gain.setTargetAtTime(0, at + .07, p[2]);
      o.connect(a); a.connect(master); o.start(at); o.stop(at + .07 + p[2] * 7);
    });
  };
  Graph.prototype.finish = function (at) {
    at = at === undefined ? this.ctx.currentTime : at; this.clear(at);
    this.glide(this.water.gain, 0, at, .9); this.bell(392, .75, at); this.bell(523.25, .7, at + .75);
  };
  var g = null, offTimer = 0, held = false;
  function remember(on) { try { localStorage.setItem("snd", on ? "1" : "0"); } catch (e) {} }
  function sleep(ms) { clearTimeout(offTimer); offTimer = setTimeout(function () { if (g && g.ctx.suspend) g.ctx.suspend(); }, ms); }
  function wake() {
    clearTimeout(offTimer);
    if (g.ctx.state !== "running" && g.ctx.resume) { var p = g.ctx.resume(); if (p && p.catch) p.catch(function () {}); }
    g.master.gain.cancelScheduledValues(g.ctx.currentTime); g.glide(g.master.gain, 1, g.ctx.currentTime, .15);
  }
  function hush(tau) { g.master.gain.cancelScheduledValues(g.ctx.currentTime); g.glide(g.master.gain, 0, g.ctx.currentTime, tau); }
  var S = C.sound = {
    ok: !!AC && CFG.ON !== false,
    on: false,
    last: function () { try { return localStorage.getItem("snd") || ""; } catch (e) { return ""; } },
    start: function () {
      if (!S.ok) return false;
      try { if (!g) g = new Graph(new AC()); wake(); g.bed(); } catch (e) { S.ok = false; return false; }
      S.on = true; held = false; return true;
    },
    stop: function (slow) { if (!g || !S.on) return; S.on = false; hush(slow ? .8 : .12); sleep(slow ? 4000 : 700); },
    choose: function (on) { remember(on); if (on) return S.start(); S.stop(); return false; },
    hold: function (on) {
      if (!g || !S.on || held === on) return; held = on;
      if (on) { hush(.1); sleep(500); } else wake();
    },
    phase: function (ph, sec) { if (S.on && !held) g.phase(ph, sec); },
    wave: function (sec) { if (S.on && !held) g.wave(sec); },
    step: function () { if (S.on && !held) g.bell(392, .42); },
    finish: function () { if (!S.on || held) return; g.finish(); S.on = false; g.master.gain.cancelScheduledValues(g.ctx.currentTime); g.master.gain.setTargetAtTime(0, g.ctx.currentTime + 3, .5); sleep(6000); },
    button: function () { return S.ok ? '<button type="button" class="sndb">' + S.label() + "</button>" : ""; },
    label: function () {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 9.2v5.6a1 1 0 0 0 1 1h3l4.2 3.6a.8.8 0 0 0 1.3-.6V5.2a.8.8 0 0 0-1.3-.6L8 8.2H5a1 1 0 0 0-1 1z"/>' +
        (S.on ? '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.4 9.2a4 4 0 0 1 0 5.6M18.9 6.8a7.4 7.4 0 0 1 0 10.4"/>' : '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.8 9.6l4.6 4.8M21.4 9.6l-4.6 4.8"/>') +
        "</svg><span>" + (S.on ? "소리 끄기" : "소리 켜기") + "</span>";
    },
    bind: function (btn, after) {
      if (!btn) return;
      btn.onclick = function () { S.choose(!S.on); btn.innerHTML = S.label(); if (after) after(S.on); };
    },
    Graph: Graph
  };
})();
