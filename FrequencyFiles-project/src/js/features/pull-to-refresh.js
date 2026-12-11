  // ---------- Pull to refresh (spinning vinyl) ----------
  // Pull down from the top of any page: the vinyl turns with your pull, spins while refreshing,
  // then the page re-reads what's saved in this browser and redraws. Touch on phones; click-and-drag with a mouse.
  var PTR_TRIGGER = 64, PTR_MAX = 112, PTR_HOLD = 58;
  var ptr = { el: null, label: null, startY: 0, d: 0, pulling: false, armed: false, busy: false, mouse: false, swallowClick: false };
  var PTR_SKIP = ".record-stage, .tl-rail, input, select, textarea, .going-overlay, .bottom-nav, .topbar";

  function ptrAtTop() { var sc = scroller(); return (sc ? sc.scrollTop : window.scrollY) <= 0; }

  function ptrShow(d, animate) {
    ptr.d = d;
    var t = animate ? "transform .28s cubic-bezier(.2,.8,.2,1)" : "none";
    mainEl.style.transition = t;
    ptr.el.style.transition = t + ", opacity .2s";
    mainEl.style.transform = d ? "translateY(" + d + "px)" : "";
    ptr.el.style.transform = "translateY(" + d + "px)";
    ptr.el.style.opacity = d > 6 ? 1 : 0;
    if (!ptr.busy) {
      ptr.el.querySelector(".ptr-vinyl").style.transform = "rotate(" + (d * 4) + "deg)";
      ptr.label.textContent = d >= PTR_TRIGGER ? "Release to refresh" : "Pull to refresh";
    }
    ptr.el.classList.toggle("ready", d >= PTR_TRIGGER);
  }

  function ptrStart(y, target) {
    if (ptr.busy || state.goingId || !ptrAtTop() || (target.closest && target.closest(PTR_SKIP))) return false;
    ptr.startY = y; ptr.armed = true; ptr.pulling = false;
    return true;
  }
  // returns true when the move belongs to the pull (so the page shouldn't scroll)
  function ptrMove(y) {
    if (!ptr.armed) return false;
    var dy = y - ptr.startY;
    if (!ptr.pulling) {
      if (dy > 6 && ptrAtTop()) { ptr.pulling = true; ptr.startY = y - 6; }
      else if (dy < -4) { ptr.armed = false; return false; }
      else return false;
    }
    var pull = Math.max(0, y - ptr.startY);
    ptrShow(Math.min(PTR_MAX, pull * 0.55), false);
    return true;
  }
  function ptrEnd() {
    if (!ptr.armed) return;
    ptr.armed = false;
    if (!ptr.pulling) return;
    ptr.pulling = false;
    ptr.swallowClick = true;
    setTimeout(function () { ptr.swallowClick = false; }, 350);
    if (ptr.d >= PTR_TRIGGER) ptrRefresh(); else ptrShow(0, true);
  }

  function ptrRefresh() {
    ptr.busy = true;
    ptrShow(PTR_HOLD, true);
    ptr.el.classList.add("spinning");
    ptr.label.textContent = "Refreshing…";
    var started = Date.now();
    // re-read everything kept in this browser (it may have changed in another tab), then redraw
    stopSound(true);
    state.saved = load("ff-saved");
    state.interested = load("ff-interested");
    state.listened = load("ff-listened");
    state.attended = load("ff-attended");
    state.profile = loadObj("ff-profile", state.profile);
    state.notif = loadObj("ff-notif", state.notif);
    state.privacy = loadObj("ff-privacy", state.privacy);
    setTimeout(function () {
      ptr.el.classList.remove("spinning");
      ptr.busy = false;
      showToast("Up to date");
      render();
      ptrShow(0, true);
    }, Math.max(0, 1100 - (Date.now() - started)));
  }

  function initPullToRefresh() {
    ptr.el = shell.querySelector(".ptr");
    ptr.label = ptr.el.querySelector(".ptr-label");
    // touch: needs non-passive listeners so a pull at the top doesn't also scroll / trigger the browser's own refresh
    root.addEventListener("touchstart", function (ev) {
      if (ev.touches.length !== 1) { ptr.armed = false; return; }
      ptr.mouse = false;
      ptrStart(ev.touches[0].clientY, ev.target);
    }, { passive: true });
    root.addEventListener("touchmove", function (ev) {
      if (ptr.mouse || ev.touches.length !== 1) return;
      if (ptrMove(ev.touches[0].clientY) && ev.cancelable) ev.preventDefault();
    }, { passive: false });
    root.addEventListener("touchend", function () { if (!ptr.mouse) ptrEnd(); });
    root.addEventListener("touchcancel", function () { if (!ptr.mouse) { ptr.armed = false; ptr.pulling = false; ptrShow(0, true); } });
    // mouse: click and drag down at the top of a page
    root.addEventListener("mousedown", function (ev) {
      if (ev.button !== 0) return;
      if (ptrStart(ev.clientY, ev.target)) ptr.mouse = true;
    });
    window.addEventListener("mousemove", function (ev) {
      if (!ptr.mouse) return;
      if (ptrMove(ev.clientY)) { ev.preventDefault(); document.body.classList.add("ptr-dragging"); }
    });
    window.addEventListener("mouseup", function () {
      if (!ptr.mouse) return;
      ptr.mouse = false;
      document.body.classList.remove("ptr-dragging");
      ptrEnd();
    });
    // a pull shouldn't also count as a tap on whatever it started on
    root.addEventListener("click", function (ev) {
      if (ptr.swallowClick) { ev.stopPropagation(); ev.preventDefault(); ptr.swallowClick = false; }
    }, true);
  }

