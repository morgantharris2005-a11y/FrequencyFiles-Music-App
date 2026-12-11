  // ---------- Vinyl scratch (Listen header) ----------
  // Tap the record for a quick "baby scratch"; swipe sideways to drag it back and forth.
  // The scratched sound is a short "ahh" vocal stab synthesised once in code, then played
  // forwards or backwards at the speed of your finger, plus a little needle hiss.
  var scratch = { out: null, fwd: null, rev: null, hiss: null, src: null, dir: 0, gain: null, hissGain: null, hissSrc: null,
    pos: 0.25, idle: 0, drag: null, angle: 0 };
  var NORMAL_SPEED = 3.49;               // 33⅓ rpm in radians per second

  function buildScratchSample() {
    var ctx = audio.ctx, sr = ctx.sampleRate, len = Math.floor(sr * 1.6);
    var fwd = ctx.createBuffer(1, len, sr), d = fwd.getChannelData(0);
    // vowel "ahh": harmonics shaped by formants around 750, 1150 and 2600 Hz
    var formants = [[750, 110, 1], [1150, 140, 0.55], [2600, 260, 0.22]];
    var harm = [];
    for (var h = 1; h <= 30; h++) harm.push(h);
    for (var i = 0; i < len; i++) {
      var t = i / sr;
      // two syllables ("ah-ah") so the scratch has something to chop
      var syl = t < 0.62 ? Math.sin(Math.PI * Math.min(1, t / 0.62)) : t < 0.7 ? 0 : Math.sin(Math.PI * Math.min(1, (t - 0.7) / 0.8));
      var env = Math.pow(Math.max(0, syl), 0.6);
      var f0 = 165 * (1 + 0.012 * Math.sin(2 * Math.PI * 5.5 * t)) * (t < 0.7 ? 1.06 : 1);
      var v = 0;
      for (var k = 0; k < harm.length; k++) {
        var f = f0 * harm[k];
        if (f > 5000) break;
        var a = 0;
        for (var j = 0; j < formants.length; j++) {
          var fm = formants[j], x = (f - fm[0]) / fm[1];
          a += fm[2] * Math.exp(-0.5 * x * x);
        }
        v += (a + 0.02) * Math.sin(2 * Math.PI * f * t + k);
      }
      d[i] = env * v * 0.22 + (Math.random() * 2 - 1) * 0.01 * env;
    }
    var rev = ctx.createBuffer(1, len, sr), r = rev.getChannelData(0);
    for (var n = 0; n < len; n++) r[n] = d[len - 1 - n];
    var hiss = ctx.createBuffer(1, sr, sr), hd = hiss.getChannelData(0);
    for (var m = 0; m < sr; m++) hd[m] = (Math.random() * 2 - 1) * (Math.random() < 0.002 ? 3 : 1);   // hiss with crackle
    scratch.fwd = fwd; scratch.rev = rev; scratch.hiss = hiss;
  }

  function scratchReady() {
    if (!audioSetup()) return false;
    if (!scratch.fwd) buildScratchSample();
    var c = audio.ctx;
    if (!scratch.gain) {
      scratch.out = masterChain(c);
      scratch.gain = c.createGain(); scratch.gain.gain.value = 0;
      scratch.gain.connect(scratch.out);
      scratch.hissGain = c.createGain(); scratch.hissGain.gain.value = 0;
      var bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = 0.7;
      scratch.hissGain.connect(bp); bp.connect(scratch.out);
    }
    if (!scratch.hissSrc) {
      scratch.hissSrc = c.createBufferSource(); scratch.hissSrc.buffer = scratch.hiss; scratch.hissSrc.loop = true;
      scratch.hissSrc.connect(scratch.hissGain); scratch.hissSrc.start();
    }
    return true;
  }

  function sampleLen() { return scratch.fwd.duration; }

  // Start (or keep) a source playing in the given direction from the current position
  function scratchSource(dir, at) {
    var c = audio.ctx;
    if (scratch.src && scratch.dir === dir) return scratch.src;
    if (scratch.src) { try { scratch.src.stop(at); } catch (e) {} }
    var s = c.createBufferSource();
    s.buffer = dir > 0 ? scratch.fwd : scratch.rev;
    s.loop = true;
    s.playbackRate.value = 0.0001;
    s.connect(scratch.gain);
    var L = sampleLen(), off = dir > 0 ? scratch.pos : L - scratch.pos;
    s.start(at, Math.max(0, Math.min(L - 0.001, off)));
    scratch.src = s; scratch.dir = dir;
    return s;
  }

  // Set the "platter speed" (record turns per normal speed; negative = backwards)
  function scratchSpeed(rate, dt) {
    var c = audio.ctx, now = c.currentTime, L = sampleLen();
    scratch.pos = ((scratch.pos + rate * dt) % L + L) % L;
    var mag = Math.min(4, Math.abs(rate));
    if (mag < 0.02) {
      scratch.gain.gain.setTargetAtTime(0, now, 0.015);
      scratch.hissGain.gain.setTargetAtTime(0, now, 0.03);
      if (scratch.src) scratch.src.playbackRate.setTargetAtTime(0.0001, now, 0.01);
      return;
    }
    var s = scratchSource(rate > 0 ? 1 : -1, now);
    s.playbackRate.setTargetAtTime(Math.max(0.0001, mag), now, 0.008);
    scratch.gain.gain.setTargetAtTime(Math.min(1, 0.25 + mag * 0.45), now, 0.01);
    scratch.hissGain.gain.setTargetAtTime(Math.min(0.06, mag * 0.025), now, 0.02);
  }

  function scratchRelease() {
    if (!audio.ctx || !scratch.gain) return;
    var now = audio.ctx.currentTime;
    scratch.gain.gain.setTargetAtTime(0, now, 0.03);
    scratch.hissGain.gain.setTargetAtTime(0, now, 0.05);
    var s = scratch.src;
    if (s) { s.playbackRate.setTargetAtTime(0.0001, now, 0.03); try { s.stop(now + 0.3); } catch (e) {} }
    scratch.src = null; scratch.dir = 0;
  }

  // A quick forward-back "baby scratch" for taps and the keyboard
  function babyScratch() {
    if (!scratchReady()) return;
    var c = audio.ctx, t = c.currentTime + 0.01, L = sampleLen();
    var plan = [[1, 0, 0.12, 2.3], [-1, 0.12, 0.12, 2.0], [1, 0.27, 0.09, 2.6], [-1, 0.36, 0.11, 2.1]];
    plan.forEach(function (p) {
      var s = c.createBufferSource(), g = c.createGain();
      s.buffer = p[0] > 0 ? scratch.fwd : scratch.rev;
      var off = p[0] > 0 ? scratch.pos : L - scratch.pos - 0.05;
      var st = t + p[1], dur = p[2];
      s.playbackRate.setValueAtTime(0.05, st);
      s.playbackRate.linearRampToValueAtTime(p[3], st + dur * 0.45);
      s.playbackRate.linearRampToValueAtTime(0.05, st + dur);
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.9, st + 0.012);
      g.gain.setValueAtTime(0.9, st + dur - 0.02);
      g.gain.linearRampToValueAtTime(0, st + dur);
      s.connect(g); g.connect(scratch.out);
      s.start(st, Math.max(0, Math.min(L - 0.01, off))); s.stop(st + dur + 0.02);
    });
    var stage = mainEl.querySelector(".record-stage");
    if (stage) { stage.classList.remove("wiggle"); void stage.offsetWidth; stage.classList.add("wiggle"); }
  }

  function setRecordAngle(stage) { stage.style.setProperty("--scratch-angle", scratch.angle + "rad"); }

  function initScratchEvents() {
    mainEl.addEventListener("pointerdown", function (ev) {
      var stage = ev.target.closest(".record-stage");
      if (!stage) return;
      scratchReady();
      scratch.drag = { id: ev.pointerId, stage: stage, x: ev.clientX, y: ev.clientY, t: performance.now(), lastX: ev.clientX, lastT: performance.now(),
        moved: false, r: stage.getBoundingClientRect().width / 2 };
      stage.classList.add("held");
    });
    mainEl.addEventListener("pointermove", function (ev) {
      var d = scratch.drag;
      if (!d || ev.pointerId !== d.id || !audio.ctx) return;
      var now = performance.now(), dx = ev.clientX - d.lastX, dt = Math.max(0.004, (now - d.lastT) / 1000);
      if (!d.moved && Math.abs(ev.clientX - d.x) > 6) {
        d.moved = true;
        try { d.stage.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      if (!d.moved) return;
      var dAngle = dx / (d.r * 0.75);                // finger on the upper half: moving right turns clockwise
      scratch.angle += dAngle;
      setRecordAngle(d.stage);
      scratchSpeed((dAngle / dt) / NORMAL_SPEED, dt);
      d.lastX = ev.clientX; d.lastT = now;
      clearTimeout(scratch.idle);
      scratch.idle = setTimeout(function () { if (scratch.drag) scratchSpeed(0, 0.02); }, 45);   // finger held still = record stopped
    });
    function end(ev) {
      var d = scratch.drag;
      if (!d || ev.pointerId !== d.id) return;
      d.stage.classList.remove("held");
      clearTimeout(scratch.idle);
      if (!d.moved && ev.type === "pointerup" && performance.now() - d.t < 400) babyScratch();
      else scratchRelease();
      scratch.drag = null;
    }
    mainEl.addEventListener("pointerup", end);
    mainEl.addEventListener("pointercancel", end);
    mainEl.addEventListener("keydown", function (ev) {
      if (ev.target.classList && ev.target.classList.contains("record-stage") && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault(); babyScratch();
      }
    });
  }

