  // ---------- Safety & privacy (Settings) ----------
  // Facts checked December 2026 against official sources: GOV.UK spiking guidance, Manchester City Council taxi
  // safety advice, Transport for Greater Manchester tram times, and FRANK (talktofrank.com).
  function clearDataBlock() {
    return state.confirmClear
      ? '<div class="set-danger" role="alert"><b>Clear everything?</b><p>This removes your profile, saved files, history and settings from this browser. It can’t be undone.</p>' +
        '<div class="set-actions"><button class="button orange" ' + act("clearAll") + ">Yes, clear everything</button>" +
        '<button class="button outline" ' + act("cancelClear") + ">Cancel</button></div></div>"
      : '<div class="set-danger"><b>Your data, your call</b><p>Remove everything FrequencyFiles has stored in this browser.</p>' +
        '<button class="button outline" ' + act("askClear") + ">Clear all my data</button></div>";
  }

  function extLink(href, label) { return '<a class="text-link" href="' + href + '" target="_blank" rel="noreferrer">' + label + " ↗</a>"; }

  function safetyPage() {
    var call = [["999", "Emergency", "Police or ambulance, when someone is in danger or seriously unwell"],
      ["101", "Police, non-emergency", "To report something that has already happened, like spiking"],
      ["111", "NHS, non-emergency", "Medical advice when you’re worried but it isn’t an emergency"]].map(function (c) {
      return '<a class="sf-call" href="tel:' + c[0] + '"><b>' + c[0] + "</b><span><strong>" + c[1] + "</strong><small>" + c[2] + "</small></span></a>";
    }).join("");
    var blocks = [
      ["Plan your way home", [
        "Check your last tram before you go out: Metrolink generally runs until around midnight. Some nights and events run later, so use the tram times tool.",
        "Black cabs (white licence plates) can be flagged down or taken from a rank. Choose ranks with taxi marshals where you can.",
        "Private hire cars (yellow plates) must be booked first. Never get into one you didn’t book: it won’t be insured to carry you.",
        "Check the driver’s badge and the car’s licence number, sit in the back, and tell a friend you’re on your way."],
        extLink("https://tfgm.com/public-transport/tram/tram-times", "Tram times") + extLink("https://www.manchester.gov.uk/taxis-and-private-hire/taxi-and-private-hire-passenger-information/safer-travel-in-our-taxis-and-private-hire-vehicles", "Safer taxi travel")],
      ["Feeling unsafe? Ask for Angela", [
        "In venues that take part, go to the bar and ask for “Angela”. Staff will discreetly help: reuniting you with friends, calling you a taxi, or getting security.",
        "Not every venue is signed up, so look for the posters. Door staff and welfare teams can help anywhere."], ""],
      ["Spiking", [
        "Any drink can be spiked, and you usually can’t see, smell or taste it.",
        "If you or a friend suddenly feel far drunker than you should, or unwell: tell your friends and venue staff and get somewhere safe. Call 999 if you’re in danger or very unwell.",
        "Report it to the police on 999 or 101 as soon as you can, because some drugs leave the body in less than 12 hours. Many police forces also take reports online.",
        "If you were spiked, it’s never your fault."],
        extLink("https://www.gov.uk/guidance/spiking-advice-and-support", "Spiking advice (GOV.UK)")],
      ["Look after each other", [
        "Go with friends, agree a meeting point if you get split up, and charge your phone before you leave.",
        "Take breaks from the dancefloor, drink water, and use earplugs: long nights by the speakers can damage hearing.",
        "If a friend is unwell, don’t leave them alone. Find staff, security or the welfare team."], ""],
      ["Honest information about drugs", [
        "FRANK gives free, confidential advice 24/7: call 0300 123 6600 or text 82111.",
        "If someone collapses or is very unwell, call 999 straight away, stay with them, and tell the paramedics anything they’ve taken. It helps them treat the person."],
        extLink("https://www.talktofrank.com", "Talk to FRANK")]
    ].map(function (b) {
      return '<section class="sf-block"><h3>' + b[0] + "</h3><ul>" + b[1].map(function (li) { return "<li>" + li + "</li>"; }).join("") + "</ul>" +
        (b[2] ? '<p class="sf-links">' + b[2] + "</p>" : "") + "</section>";
    }).join("");
    return subPage("SAFETY &amp; PRIVACY", "Safety on a night out", "Plan ahead, look out for each other, and know who to call. Help is always there if you need it.",
      '<div class="sf-calls" aria-label="Who to call">' + call + "</div>" + blocks +
      '<p class="set-note">Checked December 2026 against GOV.UK, Manchester City Council, Transport for Greater Manchester and FRANK. Always follow venue staff and the emergency services on the night.</p>');
  }

  function privacyPage() {
    var p = state.profile;
    var rows = [
      ["Saved files", plural(state.saved.length, "item", "items")],
      ["Nights you’re interested in", plural(state.interested.length, "night", "nights")],
      ["Profile", p.name || p.area || p.sounds.length ? [p.name, p.area, p.sounds.join(", ")].filter(Boolean).join(" · ") : "Not set"],
      ["Notification choices", NOTIFS.filter(function (n) { return state.notif[n[0]]; }).length + " of " + NOTIFS.length + " on"],
      ["Listening history", state.privacy.history ? plural(state.listened.length, "track", "tracks") : "Off"],
      ["Nights you went to", plural(state.attended.length, "night", "nights")]
    ].map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
    var stored = {};
    ["ff-saved", "ff-interested", "ff-profile", "ff-notif", "ff-listened", "ff-attended", "ff-privacy"].forEach(function (k) {
      try { var v = localStorage.getItem(k); if (v != null) stored[k] = JSON.parse(v); } catch (e) {}
    });
    var raw = Object.keys(stored).length ? JSON.stringify(stored, null, 2) : "Nothing is stored yet.";
    return subPage("SAFETY &amp; PRIVACY", "Privacy &amp; your data", "No accounts, no ads, no names. Here’s exactly what FrequencyFiles keeps, what it counts anonymously, and how to switch it off.",
      '<section class="sf-block"><h3>What’s stored</h3><p>Your saves, profile and settings stay in this browser, on this device.</p>' +
      '<dl class="pv-stored">' + rows + "</dl>" +
      '<details class="pv-raw"><summary>See exactly what’s stored</summary><pre>' + esc(raw) + "</pre></details></section>" +
      '<section class="sf-block"><h3>What’s counted anonymously</h3><ul>' +
      "<li><b>Interested counts.</b> The nights you mark “I’m interested” add to a public total, such as “12 people interested”. Nobody is shown who.</li>" +
      "<li><b>Usage counts.</b> How many times you save something, tap a ticket link and come back to the app. These help the creator see whether FrequencyFiles is useful. Only the creator sees the totals, and no names are stored.</li>" +
      "<li>This happens only when you open the app from its shared link while signed in. Turn it off below at any time, and your counts are removed.</li></ul>" +
      '<div class="set-switch-row"><span><b id="pv-share">Share anonymous counts</b><small>' + (shared.ready ? "Interested totals and usage counts" : "Not active in this version of the app") + "</small></span>" +
      '<button class="switch" role="switch" aria-checked="' + sharingOn() + '" aria-labelledby="pv-share" ' + act("togglePrivacyShare") + "></button></div></section>" +
      '<section class="sf-block"><h3>Cookies &amp; consent</h3>' +
      "<p>The app’s own usage counts are statistics only and are covered by the switch above. Apple Music previews come from Apple and may set third-party cookies, so they only load if you allow them.</p>" +
      '<div class="set-switch-row"><span><b id="pv-previews">Allow Apple Music previews</b><small>' + (state.consent.decided ? (state.consent.previews ? "Allowed" : "Not allowed: previews are off") : "Not chosen yet: previews stay off until you allow them") + "</small></span>" +
      '<button class="switch" role="switch" aria-checked="' + previewsAllowed() + '" aria-labelledby="pv-previews" ' + act("togglePreviews") + "></button></div>" +
      '<p class="pv-actions"><button class="text-link" ' + act("showConsent") + ">Show the cookie banner again</button></p></section>" +
      '<section class="sf-block"><h3>Your controls</h3>' +
      '<div class="set-switch-row"><span><b id="pv-history">Keep a listening history</b><small>Remembers the previews you play for Recently listened</small></span>' +
      '<button class="switch" role="switch" aria-checked="' + !!state.privacy.history + '" aria-labelledby="pv-history" ' + act("togglePrivacyHistory") + "></button></div>" +
      '<div class="pv-actions"><button class="button outline" ' + act("clearListened") + (state.listened.length ? "" : " disabled") + ">Clear listening history</button></div>" +
      clearDataBlock() + "</section>" +
      '<section class="sf-block"><h3>Other services</h3><ul>' +
      "<li><b>Apple Music previews.</b> Only if you allow them: when you open an artist or a listening trail, the app searches Apple’s iTunes catalogue and plays 30-second previews from Apple. Apple receives those searches and may set cookies, under Apple’s privacy policy.</li>" +
      "<li><b>Links out.</b> Apple Music, Spotify and Resident Advisor links open those sites, and their own privacy policies apply there.</li>" +
      "<li><b>Everything else</b>, including fonts, sound clips and the documentary, comes with the app itself.</li>" +
      "<li><b>On small numbers.</b> When only a few people use the app, a count can hint at who someone is. Switch sharing off if that matters to you.</li></ul></section>" +
      '<p class="set-note">See also the <button class="text-link" ' + act("settings", "terms") + ">Terms of Service</button>.</p>");
  }

  function settingsView() {
    return ({ profile: profilePage, past: pastPage, listened: listenedPage, calendar: calendarPage,
      notifications: notificationsPage, safety: safetyPage, privacy: privacyPage, faq: faqPage, terms: termsPage, insights: insightsPage }[state.settingsSub] || settingsHome)();
  }

