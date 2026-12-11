  // ---------- History timeline scrubber ----------
  // A rail pinned over the timeline line: drag it or tap a chapter dot to move through the history.
  var TOPBAR = 64, NAVBAR = 74, GAP = 16;

  function timelineRail() {
    var dots = STORIES.map(function (s, i) {
      return '<button class="tl-dot" type="button" data-chapter="' + i + '" aria-label="Jump to ' + s.year + ": " + s.title + '"><i></i><em>' + s.year + "</em></button>";
    }).join("");
    return '<div class="tl-track"><div class="tl-rail" aria-label="Timeline scroller"><div class="tl-hit"></div><div class="tl-fill"></div>' + dots +
      '<div class="tl-thumb" role="slider" tabindex="0" aria-label="Scroll through the history" aria-valuemin="1" aria-valuemax="' + STORIES.length +
      '" aria-valuenow="1" aria-valuetext="' + STORIES[0].year + '"><span>' + STORIES[0].year + "</span></div></div></div>";
  }

  // The page scrolls on phones; inside the phone frame on wider screens the shell scrolls.
  function scroller() {
    return shell && shell.scrollHeight > shell.clientHeight + 1 && getComputedStyle(shell).overflowY !== "visible" ? shell : null;
  }
  function viewH(sc) { return sc ? sc.clientHeight : window.innerHeight; }
  function scrollPos(sc) { return sc ? sc.scrollTop : window.scrollY; }
  function absTop(el, sc) {
    var r = el.getBoundingClientRect().top;
    return sc ? r - sc.getBoundingClientRect().top + sc.scrollTop : r + window.scrollY;
  }
  function scrollToY(y, smooth) {
    var sc = scroller(), opts = { top: Math.max(0, y), behavior: smooth ? "smooth" : "instant" };
    try { (sc || window).scrollTo(opts); } catch (e) { (sc || window).scrollTo(0, Math.max(0, y)); }
  }

  // Scroll range covered by the rail: timeline top under the top bar → timeline bottom above the nav.
  function tlRange() {
    var tl = mainEl && mainEl.querySelector(".timeline");
    if (!tl) return null;
    var sc = scroller(), top = absTop(tl, sc);
    var s0 = top - TOPBAR - GAP;
    var s1 = top + tl.offsetHeight - viewH(sc) + NAVBAR + GAP;
    var stops = Array.prototype.map.call(tl.querySelectorAll(".timeline-entry"), function (en) { return absTop(en, sc) - TOPBAR - GAP; });
    return { tl: tl, sc: sc, s0: s0, s1: Math.max(s1, s0 + 1), stops: stops };
  }
  function toP(rg, y) { return Math.min(1, Math.max(0, (y - rg.s0) / (rg.s1 - rg.s0))); }

  var tlFrame = 0;
  function updateTimeline() {
    tlFrame = 0;
    var rail = mainEl && mainEl.querySelector(".tl-rail");
    if (!rail) return;
    var rg = tlRange(); if (!rg) return;
    var h = Math.max(160, viewH(rg.sc) - TOPBAR - NAVBAR - 2 * GAP - 24);
    rail.style.height = h + "px";
    var pos = scrollPos(rg.sc), p = toP(rg, pos);
    var current = 0;
    rg.stops.forEach(function (s, i) { if (pos >= s - 40) current = i; });
    if (p >= 0.999) current = rg.stops.length - 1;
    rail.querySelector(".tl-fill").style.height = (p * 100) + "%";
    var thumb = rail.querySelector(".tl-thumb");
    thumb.style.top = (p * 100) + "%";
    thumb.querySelector("span").textContent = STORIES[current].year;
    thumb.setAttribute("aria-valuenow", current + 1);
    thumb.setAttribute("aria-valuetext", STORIES[current].year + ", " + STORIES[current].title);
    Array.prototype.forEach.call(rail.querySelectorAll(".tl-dot"), function (d, i) {
      d.style.top = (toP(rg, rg.stops[i]) * 100) + "%";
      d.classList.toggle("passed", i <= current);
      d.classList.toggle("current", i === current);
    });
  }
  function queueTimeline() { if (!tlFrame) tlFrame = requestAnimationFrame(updateTimeline); }

  function goChapter(i) {
    var rg = tlRange(); if (!rg) return;
    i = Math.max(0, Math.min(STORIES.length - 1, i));
    scrollToY(rg.stops[i], true);
  }
  function currentChapter() {
    var t = mainEl.querySelector(".tl-thumb");
    return t ? +t.getAttribute("aria-valuenow") - 1 : 0;
  }

  var drag = null;
  function dragTo(clientY) {
    var rail = mainEl.querySelector(".tl-rail"), rg = tlRange();
    if (!rail || !rg) return;
    var r = rail.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
    scrollToY(rg.s0 + p * (rg.s1 - rg.s0), false);
  }

  function initTimelineEvents() {
    window.addEventListener("scroll", queueTimeline, { passive: true });
    window.addEventListener("resize", queueTimeline);
    shell.addEventListener("scroll", queueTimeline, { passive: true });

    mainEl.addEventListener("pointerdown", function (ev) {
      var rail = ev.target.closest(".tl-rail");
      if (!rail) return;
      var dot = ev.target.closest(".tl-dot");
      if (dot) return;                       // dots are handled as clicks (smooth jump)
      ev.preventDefault();
      drag = { id: ev.pointerId, rail: rail };
      rail.classList.add("dragging");
      try { rail.setPointerCapture(ev.pointerId); } catch (e) {}
      dragTo(ev.clientY);
    });
    mainEl.addEventListener("pointermove", function (ev) {
      if (drag && ev.pointerId === drag.id) { ev.preventDefault(); dragTo(ev.clientY); }
    });
    function endDrag(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      drag.rail.classList.remove("dragging");
      drag = null;
    }
    mainEl.addEventListener("pointerup", endDrag);
    mainEl.addEventListener("pointercancel", endDrag);
    mainEl.addEventListener("click", function (ev) {
      var dot = ev.target.closest(".tl-dot");
      if (dot) goChapter(+dot.getAttribute("data-chapter"));
    });
    mainEl.addEventListener("keydown", function (ev) {
      if (!ev.target.classList || !ev.target.classList.contains("tl-thumb")) return;
      var c = currentChapter(), k = ev.key;
      if (k === "ArrowDown" || k === "ArrowRight" || k === "PageDown") goChapter(c + 1);
      else if (k === "ArrowUp" || k === "ArrowLeft" || k === "PageUp") goChapter(c - 1);
      else if (k === "Home") goChapter(0);
      else if (k === "End") goChapter(STORIES.length - 1);
      else return;
      ev.preventDefault();
    });
  }

