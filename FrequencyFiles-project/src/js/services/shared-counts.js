  // ---------- Shared counts & metrics (artifact shared storage) ----------
  // interest/<anon id>  : { events: [...], updatedAt }  everyone reads, each writes only their own -> anonymous counts
  // metrics/<anon id>   : { saves, ticketClicks, tickets:{eventId:n}, visits, firstVisit, lastVisit }
  //                       each writes only their own; only the creator (owner/editors) can read them all -> Insights
  // When shared storage isn't available (self-hosted copy, signed out), everything still works locally and counts are hidden.
  var shared = { ready: false, db: null, uid: null, owner: false, counts: {}, people: 0, mine: null,
    writes: {}, metricsAll: null, metricsUnsub: null, metricsStale: false };

  function sharingOn() { return !(state.privacy && state.privacy.share === false); }
  function knownEvent(id) { return EVENTS.some(function (e) { return e.id === id; }); }

  // one write at a time per document
  function writeDoc(path, body) {
    if (!shared.ready || !shared.uid) return Promise.resolve();
    var prev = shared.writes[path] || Promise.resolve();
    var next = prev.then(function () { return shared.db.doc(path).set(body); }).catch(function () {});
    shared.writes[path] = next;
    return next;
  }
  function deleteDoc(path) {
    if (!shared.ready || !shared.uid) return Promise.resolve();
    var prev = shared.writes[path] || Promise.resolve();
    var next = prev.then(function () { return shared.db.doc(path).delete(); }).catch(function () {});
    shared.writes[path] = next;
    return next;
  }

  function syncInterest() {
    if (!shared.ready || !sharingOn()) return;
    writeDoc("interest/" + shared.uid, { events: state.interested.filter(knownEvent).slice(0, 50), updatedAt: Date.now() });
  }

  function bumpMetric(kind, eventId) {
    if (!shared.ready || !sharingOn() || !shared.mine) return;
    var m = shared.mine;
    if (kind === "save") m.saves = (m.saves || 0) + 1;
    if (kind === "ticket") {
      m.ticketClicks = (m.ticketClicks || 0) + 1;
      m.tickets = m.tickets || {};
      if (eventId && knownEvent(eventId)) m.tickets[eventId] = (m.tickets[eventId] || 0) + 1;
    }
    if (kind === "visit") {
      m.visits = (m.visits || 0) + 1;
      m.firstVisit = m.firstVisit || Date.now();
      m.lastVisit = Date.now();
    }
    writeDoc("metrics/" + shared.uid, JSON.parse(JSON.stringify(m)));
  }

  function interestedCount(id) { return shared.counts[id] || 0; }

  function countLine(id) {
    if (!shared.ready) return "";
    var n = interestedCount(id);
    return '<span class="int-count" aria-live="polite">' + (n ? plural(n, "person", "people") + " interested" : "Be the first to show interest") + "</span>";
  }

  // counts changed: redraw only screens that show them (never a form someone is typing in)
  function refreshShared() {
    if (state.detail && state.detail.type === "event") return render();
    if (state.view === "events" || state.view === "home") return render();
    if (state.view === "settings" && state.settingsSub === "insights") return render();
    if (state.goingId) return render();
  }

  function initShared() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) return null;
      return Promise.all([user.id(), user.isOwner(), user.canEdit ? user.canEdit() : false]).then(function (u) {
        if (!u[0]) return null;
        shared.db = db; shared.uid = String(u[0]); shared.owner = !!(u[1] || u[2]);
        return true;
      });
    }).then(function (ok) {
      if (!ok) return;
      shared.ready = true;
      // live anonymous counts: one subscription for the whole visit
      shared.db.collection("interest").onSnapshot(function (snap) {
        var counts = {};
        snap.docs.forEach(function (d) {
          var body = d.data() || {}, seen = {};
          (Array.isArray(body.events) ? body.events : []).forEach(function (id) {
            if (typeof id === "string" && knownEvent(id) && !seen[id]) { seen[id] = true; counts[id] = (counts[id] || 0) + 1; }
          });
        });
        shared.counts = counts; shared.people = snap.size;
        refreshShared();
      }, function () { shared.counts = {}; });
      if (!sharingOn()) { render(); return; }
      // merge this browser's interests with this person's saved ones, then count the visit
      return Promise.all([shared.db.doc("interest/" + shared.uid).get(), shared.db.doc("metrics/" + shared.uid).get()]).then(function (docs) {
        var remote = docs[0].exists && Array.isArray((docs[0].data() || {}).events) ? docs[0].data().events.filter(knownEvent) : [];
        var merged = state.interested.slice();
        remote.forEach(function (id) { if (merged.indexOf(id) === -1) merged.push(id); });
        if (merged.length !== state.interested.length) { state.interested = merged; store("ff-interested", merged); }
        if (merged.length !== remote.length || docs[0].exists === false && merged.length) syncInterest();
        var m = docs[1].exists ? JSON.parse(JSON.stringify(docs[1].data() || {})) : {};
        shared.mine = { saves: +m.saves || 0, ticketClicks: +m.ticketClicks || 0, tickets: m.tickets && typeof m.tickets === "object" ? m.tickets : {},
          visits: +m.visits || 0, firstVisit: +m.firstVisit || 0, lastVisit: +m.lastVisit || 0 };
        var counted = false;
        try { counted = sessionStorage.getItem("ff-visit") === "1"; sessionStorage.setItem("ff-visit", "1"); } catch (e) {}
        if (!counted) bumpMetric("visit");
        render();
      });
    }).catch(function () {});
  }

  // privacy switch: stop sharing and remove this person's shared entries
  function setSharing(on) {
    state.privacy.share = on;
    store("ff-privacy", state.privacy);
    if (!shared.ready) return;
    if (on) {
      if (!shared.mine) shared.mine = { saves: 0, ticketClicks: 0, tickets: {}, visits: 0, firstVisit: 0, lastVisit: 0 };
      syncInterest();
      bumpMetric("visit");
    } else {
      deleteDoc("interest/" + shared.uid);
      deleteDoc("metrics/" + shared.uid);
      shared.mine = { saves: 0, ticketClicks: 0, tickets: {}, visits: 0, firstVisit: 0, lastVisit: 0 };
    }
  }

