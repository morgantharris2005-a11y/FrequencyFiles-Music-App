  // ---------- State ----------
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
  }
  function loadObj(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || "null"); return v && typeof v === "object" ? v : fallback; } catch (e) { return fallback; }
  }
  function store(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage unavailable */ }
  }

  var state = {
    view: "home",
    detail: null,          // { type: 'story'|'event', id }
    saved: load("ff-saved"),
    interested: load("ff-interested"),
    dateFilter: "any",
    priceFilter: "any",
    filter: "All sounds",
    goingId: null,
    toast: "",
    settingsSub: null,     // null = settings home, or one of SETTINGS_PAGES ids
    profile: loadObj("ff-profile", { name: "", area: "", sounds: [], level: "" }),
    notif: loadObj("ff-notif", { events: true, reminders: true, stories: false, digest: true }),
    listened: load("ff-listened"),   // [{ t: title, at: timestamp }]
    attended: load("ff-attended"),   // past event ids
    confirmClear: false,
    privacy: loadObj("ff-privacy", { history: true, share: true }),
    consent: loadObj("ff-consent", { decided: false, previews: false })
  };
  try { localStorage.removeItem("ff-itunes"); } catch (e) {}   // left over from the removed Apple previews page
  var SETTINGS_PAGES = ["profile", "past", "listened", "calendar", "notifications", "safety", "privacy", "faq", "terms", "insights"];
  var toastTimer = null;

  // Read initial screen from the URL hash so screens are linkable (#history, #story-hacienda, #event-piano-energy)
  function applyHash() {
    state.view = "home"; state.detail = null; state.settingsSub = null;
    var h = (location.hash || "").replace(/^#/, "");
    if (h === "settings") { state.view = "settings"; }
    else if (h.indexOf("settings-") === 0 && SETTINGS_PAGES.indexOf(h.slice(9)) > -1) { state.view = "settings"; state.settingsSub = h.slice(9); }
    else if (h.indexOf("story-") === 0) { state.view = "history"; state.detail = { type: "story", id: h.slice(6) }; }
    else if (h.indexOf("event-") === 0) { state.view = "events"; state.detail = { type: "event", id: h.slice(6) }; }
    else if (NAV.some(function (n) { return n.id === h; })) { state.view = h; }
  }
  applyHash();
  window.addEventListener("hashchange", function () { stopSound(true); applyHash(); state.goingId = null; render(true); });

  function syncHash() {
    var h = state.detail ? state.detail.type + "-" + state.detail.id
      : state.view === "settings" && state.settingsSub ? "settings-" + state.settingsSub : state.view;
    try { history.replaceState(null, "", "#" + h); } catch (e) { /* sandboxed */ }
  }

