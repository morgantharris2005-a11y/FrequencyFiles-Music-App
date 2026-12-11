  function savedView() {
    var items = [].concat(
      STORIES.filter(function (s) { return state.saved.indexOf(s.id) > -1; }).map(function (s) { return { id: s.id, type: "story", title: s.title, meta: s.year }; }),
      ARTISTS.filter(function (a) { return state.saved.indexOf(a.id) > -1; }).map(function (a) { return { id: a.id, type: "artist", title: a.name, meta: a.role }; }),
      EVENTS.filter(function (e) { return state.saved.indexOf(e.id) > -1; }).map(function (e) { return { id: e.id, type: "event", title: e.title, meta: e.date + " " + e.month + " · " + e.venue }; })
    );
    var body = items.length === 0
      ? '<div class="empty-state"><div class="empty-record">+</div><h2>Your crate is empty.</h2><p>Save a story, artist or demo event and it will appear here. Nothing syncs between devices.</p>' +
        '<button class="button orange" ' + act("nav", "history") + ">Start digging →</button></div>"
      : '<div class="saved-grid">' + items.map(function (it) {
          var open = it.type === "story" ? act("open-story", it.id) : it.type === "event" ? act("open-event", it.id) : act("nav", "listen");
          return '<article class="saved-item"><span>' + it.type.toUpperCase() + "</span><h2>" + it.title + "</h2><p>" + it.meta + "</p>" +
            '<div><button class="text-link" ' + open + '>Open →</button><button class="remove-link" ' + act("save", it.id) + ">Remove</button></div></article>";
        }).join("") + "</div>";
    return '<div class="page saved-page"><div class="saved-head content-wrap"><p class="eyebrow">YOUR PERSONAL ARCHIVE</p><h1>SAVED<br><em>FILES.</em></h1>' +
      "<p>Stories, sounds and nights you want to return to. Saved only in this browser.</p></div>" +
      '<div class="content-wrap saved-content">' + body + "</div></div>";
  }

