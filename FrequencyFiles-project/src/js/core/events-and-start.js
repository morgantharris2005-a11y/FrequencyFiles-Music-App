  // toast, "who's interested" sheet and cookie banner only (safe to redraw without touching the page)
  function renderLayers() {
    if (!layerEl) return;
    layerEl.innerHTML = (state.toast ? '<div class="toast" role="status">' + state.toast + "</div>" : "") + goingSheet() + consentBanner();
    // while the banner is up, leave room under the page so nothing is trapped behind it
    var banner = layerEl.querySelector(".consent");
    shell.classList.toggle("has-consent", !!banner);
    if (banner) shell.style.setProperty("--consent-h", banner.offsetHeight + "px");
  }

  // One delegated click handler: the innermost element with data-act wins (mirrors stopPropagation in the design)
  root.addEventListener("click", function (ev) {
    var ra = ev.target.closest('a[href^="https://ra.co/"]');
    if (ra) bumpMetric("ticket", state.detail && state.detail.type === "event" ? state.detail.id : null);
    var link = ev.target.closest("a[data-listen]");
    if (link) { recordListen(link.getAttribute("data-listen")); return; }
    var el = ev.target.closest("[data-act]");
    if (!el || !root.contains(el)) return;
    var name = el.getAttribute("data-act"), arg = el.getAttribute("data-arg");
    if (name === "open-story") return actions.open("story", arg);
    if (name === "open-event") return actions.open("event", arg);
    if (actions[name]) actions[name](arg);
  });
  root.addEventListener("change", function (ev) {
    var f = ev.target.getAttribute && ev.target.getAttribute("data-filter");
    if (f === "date") { state.dateFilter = ev.target.value; render(); }
    if (f === "price") { state.priceFilter = ev.target.value; render(); }
  });
  root.addEventListener("click", function (ev) {
    var b = ev.target.closest(".doc-play, .doc-watch");
    if (!b) return;
    var v = b.closest(".content-wrap").querySelector(".doc-video");
    v.controls = true;
    var p = v.play();
    if (p && p.catch) p.catch(function () { showToast("The film couldn’t start. Try the play button again."); });
  });
  root.addEventListener("play", function (ev) {
    if (ev.target.tagName !== "VIDEO") return;
    ev.target.controls = true;
    ev.target.closest(".content-wrap").classList.add("doc-started");
    stopSound(true);
    FFListen.listen.stop(false);
  }, true);
  root.addEventListener("submit", function (ev) {
    var f = ev.target;
    if (f.getAttribute("data-form") !== "profile") return;
    ev.preventDefault();
    var level = f.querySelector('input[name="level"]:checked');
    state.profile = {
      name: f.elements.name.value.trim().slice(0, 40),
      area: f.elements.area.value,
      sounds: Array.prototype.map.call(f.querySelectorAll('input[name="sound"]:checked'), function (i) { return i.value; }),
      level: level ? level.value : ""
    };
    store("ff-profile", state.profile);
    showToast("Profile saved");
    state.settingsSub = null;
    render(true);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && state.goingId) actions.closeGoing();
  });

  render();
  initShared();
})();
