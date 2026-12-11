  // ---------- Templates ----------
  function icon(path, size) {
    size = size || 22;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  }
  function act(name, arg) { return 'data-act="' + name + '"' + (arg != null ? ' data-arg="' + arg + '"' : ""); }
  function spotify(q) { return "https://open.spotify.com/search/" + encodeURIComponent(q); }

  function saveButton(id, light) {
    var on = state.saved.indexOf(id) > -1;
    return '<button class="save-button ' + (on ? "active" : "") + " " + (light ? "light" : "") + '" ' + act("save", id) +
      ' aria-label="' + (on ? "Remove from saved" : "Save this discovery") + '">' + icon(BOOKMARK, 18) + "<span>" + (on ? "Saved" : "Save") + "</span></button>";
  }
  function sectionTitle(kicker, title, invert) {
    return '<div class="section-title ' + (invert ? "invert" : "") + '"><span>' + kicker + "</span><h2>" + title + "</h2></div>";
  }

  function matchOf(e) {
    return e.sounds.filter(function (s) { return state.profile.sounds.indexOf(s) > -1; });
  }
  function listWords(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  function matchBadge(e) {
    return matchOf(e).length ? '<span class="match-badge">✓ Matches your sound</span>' : "";
  }

  function eventCard(e, wide, social) {
    var interested = state.interested.indexOf(e.id) > -1;
    return '<article class="event-card ' + (wide ? "wide" : "") + (e.featured ? " is-featured" : "") + '" ' + act("open-event", e.id) + ">" +
      '<div class="event-image"><img src="' + e.image + '" alt=""><span>DEMO</span></div>' +
      '<div class="event-date"><b>' + e.date + "</b><span>" + e.month + "</span></div>" +
      '<div class="event-copy"><div class="badge-row">' + featuredBadge(e) + ageBadge(e) + matchBadge(e) + "</div>" +
      '<p class="eyebrow">' + e.style + " / " + e.time + "</p><h3>" + e.title + "</h3><p>" + e.venue + "</p>" +
      (e.featured ? '<p class="featured-note">' + FEATURED_NOTE + "</p>" : "") +
      (wide ? '<div class="sound-preview"><b>WHAT IT SOUNDS LIKE</b><span>' + e.sound + "</span></div>" : "") +
      '<div class="event-meta"><span>' + e.price + "</span><span>" + e.djs + "</span></div>" +
      (social ? '<div class="event-social-actions"><button class="' + (interested ? "active" : "") + '" ' + act("interest", e.id) + ">" +
        (interested ? "✓ Interested" : "I’m interested") + '</button><button ' + act("going", e.id) + ">See who’s going</button>" + countLine(e.id) + "</div>" : "") +
      "</div>" + saveButton(e.id) +
      '<button class="event-open" aria-label="Open ' + e.title + '">→</button></article>';
  }

