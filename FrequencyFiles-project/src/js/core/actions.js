  // ---------- Actions ----------
  function showToast(msg) {
    state.toast = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { state.toast = ""; renderLayers(); }, 2400);   // only the overlay: never wipe a form being typed in
  }
  var actions = {
    nav: function (id) { stopSound(true); state.view = id; state.detail = null; state.settingsSub = null; state.confirmClear = false; render(true); },
    settings: function (sub) {
      stopSound(true);
      state.view = "settings"; state.detail = null; state.confirmClear = false;
      state.settingsSub = SETTINGS_PAGES.indexOf(sub) > -1 ? sub : null;
      render(true);
    },
    toggleNotif: function (key) {
      state.notif[key] = !state.notif[key];
      store("ff-notif", state.notif);
      render();
    },
    attended: function (id) {
      var had = state.attended.indexOf(id) > -1;
      state.attended = had ? state.attended.filter(function (x) { return x !== id; }) : state.attended.concat(id);
      store("ff-attended", state.attended);
      showToast(had ? "Removed from your history" : "Added to nights you went to");
      render();
    },
    consent: function (choice) {
      setConsent(choice === "accept");
      showToast(choice === "accept" ? "Apple Music previews on" : "Previews off. You can change this in Privacy.");
      render();
    },
    togglePreviews: function () {
      setConsent(!state.consent.previews);
      showToast(state.consent.previews ? "Apple Music previews on" : "Apple Music previews off");
      render();
    },
    showConsent: function () { state.consent.decided = false; store("ff-consent", state.consent); render(); },
    togglePrivacyShare: function () {
      var on = !sharingOn();
      setSharing(on);
      showToast(on ? "Sharing anonymous counts" : "Sharing off: your counts have been removed");
      render();
    },
    togglePrivacyHistory: function () {
      state.privacy.history = !state.privacy.history;
      store("ff-privacy", state.privacy);
      showToast(state.privacy.history ? "Listening history on" : "Listening history off: nothing new will be kept");
      render();
    },
    clearListened: function () { state.listened = []; store("ff-listened", []); showToast("Listening history cleared"); render(); },
    askClear: function () { state.confirmClear = true; render(); },
    cancelClear: function () { state.confirmClear = false; render(); },
    clearAll: function () {
      ["ff-saved", "ff-profile", "ff-notif", "ff-listened", "ff-attended", "ff-interested", "ff-privacy"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      state.saved = []; state.interested = []; state.listened = []; state.attended = [];
      state.profile = { name: "", area: "", sounds: [], level: "" };
      state.notif = { events: true, reminders: true, stories: false, digest: true };
      if (shared.ready) { deleteDoc("interest/" + shared.uid); deleteDoc("metrics/" + shared.uid); }
      shared.mine = { saves: 0, ticketClicks: 0, tickets: {}, visits: 0, firstVisit: 0, lastVisit: 0 };
      state.privacy = { history: true, share: true };
      try { localStorage.removeItem("ff-consent"); } catch (e) {}
      state.consent = { decided: false, previews: false };
      FFListen.listen.stop(false);
      state.confirmClear = false;
      showToast("All your data has been cleared");
      render();
    },
    open: function (type, id) { stopSound(true); state.detail = { type: type, id: id }; render(true); },
    back: function () { stopSound(true); state.detail = null; render(true); },
    save: function (id) {
      var had = state.saved.indexOf(id) > -1;
      state.saved = had ? state.saved.filter(function (x) { return x !== id; }) : state.saved.concat(id);
      store("ff-saved", state.saved);
      if (!had) bumpMetric("save");
      showToast(had ? "Removed from your files" : "Saved to your files");
      render();
    },
    interest: function (id) {
      var had = state.interested.indexOf(id) > -1;
      state.interested = had ? state.interested.filter(function (x) { return x !== id; }) : state.interested.concat(id);
      store("ff-interested", state.interested);
      syncInterest();
      showToast(had ? "Interest removed" : "Added to your interests");
      render();
    },
    filter: function (f) { state.filter = f; render(); },
    resetFilters: function () { state.filter = "All sounds"; state.dateFilter = "any"; state.priceFilter = "any"; render(); },
    playSound: function (id) { playSound(id); },
    going: function (id) { state.goingId = id; render(); },
    closeGoing: function () { state.goingId = null; render(); },
    goingInterest: function () { var id = state.goingId; state.goingId = null; actions.interest(id); },
    noop: function () {}
  };

