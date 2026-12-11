  // ---------- Sound clips: four short house examples synthesised live with the Web Audio API ----------
  // Nothing is downloaded: every drum, bassline and chord is generated in the browser when you press play.
  var CLIPS = {
    deep:  { label: "Deep",  bpm: 120, bars: 8 },
    acid:  { label: "Acid",  bpm: 126, bars: 8 },
    piano: { label: "Piano", bpm: 124, bars: 8 },
    tech:  { label: "Tech",  bpm: 127, bars: 8 },
    disco: { label: "Disco", bpm: 121, bars: 8 },
    classic: { label: "Classic", bpm: 124, bars: 8 },
    soulful: { label: "Soulful", bpm: 121, bars: 8 }
  };
  var audio = { ctx: null, master: null, noise: null, playing: null, start: 0, length: 0, timer: null, frame: 0 };

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  function audioSetup() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audio.ctx) {
      audio.ctx = new AC();
      var buf = audio.ctx.createBuffer(1, audio.ctx.sampleRate, audio.ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      audio.noise = buf;
    }
    if (audio.ctx.state === "suspended" && audio.ctx.resume) audio.ctx.resume();
    return true;
  }

  // --- instruments ---
  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  function kick(out, t, vol) {
    var c = audio.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(155, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    env(g, t, vol || 0.95, 0.003, 0.38);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.45);
  }
  function noiseHit(out, t, vol, type, freq, decay, q) {
    var c = audio.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = audio.noise; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    env(g, t, vol, 0.002, decay);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.5); s.stop(t + decay + 0.05);
  }
  function hat(out, t, vol, open) { noiseHit(out, t, vol, "highpass", 7500, open ? 0.22 : 0.045); }
  function clap(out, t, vol) {
    [0, 0.012, 0.024].forEach(function (o) { noiseHit(out, t + o, vol * 0.7, "bandpass", 1400, 0.05, 1.2); });
    noiseHit(out, t + 0.03, vol, "bandpass", 1300, 0.16, 1);
  }
  function rim(out, t, vol) { noiseHit(out, t, vol, "bandpass", 2600, 0.03, 6); }
  function bass(out, t, note, dur, vol, wave, cutoff) {
    var c = audio.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = wave || "sine"; o.frequency.value = hz(note);
    f.type = "lowpass"; f.frequency.value = cutoff || 600;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  function acid303(out, t, note, dur, accent, cutoff) {
    var c = audio.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = "sawtooth"; o.frequency.value = hz(note);
    f.type = "lowpass"; f.Q.value = accent ? 22 : 15;
    f.frequency.setValueAtTime(cutoff * (accent ? 2.2 : 1.4), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.35), t + dur * 0.9);
    var v = accent ? 0.32 : 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.004);
    g.gain.setValueAtTime(v, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.03);
  }
  // Keys: "rhodes" (soft, warm), "piano" (bright house piano), "stab" (short tech stab)
  function chord(out, t, notes, dur, vol, kind) {
    var c = audio.ctx, f = c.createBiquadFilter(), g = c.createGain();
    f.type = "lowpass";
    f.frequency.value = kind === "rhodes" ? 1700 : kind === "stab" ? 2600 : kind === "strings" ? 3400 : kind === "organ" ? 3800 : kind === "pad" ? 1400 : 5200;
    if (kind === "stab") { f.type = "bandpass"; f.Q.value = 2.5; }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (kind === "rhodes" ? 0.02 : kind === "strings" ? 0.012 : kind === "pad" ? 0.35 : 0.004));
    g.gain.exponentialRampToValueAtTime(vol * (kind === "piano" ? 0.35 : 0.5), t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(g); g.connect(out);
    notes.forEach(function (n) {
      var waves = kind === "rhodes" ? [["sine", 0, 1], ["triangle", 4, 0.35]]
        : kind === "piano" ? [["triangle", 0, 0.8], ["square", -5, 0.18], ["sine", 1200, 0.25]]
        : kind === "strings" ? [["sawtooth", -12, 0.35], ["sawtooth", 0, 0.35], ["sawtooth", 12, 0.35]]
        : kind === "organ" ? [["square", 0, 0.35], ["sine", 1200, 0.45], ["sine", 1902, 0.15]]
        : kind === "pad" ? [["sawtooth", -9, 0.3], ["sawtooth", 9, 0.3], ["triangle", -1200, 0.4]]
        : [["sawtooth", -7, 0.5], ["sawtooth", 7, 0.5]];
      waves.forEach(function (w) {
        var o = c.createOscillator(), og = c.createGain();
        o.type = w[0]; o.frequency.value = hz(n); o.detune.value = w[1]; og.gain.value = w[2] / notes.length;
        o.connect(og); og.connect(f); o.start(t); o.stop(t + dur + 0.05);
      });
    });
  }
  function echo(out, time, feedback, mix) {
    var c = audio.ctx, d = c.createDelay(1), fb = c.createGain(), wet = c.createGain(), input = c.createGain();
    d.delayTime.value = time; fb.gain.value = feedback; wet.gain.value = mix;
    input.connect(out); input.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(out);
    return input;
  }

  // --- patterns (16 steps per bar) ---
  function hits(pattern) { var a = []; for (var i = 0; i < pattern.length; i++) if (pattern[i] !== ".") a.push(i); return a; }

  function arrange(id, out, t0) {
    var c = CLIPS[id], s16 = 60 / c.bpm / 4, bar = s16 * 16;
    function at(b, step) { return t0 + b * bar + step * s16; }
    // Disco: everything but the kick runs through a filter that opens over the first four bars (classic filter disco)
    var fbus = out;
    if (id === "disco") {
      fbus = audio.ctx.createBiquadFilter();
      fbus.type = "lowpass"; fbus.Q.value = 5;
      fbus.frequency.setValueAtTime(380, t0);
      fbus.frequency.exponentialRampToValueAtTime(9000, t0 + bar * 4);
      fbus.connect(out);
    }
    for (var b = 0; b < c.bars; b++) {
      var intro = b === 0;
      [0, 4, 8, 12].forEach(function (st) { kick(out, at(b, st), id === "tech" ? 1 : 0.9); });

      if (id === "deep") {
        hits("..x...x...x...x.").forEach(function (st) { hat(out, at(b, st), 0.09, true); });
        hits("x.x.x.x.x.x.x.x.").forEach(function (st) { hat(out, at(b, st), 0.03); });
        if (!intro) [4, 12].forEach(function (st) { rim(out, at(b, st), 0.16); });
        var deepChords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67]];          // Am9, Fmaj9
        var dc = deepChords[Math.floor(b / 2) % 2];
        [3, 10].forEach(function (st) { chord(out, at(b, st), dc, s16 * 6, 0.22, "rhodes"); });
        var deepRoot = Math.floor(b / 2) % 2 ? 29 : 33;                                // F1 / A1
        [[2, 3], [7, 2], [10, 3], [14, 2]].forEach(function (n) { bass(out, at(b, n[0]), deepRoot + 12, s16 * n[1], 0.5, "sine", 400); });
      }

      if (id === "acid") {
        hits("..x...x...x...x.").forEach(function (st) { hat(out, at(b, st), 0.1, true); });
        if (!intro) [4, 12].forEach(function (st) { clap(out, at(b, st), 0.3); });
        var line = [0, 0, 12, 0, 3, 0, 7, 12, 0, 10, 0, 3, 12, 0, 7, 5];
        var acc =  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0];
        var rest = "...x.......x....";
        // filter opens over the first half and closes over the second: the classic "acid" squelch
        var sweep = 0.5 - 0.5 * Math.cos(Math.PI * 2 * b / c.bars);
        for (var st = 0; st < 16; st++) {
          if (rest[st] === "x") continue;
          var cutoff = 280 + sweep * 1500 + (st / 16) * 220 * sweep;
          acid303(out, at(b, st), 45 + line[st], s16 * 0.95, !!acc[st], cutoff);
        }
      }

      if (id === "piano") {
        hits("..x...x...x...x.").forEach(function (st) { hat(out, at(b, st), 0.12, true); });
        hits("xxxxxxxxxxxxxxxx").forEach(function (st) { hat(out, at(b, st), st % 2 ? 0.035 : 0.05); });
        [4, 12].forEach(function (st) { clap(out, at(b, st), 0.34); });
        var prog = [[57, 61, 64, 69], [59, 62, 66, 71], [61, 64, 68, 73], [59, 62, 66, 71]];  // A, Bm, C#m, Bm
        var pc = prog[b % 4];
        hits(intro ? "............x..." : "x..x..x...x.x...").forEach(function (st) { chord(out, at(b, st), pc, s16 * 2.6, 0.3, "piano"); });
        var proot = [33, 35, 37, 35][b % 4];
        [[0, 2], [3, 1], [6, 2], [10, 1], [12, 2], [14, 1]].forEach(function (n, k) { bass(out, at(b, n[0]), proot + 12 + (k % 2 ? 12 : 0), s16 * n[1], 0.36, "triangle", 900); });
      }

      if (id === "tech") {
        hits("..x...x...x...x.").forEach(function (st) { hat(out, at(b, st), 0.1); });
        hits("x.xxx.xxx.xxx.xx").forEach(function (st) { hat(out, at(b, st), 0.03); });
        if (!intro) [4, 12].forEach(function (st) { rim(out, at(b, st), 0.22); });
        if (b % 4 === 3) rim(out, at(b, 15), 0.18);
        var stabOut = echo(out, s16 * 3, 0.38, 0.45);
        if (!intro) hits(b % 2 ? "......x........." : "...x.........x..").forEach(function (st) { chord(stabOut, at(b, st), [62, 65, 69], s16 * 1.2, 0.2, "stab"); });
        hits(".xx..xx..xx..xx.").forEach(function (st) { bass(out, at(b, st), 38, s16 * 0.85, 0.42, "square", 260); });
      }

      if (id === "classic") {
        // Chicago jack: raw 909-style drums, a jacking bassline and bright organ stabs
        hits("..x...x...x...x.").forEach(function (st) { hat(out, at(b, st), 0.12, true); });
        hits("x.xxx.xxx.xxx.xx").forEach(function (st) { hat(out, at(b, st), 0.04); });
        [4, 12].forEach(function (st) { clap(out, at(b, st), 0.36); });
        if (b % 2) rim(out, at(b, 14), 0.2);
        var organChords = [[57, 60, 64, 67], [55, 59, 62, 65]];                     // Am7, G7
        if (!intro) hits("..x..x....x..x..").forEach(function (st) { chord(out, at(b, st), organChords[Math.floor(b / 2) % 2], s16 * 1.3, 0.22, "organ"); });
        var jroot = Math.floor(b / 2) % 2 ? 31 : 33;                                  // G1 / A1
        hits("x.x.x..x.x.x..x.").forEach(function (st, k) { bass(out, at(b, st), jroot + 12 + (k === 3 || k === 6 ? 12 : 0), s16 * 0.9, 0.42, "sawtooth", 520); });
      }

      if (id === "soulful") {
        // gospel shuffle: swung shakers, warm pads and keys, a walking bassline
        var swing = s16 * 0.16;
        for (var sh = 0; sh < 16; sh++) hat(out, at(b, sh) + (sh % 2 ? swing : 0), sh % 4 === 2 ? 0.06 : 0.03);
        hits("..x...x...x...x.").forEach(function (st) { hat(out, at(b, st) + swing, 0.08, true); });
        if (!intro) [4, 12].forEach(function (st) { clap(out, at(b, st), 0.26); rim(out, at(b, st), 0.1); });
        var gospel = [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]];   // Fmaj9, Em7, Dm9, Cmaj9
        var gc = gospel[b % 4];
        chord(out, at(b, 0), gc, s16 * 15, 0.12, "pad");
        hits("x..x..x...x.x...").forEach(function (st) { chord(out, at(b, st) + (st % 2 ? swing : 0), gc, s16 * 2.2, 0.17, "rhodes"); });
        var sroot = [29, 28, 26, 24][b % 4];                                          // F, E, D, C
        [[0, 0, 3], [3, 7, 1], [6, 12, 2], [10, 7, 2], [14, 10, 1]].forEach(function (n) { bass(out, at(b, n[0]) + (n[0] % 2 ? swing : 0), sroot + 24 + n[1], s16 * n[2], 0.42, "triangle", 700); });
      }

      if (id === "disco") {
        hits("..x...x...x...x.").forEach(function (st) { hat(fbus, at(b, st), 0.14, true); });
        hits("xxxxxxxxxxxxxxxx").forEach(function (st) { hat(fbus, at(b, st), st % 4 === 2 ? 0.05 : 0.025); });
        if (!intro) [4, 12].forEach(function (st) { clap(fbus, at(b, st), 0.3); });
        var discoChords = [[62, 65, 69, 72, 76], [59, 62, 65, 69]];               // Dm9, G9 (no root)
        hits("x..x..x...x..x..").forEach(function (st) { chord(fbus, at(b, st), discoChords[Math.floor(b / 2) % 2], s16 * 1.6, 0.24, "strings"); });
        var droot = Math.floor(b / 2) % 2 ? 31 : 38;                                   // G1 / D2
        [[0, 0], [2, 12], [4, 0], [6, 12], [8, 0], [10, 12], [11, 0], [14, 12]].forEach(function (n) {
          bass(fbus, at(b, n[0]), droot + 12 + n[1], s16 * 1.4, 0.4, "sawtooth", 700);
        });
      }
    }
    return c.bars * bar;
  }

  // Glue compressor into a fast limiter so kicks never clip, whatever the speaker
  function masterChain(c) {
    var trim = c.createGain(), comp = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor();
    trim.gain.value = 0.62;
    comp.threshold.value = -18; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
    lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
    trim.connect(comp); comp.connect(lim); lim.connect(c.destination);
    return trim;
  }
  function stopSound(silent) {
    clearTimeout(audio.timer);
    cancelAnimationFrame(audio.frame);
    if (audio.master && audio.ctx) {
      var t = audio.ctx.currentTime;
      try {
        audio.master.gain.cancelScheduledValues(t);
        audio.master.gain.setValueAtTime(audio.master.gain.value, t);
        audio.master.gain.linearRampToValueAtTime(0, t + 0.08);
      } catch (e) {}
      var old = audio.master;
      setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 150);
    }
    audio.master = null;
    var was = audio.playing;
    audio.playing = null;
    if (was && !silent) render();
  }

  function playSound(id) {
    if (!CLIPS[id]) return;
    if (audio.playing === id) { stopSound(); return; }
    stopSound(true);
    FFListen.listen.stop(false);
    Array.prototype.forEach.call(root.querySelectorAll("video"), function (v) { try { v.pause(); } catch (e) {} });
    if (!audioSetup()) { showToast("Sorry, this browser can’t play the clips"); render(); return; }
    var c = audio.ctx;
    var master = c.createGain();
    master.gain.value = 0.85;
    master.connect(masterChain(c));
    audio.master = master;
    var t0 = c.currentTime + 0.08;
    var len = arrange(id, master, t0);
    master.gain.setValueAtTime(0.85, t0 + len - 0.6);
    master.gain.linearRampToValueAtTime(0, t0 + len);
    audio.playing = id; audio.start = t0; audio.length = len;
    audio.timer = setTimeout(function () { stopSound(); }, (len + 0.3) * 1000);
    render();
    tickSound();
  }

  function tickSound() {
    if (!audio.playing) return;
    var p = Math.min(1, Math.max(0, (audio.ctx.currentTime - audio.start) / audio.length));
    var left = Math.max(0, Math.ceil(audio.length - (audio.ctx.currentTime - audio.start)));
    Array.prototype.forEach.call(root.querySelectorAll('[data-sound="' + audio.playing + '"]'), function (el) {
      var bar = el.querySelector(".clip-progress i");
      if (bar) bar.style.width = (p * 100) + "%";
      var tm = el.querySelector(".clip-time");
      if (tm) tm.textContent = "0:" + (left < 10 ? "0" : "") + left;
    });
    audio.frame = requestAnimationFrame(tickSound);
  }

  function clipSeconds(id) { var c = CLIPS[id]; return Math.round(c.bars * 16 * 60 / c.bpm / 4); }

  // The play control used on the Listen decoder and on event pages
  function clipButton(id, label, extraClass) {
    var on = audio.playing === id, secs = clipSeconds(id);
    return '<button class="clip-button ' + (extraClass || "") + (on ? " playing" : "") + '" type="button" data-sound="' + id + '" ' + act("playSound", id) +
      ' aria-pressed="' + on + '"><span class="clip-icon" aria-hidden="true">' + (on ? "■" : "▶") + "</span>" +
      '<span class="clip-label">' + (on ? "Stop" : label) + '</span><span class="clip-time">0:' + (secs < 10 ? "0" : "") + secs + "</span>" +
      '<span class="clip-progress" aria-hidden="true"><i></i></span></button>';
  }

