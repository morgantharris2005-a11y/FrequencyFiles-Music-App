  // ---------- Settings ----------
  var PAST_EVENTS = [
    { id: "past-acid-revival", date: "26", month: "APR", title: "Warehouse Sunday: Acid Revival", venue: "Demo warehouse · Ancoats", style: "Acid house",
      recap: "Rubbery 303 lines and a crowd that stayed until the lights came up. A rawer, louder night than most." },
    { id: "past-soul-kitchen", date: "10", month: "MAY", title: "Soul Kitchen: Piano Classics", venue: "Demo venue · Northern Quarter", style: "Classic house",
      recap: "Big piano hooks and vocal anthems, with a long 1990s section in the last hour." },
    { id: "past-deep-zero", date: "31", month: "MAY", title: "Deep Foundations Vol. 0", venue: "Demo venue · Manchester city centre", style: "Deep house",
      recap: "The warm-up night for the Archive Sessions: unhurried, warm and mostly instrumental." }
  ];
  var AREAS = ["City centre", "Northern Quarter", "Ancoats", "Ardwick", "Hulme", "Salford", "Chorlton", "Fallowfield", "Further afield"];
  var SOUNDS = ["Deep", "Classic", "Acid", "Piano", "Tech", "Disco", "Soulful"];
  var LEVELS = ["Brand new", "Getting into it", "Long-time raver"];
  var NOTIFS = [
    ["events", "New nights that match your sound", "Based on the sounds in your profile"],
    ["reminders", "Reminders for your nights", "The day before any night you’re interested in"],
    ["stories", "New archive stories", "When a new chapter is added to History"],
    ["digest", "Weekly digest", "Thursdays: what’s on this weekend"]
  ];
  var FAQ = [
    ["How do I buy tickets?", "FrequencyFiles doesn’t sell tickets. Each event page links to the promoter or a ticket seller such as Resident Advisor, and you buy from them."],
    ["Are the events in the app real?", "Not yet. Anything marked DEMO is sample data showing how the app explains a night. Use “Browse real listings” on What’s On for current Manchester events."],
    ["Can I get a refund?", "Refunds are handled by whoever sold you the ticket, under their own policy. Your confirmation email will have their contact details."],
    ["I’ve lost my ticket. What now?", "Sign in to the account you bought from. Most sellers let you re-send or re-download an e-ticket."],
    ["Do I need ID?", "Most Manchester club nights are 18+ and ask for photo ID at the door, even if you have a ticket. Check the event listing before you go."],
    ["Can I sell or transfer my ticket?", "Only through the seller’s own transfer or resale option. Tickets bought second-hand elsewhere can be refused at the door."],
    ["What about accessibility?", "Contact the venue or promoter before the night about step-free access, quiet spaces and companion tickets. We’ll add venue access details as real listings arrive."]
  ];
  var ICONS = {
    profile: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
    past: "M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2",
    listened: "M3 18v-6a9 9 0 0118 0v6M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z",
    saved: BOOKMARK,
    calendar: "M5 4h14a2 2 0 012 2v14H3V6a2 2 0 012-2zm3-2v4m8-4v4M3 10h18",
    notifications: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
    faq: "M3 7a2 2 0 012-2h14a2 2 0 012 2v3a2 2 0 000 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 000-4zM14 5v2M14 11v2M14 17v2",
    safety: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
    privacy: "M5 11h14v11H5zM8 11V7a4 4 0 018 0v4M12 15v3",
    insights: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    terms: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h8"
  };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function ago(t) {
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return m + " min ago";
    var h = Math.round(m / 60);
    if (h < 24) return h + " h ago";
    var d = Math.round(h / 24);
    return d === 1 ? "yesterday" : d + " days ago";
  }
  function recordListen(title) {
    if (state.privacy && state.privacy.history === false) return;
    state.listened = [{ t: title, at: Date.now() }].concat(state.listened.filter(function (x) { return x.t !== title; })).slice(0, 20);
    store("ff-listened", state.listened);
  }
  function initials(name) {
    var p = name.trim().split(/\s+/).filter(Boolean);
    if (!p.length) return "+";
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
  }
  function myNights() {
    return EVENTS.filter(function (e) { return state.saved.indexOf(e.id) > -1 || state.interested.indexOf(e.id) > -1; });
  }

  function setRow(id, label, meta, target) {
    return '<button class="set-row" ' + (target ? act("nav", target) : act("settings", id)) + '><span class="set-ico">' + icon(ICONS[id], 18) + "</span>" +
      "<span><b>" + label + "</b><small>" + meta + "</small></span><i>→</i></button>";
  }

  function settingsHome() {
    var p = state.profile;
    var sub = [p.area, p.sounds.length ? p.sounds.join(" · ") : ""].filter(Boolean).join(" / ") || "Tell us what you like to hear";
    var notifOn = NOTIFS.filter(function (n) { return state.notif[n[0]]; }).length;
    var nights = myNights().length;
    return '<div class="page set-page"><div class="set-head"><div class="content-wrap"><p class="eyebrow">YOUR ACCOUNT / PROTOTYPE</p>' +
      "<h1>SETTINGS<br><em>&amp; MORE.</em></h1><p>Your profile, your plans and the small print. Everything here stays in this browser.</p></div></div>" +
      '<div class="content-wrap set-body">' +
      '<button class="set-profile" ' + act("settings", "profile") + '><b class="set-avatar">' + esc(initials(p.name)) + "</b>" +
      "<span><span>PROFILE</span><h2>" + (p.name ? esc(p.name) : "Add your name") + "</h2><small>" + esc(sub) + "</small></span><i>→</i></button>" +
      '<div class="set-group"><span>YOUR ACTIVITY</span>' +
      setRow("past", "Past events", plural(state.attended.length, "night", "nights") + " marked as attended") +
      setRow("listened", "Recently listened", state.listened.length ? plural(state.listened.length, "track", "tracks") + " · last " + ago(state.listened[0].at) : "Nothing yet") +
      setRow("saved", "Saved files", plural(state.saved.length, "file", "files") + " in your crate", "saved") + "</div>" +
      '<div class="set-group"><span>YOUR PLANS</span>' +
      setRow("calendar", "Calendar", nights ? plural(nights, "night", "nights") + " planned" : "No nights planned yet") +
      setRow("notifications", "Notifications", notifOn ? notifOn + " of " + NOTIFS.length + " on" : "All off") + "</div>" +
      '<div class="set-group"><span>SAFETY &amp; PRIVACY</span>' +
      setRow("safety", "Safety on a night out", "Getting home, spiking and who to call") +
      setRow("privacy", "Privacy &amp; your data", state.privacy.history ? "What’s stored and how to clear it" : "Listening history off · what’s stored") + "</div>" +
      (shared.owner ? '<div class="set-group"><span>FOR THE CREATOR</span>' + setRow("insights", "Insights", "Leading and lagging metrics") + "</div>" : "") +
      '<div class="set-group"><span>HELP &amp; LEGAL</span>' +
      setRow("faq", "Ticketing FAQ", "Buying, refunds, ID and entry") +
      setRow("terms", "Terms of Service", "Age limits, safety, featured listings, content") + "</div>" +
      '<p class="set-version">FREQUENCYFILES / PROTOTYPE V0.2<br>STUDENT PROJECT / MANCHESTER</p></div></div>';
  }

  function subPage(kicker, title, intro, body) {
    return '<div class="page set-page"><div class="set-sub-head"><div class="content-wrap"><button class="back-link" ' + act("settings") + ">← Back to settings</button>" +
      '<p class="eyebrow">' + kicker + "</p><h1>" + title + "</h1>" + (intro ? "<p>" + intro + "</p>" : "") + "</div></div>" +
      '<div class="content-wrap set-body">' + body + "</div></div>";
  }

  function profilePage() {
    var p = state.profile;
    var chips = SOUNDS.map(function (s) {
      return '<label class="chip"><input type="checkbox" name="sound" value="' + s + '"' + (p.sounds.indexOf(s) > -1 ? " checked" : "") + "><span>" + s + "</span></label>";
    }).join("");
    var levels = LEVELS.map(function (l) {
      return '<label class="chip"><input type="radio" name="level" value="' + l + '"' + (p.level === l ? " checked" : "") + "><span>" + l + "</span></label>";
    }).join("");
    var areas = '<option value="">Choose an area</option>' + AREAS.map(function (a) {
      return '<option' + (p.area === a ? " selected" : "") + ">" + a + "</option>";
    }).join("");
    return subPage("PROFILE", "About you", "Nights that match your sounds get a badge and go first on What’s On. There’s no account: your profile lives in this browser only.",
      '<form class="set-form" data-form="profile">' +
      '<label class="set-field"><span>Display name</span><input id="set-name" name="name" maxlength="40" autocomplete="nickname" placeholder="e.g. Sam" value="' + esc(p.name) + '"></label>' +
      '<label class="set-field"><span>Where in Manchester?</span><select id="set-area" name="area">' + areas + "</select></label>" +
      '<fieldset class="set-field"><legend>Sounds you like</legend><div class="set-chips">' + chips + "</div></fieldset>" +
      '<fieldset class="set-field"><legend>How new are you to house?</legend><div class="set-chips">' + levels + "</div></fieldset>" +
      '<button class="button orange full" type="submit">Save profile</button></form>');
  }

  function pastPage() {
    var cards = PAST_EVENTS.map(function (e) {
      var went = state.attended.indexOf(e.id) > -1;
      return '<article class="set-past"><div class="set-date"><b>' + e.date + "</b><span>" + e.month + "</span></div><div>" +
        '<p class="eyebrow">' + e.style + "</p><h3>" + e.title + "</h3><p>" + e.venue + "</p>" +
        '<div class="sound-preview"><b>WHAT IT SOUNDED LIKE</b><span>' + e.recap + "</span></div>" +
        '<div class="set-past-actions"><button class="set-pill ' + (went ? "active" : "") + '" ' + act("attended", e.id) + ' aria-pressed="' + went + '">' + (went ? "✓ I was there" : "I was there") + "</button>" +
        '<button class="text-link" ' + act("open-story", storyFor(e.id).id) + ">The history behind it →</button></div></div></article>";
    }).join("");
    return subPage("YOUR ACTIVITY", "Past events", "Nights that have already happened. Mark the ones you went to and build your own history.",
      '<div class="demo-notice"><strong>Sample history</strong><p>These past nights are fictional, like the rest of the demo listings.</p></div>' + cards);
  }

  function listenedPage() {
    var body = state.listened.length
      ? '<div class="set-tracks">' + state.listened.map(function (x, i) {
          return '<div class="set-track"><b>' + (i < 9 ? "0" : "") + (i + 1) + "</b><span><strong>" + esc(x.t) + "</strong><small>Opened " + ago(x.at) + "</small></span>" +
            '<a class="text-link" href="' + spotify(x.t) + '" target="_blank" rel="noreferrer" data-listen="' + esc(x.t) + '">Again ↗</a></div>';
        }).join("") + '</div><button class="remove-link set-clear" ' + act("clearListened") + ">Clear listening history</button>"
      : '<div class="empty-state"><div class="empty-record">♪</div><h2>Nothing played yet.</h2><p>Tracks you open on Spotify from Listen or an event page will show up here.</p>' +
        '<button class="button orange" ' + act("nav", "listen") + ">Train your ears →</button></div>";
    return subPage("YOUR ACTIVITY", "Recently listened", "The last 20 tracks you opened from FrequencyFiles, newest first.", body);
  }

  function calendarPage() {
    var mine = myNights();
    var eventDays = {}; EVENTS.forEach(function (e) { eventDays[+e.date] = e; });
    var cells = ["M", "T", "W", "T", "F", "S", "S"].map(function (d) { return "<b>" + d + "</b>"; }).join("");
    for (var i = 0; i < 6; i++) cells += "<span></span>";          // demo month starts on a Sunday
    for (var d = 1; d <= 30; d++) {
      var e = eventDays[d];
      var cls = e ? (mine.indexOf(e) > -1 ? "has-event mine" : "has-event") : "";
      cells += e ? '<button class="' + cls + '" ' + act("open-event", e.id) + ' aria-label="' + d + " June: " + e.title + '">' + d + "</button>" : "<span>" + d + "</span>";
    }
    var list = mine.length
      ? mine.map(function (e) {
          var tags = (state.interested.indexOf(e.id) > -1 ? '<span class="set-tag">Interested</span>' : "") +
            (state.saved.indexOf(e.id) > -1 ? '<span class="set-tag outline">Saved</span>' : "");
          return '<article class="set-past"><div class="set-date"><b>' + e.date + "</b><span>" + e.month + "</span></div><div>" + tags +
            "<h3>" + e.title + "</h3><p>" + e.venue + " · " + e.time + "</p>" +
            '<button class="text-link" ' + act("open-event", e.id) + ">Open →</button></div></article>";
        }).join("")
      : '<div class="empty-state"><div class="empty-record">+</div><h2>No nights planned.</h2><p>Tap “I’m interested” or Save on an event and it will appear here.</p>' +
        '<button class="button orange" ' + act("nav", "events") + ">Find your night →</button></div>";
    return subPage("YOUR PLANS", "Calendar", "Your nights at a glance. Orange days are ones you’ve saved or are interested in.",
      '<div class="set-cal"><header><h2>June</h2><span class="tape">DEMO MONTH</span></header><div class="set-cal-grid">' + cells + "</div>" +
      '<p class="set-cal-key"><i class="k-mine"></i> Your nights <i class="k-event"></i> Other demo events</p></div>' +
      '<div class="set-group"><span>YOUR NIGHTS</span></div>' + list +
      '<p class="set-note">Adding nights to your phone’s calendar will work with real listings. Demo events can’t be exported.</p>');
  }

  function notificationsPage() {
    var rows = NOTIFS.map(function (n) {
      var on = !!state.notif[n[0]];
      return '<div class="set-switch-row"><span><b id="n-' + n[0] + '">' + n[1] + "</b><small>" + n[2] + "</small></span>" +
        '<button class="switch" role="switch" aria-checked="' + on + '" aria-labelledby="n-' + n[0] + '" ' + act("toggleNotif", n[0]) + "></button></div>";
    }).join("");
    return subPage("YOUR PLANS", "Notifications", "Choose what we tell you about. You can change this any time.",
      rows + '<div class="demo-notice"><strong>Prototype</strong><p>Your choices are remembered, but no notifications are actually sent yet.</p></div>');
  }

  function faqPage() {
    return subPage("HELP", "Ticketing FAQ", "Quick answers about buying tickets and getting in.",
      '<div class="set-faq">' + FAQ.map(function (q, i) {
        return "<details" + (i === 0 ? " open" : "") + "><summary>" + q[0] + "</summary><p>" + q[1] + "</p></details>";
      }).join("") + '</div><p class="set-note">Still stuck? Contact details will go here when the app launches.</p>');
  }

  function termsPage() {
    var sections = [
      ["About FrequencyFiles", "FrequencyFiles helps you discover Manchester’s house music: nights, sounds and history. It’s currently a prototype. Listings marked DEMO are fictional examples."],
      ["Age limits", "Many events are 18+. Every listing shows its age limit, and venues check ID and can refuse entry. Always check the age limit and entry rules with the promoter or ticket seller before you buy."],
      ["Your attendance and safety", "You’re responsible for your own decisions, your attendance and your safety at events. Follow venue rules and staff instructions. Our <button class=\"text-link\" data-act=\"settings\" data-arg=\"safety\">Safety on a night out</button> guide has tips and who to call."],
      ["Events are run by promoters", "Events are organised and run by promoters and venues, not by FrequencyFiles. To the extent the law allows, we aren’t liable for cancellations, changes, refunds or incidents at events. Contact the promoter or ticket seller about these. Nothing in these terms affects your statutory rights."],
      ["Featured listings", "Promoters can pay to feature their nights. Featured listings are always clearly marked “Featured”. Students never pay to use FrequencyFiles."],
      ["Content, music and images", "FrequencyFiles owns its original content, including its writing, design and the documentary FrequencyFiles Session 1 by Morgan Harris. Third-party clips used in the film belong to their owners. Please don’t copy our content without permission. Music isn’t hosted by FrequencyFiles: tracks are linked and previewed through Apple Music under Apple’s terms. Photographs are credited to their photographers."],
      ["Other services", "Apple Music, Spotify, Resident Advisor and other sites we link to have their own terms and privacy policies, which apply when you use them."],
      ["Your data", "How we handle your data, including anonymous counts and cookies, is explained in <button class=\"text-link\" data-act=\"settings\" data-arg=\"privacy\">Privacy &amp; your data</button>."]
    ].map(function (x, i) { return "<h3>" + (i + 1) + ". " + x[0] + "</h3><p>" + x[1] + "</p>"; }).join("");
    return subPage("LEGAL", "Terms of Service", "The short version of how FrequencyFiles works and what you agree to by using it.",
      '<div class="demo-notice"><strong>Draft for the prototype</strong><p>Not legal advice. Have these terms reviewed before the app launches.</p></div>' +
      '<div class="set-terms">' + sections + "</div>" +
      '<p class="set-note">Last updated December 2026.</p>');
  }

