  function renderMain() {
    if (state.detail && state.detail.type === "story") {
      var s = STORIES.filter(function (x) { return x.id === state.detail.id; })[0];
      if (s) return storyDetail(s);
    }
    if (state.detail && state.detail.type === "event") {
      var e = EVENTS.filter(function (x) { return x.id === state.detail.id; })[0];
      if (e) return eventDetail(e);
    }
    state.detail = null;
    return ({ home: homeView, history: historyView, listen: listenView, events: eventsView, saved: savedView, settings: settingsView }[state.view] || homeView)();
  }

  var root = document.getElementById("root");

  var shell = null, mainEl, navEl, layerEl;
  function buildShell() {
    root.innerHTML =
      '<div class="app-shell"><header class="topbar"><button class="wordmark" ' + act("nav", "home") + ' aria-label="FrequencyFiles home">FREQUENCY<span>FILES</span></button>' +
      '<div class="topbar-right"><span class="issue">MCR / ISSUE 001</span><button class="round-button ff-gear" ' + act("settings") + ' aria-label="Open settings">' + icon(GEAR) + "</button></div></header>" +
      '<div class="ptr" aria-hidden="true"><div class="ptr-box"><div class="ptr-vinyl"></div><span class="ptr-label">Pull to refresh</span></div></div>' +
      '<main></main><nav class="bottom-nav" aria-label="Primary navigation"></nav><div class="ff-layers"></div>' +
      "<footer><span>FREQUENCYFILES © 2025</span><span>PHOTOGRAPHY: SUSHIL NASH + SKYLER GERALD / UNSPLASH</span><span>STUDENT PROTOTYPE / MANCHESTER</span></footer></div>";
    shell = root.querySelector(".app-shell");
    mainEl = shell.querySelector("main");
    navEl = shell.querySelector(".bottom-nav");
    layerEl = shell.querySelector(".ff-layers");
    initTimelineEvents();
    initScratchEvents();
    initPullToRefresh();
    FFListen.listen.init(function () {
      // only redraw while the Listen page is showing, so a track changing never wipes another page (e.g. a half-typed profile)
      if (state.view === "listen" && !state.detail) render();
    }, {
      previewsAllowed: previewsAllowed,
      previewsOffHtml: function () {
        return '<div class="ff-status ff-previews-off" role="status"><p>' + (state.consent.decided ? "Previews off – enable in Privacy settings" : "Previews are waiting for your choice in the cookie banner.") + "</p>" +
          '<button class="ff-control" ' + act("settings", "privacy") + ">Privacy settings</button></div>";
      },
      onStart: function (track) {
        stopSound(true);
        Deck.silence();
        Array.prototype.forEach.call(root.querySelectorAll("video"), function (v) { try { v.pause(); } catch (e) {} });
        recordListen(track.trackName + " — " + track.artistName);
      }
    });
  }

  function render(scrollTop) {
    if (!shell) buildShell();
    mainEl.innerHTML = renderMain();
    navEl.innerHTML = NAV.map(function (n) {
      return '<button class="' + (state.view === n.id && !state.detail ? "active" : "") + '" ' + act("nav", n.id) + ">" + icon(n.icon) + "<span>" + n.label + "</span></button>";
    }).join("");
    renderLayers();
    var gear = shell.querySelector(".ff-gear");
    if (gear) gear.classList.toggle("active", state.view === "settings");
    syncHash();
    if (state.view === "history" && !state.detail) queueTimeline();
    if (state.view === "home" && !state.detail) Deck.mount(); else Deck.leave();
    if (scrollTop) {
      // On phones the page scrolls; on wider screens the phone frame (.app-shell) scrolls.
      [window, shell].forEach(function (t) {
        try { t.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { try { t.scrollTo(0, 0); } catch (e2) {} }
      });
    }
  }

