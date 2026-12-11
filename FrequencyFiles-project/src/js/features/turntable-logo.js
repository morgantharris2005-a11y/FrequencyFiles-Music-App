  // ---- Home logo turntable: the record spins and the tonearm swings onto it when the app opens ----
  // The logo art is split into three layers: the turntable with the arm painted out, a canvas that
  // re-draws the record rotated in perspective, and the tonearm cut out so it can pivot.
  var Deck = (function () {
    var SRC_W = 1014, SRC_H = 755;
    // Perspective model of the record, fitted to the artwork (source pixels):
    //   x = C + A*u/(1+G*v),  y = (F + E*v)/(1+G*v)   for (u,v) on the unit disc
    var C = 410, A = 261.2017, E = 54.6463, F = 197.6395, G = -0.3013, EDGE = 0.985;
    var BX = 130, BY = 104, BW = 560, BH = 262;            // record bounding box in the artwork
    var ARM = { x: 712, y: 164, w: 152, h: 238, px: 812, py: 150 };
    var PLAY_ANGLE = 28, RPM = 33.333;
    var st = { playing: false, intro: false, angle: 0, speed: 0, raf: 0, last: 0, visible: true };
    var els = null, map = null, srcImg = null, io = null;

    function pct(v, of) { return (v / of * 100).toFixed(3) + "%"; }
    function html() {
      return '<button type="button" class="hero-logo ff-deck' + (st.playing ? " is-playing" : "") + '" ' + act("deck") +
        ' aria-pressed="' + st.playing + '" aria-label="FrequencyFiles turntable logo. ' + (st.playing ? "Stop" : "Play") + ' the record">' +
        '<img class="deck-base" src="' + IMG.logoBase + '" alt="" draggable="false">' +
        '<canvas class="deck-disc" aria-hidden="true" style="left:' + pct(BX, SRC_W) + ";top:" + pct(BY, SRC_H) + ";width:" + pct(BW, SRC_W) + ";height:" + pct(BH, SRC_H) + '"></canvas>' +
        '<img class="deck-arm" src="' + IMG.logoArm + '" alt="" draggable="false" style="left:' + pct(ARM.x, SRC_W) + ";top:" + pct(ARM.y, SRC_H) + ";width:" + pct(ARM.w, SRC_W) +
        ";transform-origin:" + pct(ARM.px - ARM.x, ARM.w) + " " + pct(ARM.py - ARM.y, ARM.h) + '">' +
        "</button>";
    }

    function buildMap(cw, ch) {
      // for every canvas pixel: its point on the flat record (u,v), or skip if off the record
      var n = cw * ch, U = new Float32Array(n), V = new Float32Array(n), Al = new Uint8Array(n);
      var sx = BW / cw, sy = BH / ch, feather = 1.5 * sx / A;
      for (var j = 0; j < ch; j++) {
        var Y = BY + (j + 0.5) * sy, v = (Y - F) / (E - G * Y), den = 1 + G * v;
        for (var i = 0; i < cw; i++) {
          var X = BX + (i + 0.5) * sx, u = (X - C) * den / A, r = Math.sqrt(u * u + v * v), k = j * cw + i;
          if (r >= EDGE) continue;
          U[k] = u; V[k] = v; Al[k] = r > EDGE - feather ? Math.round(255 * (EDGE - r) / feather) : 255;
        }
      }
      // the artwork itself, scaled once to canvas resolution, is what gets sampled
      // sampled at the artwork's full resolution so the far side of the record stays crisp when it swings to the front
      var sw = Math.max(cw, Math.round(BW * srcImg.naturalWidth / SRC_W)), sh = Math.max(ch, Math.round(BH * srcImg.naturalHeight / SRC_H));
      var off = document.createElement("canvas"); off.width = sw; off.height = sh;
      var octx = off.getContext("2d"); octx.imageSmoothingQuality = "high";
      octx.drawImage(srcImg, BX * srcImg.naturalWidth / SRC_W, BY * srcImg.naturalHeight / SRC_H,
        BW * srcImg.naturalWidth / SRC_W, BH * srcImg.naturalHeight / SRC_H, 0, 0, sw, sh);
      var src = octx.getImageData(0, 0, sw, sh).data, sn = sw * sh;
      // the artwork shows the lettering faintly through the record; leave that out of the spinning copy
      for (var k2 = 0; k2 < sn; k2++) {
        var q4 = k2 * 4, rr = src[q4], gg = src[q4 + 1], bb = src[q4 + 2];
        if (rr - gg > -5 && rr + gg + bb < 420 && rr - gg < 60) { src[q4] = 69; src[q4 + 1] = 77; src[q4 + 2] = 66; }
      }
      var ctx = els.canvas.getContext("2d");
      return { cw: cw, ch: ch, sw: sw, sh: sh, U: U, V: V, Al: Al, src: src, ctx: ctx, out: ctx.createImageData(cw, ch), drawn: null };
    }

    function draw() {
      var m = map; if (!m) return;
      if (m.drawn === st.angle) return;
      var c = Math.cos(st.angle), s = Math.sin(st.angle), U = m.U, V = m.V, Al = m.Al, src = m.src, o = m.out.data;
      var cw = m.cw, ch = m.ch, sw = m.sw, sh = m.sh, kx = sw / BW, ky = sh / BH, n = cw * ch;
      for (var k = 0; k < n; k++) {
        var a = Al[k], p = k * 4;
        if (!a) { o[p + 3] = 0; continue; }
        // rotate back to find which part of the still artwork is under this pixel now
        var u = U[k] * c + V[k] * s, v = V[k] * c - U[k] * s, den = 1 + G * v;
        var fx = ((C + A * u / den) - BX) * kx - 0.5, fy = ((F + E * v) / den - BY) * ky - 0.5;
        var x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0;
        if (x0 < 0) { x0 = 0; tx = 0; } if (y0 < 0) { y0 = 0; ty = 0; }
        if (x0 > sw - 2) { x0 = sw - 2; tx = 1; } if (y0 > sh - 2) { y0 = sh - 2; ty = 1; }
        var q = (y0 * sw + x0) * 4, q2 = q + sw * 4;
        for (var ch4 = 0; ch4 < 3; ch4++) {
          var top = src[q + ch4] + (src[q + 4 + ch4] - src[q + ch4]) * tx;
          var bot = src[q2 + ch4] + (src[q2 + 4 + ch4] - src[q2 + ch4]) * tx;
          o[p + ch4] = top + (bot - top) * ty;
        }
        o[p + 3] = a;
      }
      m.ctx.putImageData(m.out, 0, 0);
      m.drawn = st.angle;
    }

    function size() {
      if (!els || !srcImg || !srcImg.complete || !srcImg.naturalWidth) return false;
      var r = els.canvas.getBoundingClientRect(); if (!r.width) return false;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cw = Math.max(60, Math.round(r.width * dpr)), ch = Math.max(30, Math.round(r.height * dpr));
      if (!map || map.cw !== cw || map.ch !== ch) {
        els.canvas.width = cw; els.canvas.height = ch;
        try { map = buildMap(cw, ch); } catch (e) { map = null; return false; }
      }
      return true;
    }

    function loop(t) {
      st.raf = 0;
      if (!els || !els.root.isConnected) return;
      var dt = st.last ? Math.min((t - st.last) / 1000, 0.1) : 0; st.last = t;
      var target = st.playing ? RPM / 60 * 2 * Math.PI : 0;
      // the motor takes ~0.8s to reach speed; letting go, the platter coasts to a stop over ~2.4s, in step with the music
      var accel = st.playing ? 4.4 : 1.45;
      st.speed += Math.max(-accel * dt, Math.min(accel * dt, target - st.speed));
      if (st.speed > 0) st.angle = (st.angle + st.speed * dt) % (2 * Math.PI);
      if (st.visible && size()) draw();
      if (st.speed > 0 || st.playing) st.raf = requestAnimationFrame(loop);
      else st.last = 0;
    }
    function kick() { if (!st.raf) { st.last = 0; st.raf = requestAnimationFrame(loop); } }

    function setPlaying(on) {
      st.playing = on;
      if (!els) return;
      els.root.classList.toggle("is-playing", on);
      els.root.setAttribute("aria-pressed", String(on));
      els.root.setAttribute("aria-label", "FrequencyFiles turntable logo. " + (on ? "Stop" : "Play") + " the record");
      kick();
    }

    function mount() {
      var root = mainEl && mainEl.querySelector(".ff-deck");
      if (!root) { els = null; return; }
      if (els && els.root === root) return;
      els = { root: root, canvas: root.querySelector(".deck-disc"), arm: root.querySelector(".deck-arm") };
      map = null;
      if (!srcImg) { srcImg = new Image(); srcImg.src = IMG.logoBase; }
      var paint = function () { if (size()) draw(); };
      if (srcImg.complete) paint(); else srcImg.addEventListener("load", paint, { once: true });
      if (io) io.disconnect();
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (es) { st.visible = es[0].isIntersecting; if (st.visible) { map && (map.drawn = null); kick(); } });
        io.observe(root);
      }
      if (st.playing) kick();
      // first time the app opens on Home: start the record, then drop the needle
      if (!st.intro) {
        st.intro = true;
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) setTimeout(function () { if (els && !st.playing) setPlaying(true); }, 450);
      }
    }

    window.addEventListener("resize", function () { if (els) { map = null; if (size()) draw(); } });
    // Tapping the record to start it plays the "FrequencyFiles" DJ tag
    var tag = { buf: null, loading: false, src: null, gain: null, key: "tag" };
    function tagBuffer(cb) { decodeOnce(tag, cb); }
    function decodeOnce(o, cb) {
      if (o.buf) return cb(o.buf);
      var uri = window.FF_AUDIO && window.FF_AUDIO[o.key]; if (!uri || o.loading) return;
      o.loading = true;
      try {
        var bin = atob(uri.slice(uri.indexOf(",") + 1)), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var done = function (b) { o.buf = b; o.loading = false; cb(b); }, fail = function () { o.loading = false; };
        var pr = audio.ctx.decodeAudioData(bytes.buffer, done, fail);
        if (pr && pr.catch) pr.catch(fail);
      } catch (e) { o.loading = false; }
    }
    function stopTag(fade) {
      if (!tag.src) return;
      var c = audio.ctx, t = c.currentTime;
      try { tag.gain.gain.setTargetAtTime(0, t, fade || 0.05); tag.src.stop(t + (fade || 0.05) * 5); } catch (e) {}
      tag.src = null;
    }
    // Tap the record: playing -> the arm lifts and the record slows to a stop; stopped -> it starts again (with the tag, if one is added)
    // Music from the documentary loops while the record plays: two 4-bar phrases cut on the downbeat so the loop is seamless.
    // In the file the loop runs 0.3s → 11.866s; the 0.3s either side are copies of the loop, so it stays seamless whatever delay the MP3 decoder adds.
    var mus = { buf: null, loading: false, src: null, gain: null, key: "loop", on: false };
    var LOOP_START = 0.3, LOOP_END = 11.866009, MUSIC_LEVEL = 0.62;
    // Dad's voice note comes in on beat 3 of the first bar, with the music dipping a little under him
    // and his last word echoing in time with the track (quarter-note echo baked into the clip).
    var BEAT = 5.783 / 16, SPEECH = 1.52, VOICE_BEAT = 2;
    function startMusic(delay) {
      if (!audioSetup()) return;
      decodeOnce(tag, function () {}); 
      decodeOnce(mus, function (b) {
        var go = function () {
          if (!st.playing || !mus.on) return;
          stopMusic(true); stopTag(0.02);
          var c = audio.ctx, now = c.currentTime, t = now + delay, src = c.createBufferSource(), g = c.createGain();
          src.buffer = b; src.loop = true; src.loopStart = LOOP_START; src.loopEnd = LOOP_END;
          g.gain.setValueAtTime(0.0001, now); g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(MUSIC_LEVEL, t + 0.45);
          src.connect(g); g.connect(c.destination);
          src.start(t, LOOP_START);
          mus.src = src; mus.gain = g;
          if (tag.buf) {
            var vt = t + VOICE_BEAT * BEAT, dip = MUSIC_LEVEL * 0.55;
            g.gain.setValueAtTime(MUSIC_LEVEL, vt - 0.15); g.gain.linearRampToValueAtTime(dip, vt);
            // as his slowed ending fades, the music rises to meet it
            g.gain.setValueAtTime(dip, vt + SPEECH - 0.8); g.gain.linearRampToValueAtTime(MUSIC_LEVEL * 0.75, vt + SPEECH); g.gain.linearRampToValueAtTime(MUSIC_LEVEL, vt + SPEECH + 1.2);
            var vs = c.createBufferSource(), vg = c.createGain();
            vs.buffer = tag.buf; vg.gain.value = 0.85; vs.connect(vg); vg.connect(c.destination);
            vs.start(vt);
            vs.onended = function () { if (tag.src === vs) tag.src = null; };
            tag.src = vs; tag.gain = vg;
          }
        };
        // wait for the voice to finish decoding (it's small) so it can be lined up with the beat
        if (tag.buf || !(window.FF_AUDIO && window.FF_AUDIO.tag)) go();
        else { var tries = 0; (function wait() { if (tag.buf || ++tries > 20) go(); else setTimeout(wait, 25); })(); }
      });
    }
    function stopMusic(fast) {
      if (!mus.src) return;
      var c = audio.ctx, t = c.currentTime, src = mus.src, g = mus.gain;
      mus.src = null;
      try {
        g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t);
        // leaving Home or another sound starting: a smooth fade rather than a cut
        if (fast) { g.gain.setTargetAtTime(0.0001, t, 0.3); src.stop(t + 1.6); return; }
        // power-down: the music eases down in speed and pitch with the platter while it fades away,
        // so it winds down into silence instead of stopping dead
        src.playbackRate.cancelScheduledValues(t); src.playbackRate.setValueAtTime(1, t);
        src.playbackRate.setTargetAtTime(0.1, t + 0.15, 0.85);
        g.gain.setTargetAtTime(0.0001, t + 0.25, 0.6);
        src.stop(t + 3.2);
      } catch (e) { try { src.stop(); } catch (e2) {} }
    }
    function soundOn(immediate) {
      mus.on = true;
      try { FFListen.listen.stopPreview(); } catch (e) {}
      stopSound(true);
      startMusic(immediate ? 0.1 : 1.7);              // 1.7s = when the needle lands
    }
    actions.deck = function () {
      // spinning by itself on open (browsers keep it silent until you touch the page): the first press brings the sound in
      if (st.playing && !mus.on) { soundOn(true); return; }
      setPlaying(!st.playing);
      if (st.playing) soundOn(false);
      else { mus.on = false; stopTag(0.12); stopMusic(false); }
    };
    // leaving Home: fade the music out and stop the deck so it never plays over other pages
    function leave() {
      if (!mus.on) return;
      mus.on = false; stopTag(0.1); stopMusic(true);
      st.playing = false; st.speed = 0;
    }
    // another sound starting (an Apple preview): just let the deck's music go quiet
    function silence() { if (mus.on) { mus.on = false; stopTag(0.1); stopMusic(true); } }
    return { html: html, mount: mount, leave: leave, silence: silence };
  })();

