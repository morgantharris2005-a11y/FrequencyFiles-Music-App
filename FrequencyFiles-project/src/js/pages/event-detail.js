  function eventDetail(e) {
    var interested = state.interested.indexOf(e.id) > -1;
    var bars = ""; for (var i = 0; i < 24; i++) bars += "<i></i>";
    var tracks = ["Frankie Knuckles — Your Love", "Mr. Fingers — Can You Feel It", "808 State — Pacific State"].map(function (t, i) {
      return '<a href="' + spotify(t) + '" target="_blank" rel="noreferrer" data-listen="' + t + '"><b>0' + (i + 1) + "</b><span>" + t + "</span><small>Open Spotify search ↗</small></a>";
    }).join("");
    return '<article class="event-detail"><button class="back-link content-wrap" ' + act("back") + ">← Back to events</button>" +
      '<div class="event-detail-hero"><img src="' + e.image + '" alt="Crowd at a live music event"><div class="event-poster-type"><span>' + (e.featured ? "FEATURED · " : "") + "DEMO LISTING / " + e.style + " / " + e.age + "</span><h1>" + e.title + "</h1></div></div>" +
      '<div class="content-wrap detail-layout"><div>' +
      (matchOf(e).length ? '<div class="match-note"><b>✓ Matches your sound</b><span>You told us you like ' + listWords(matchOf(e)) + ". This night is built around that.</span></div>" : "") +
      '<div class="demo-notice"><strong>Prototype event</strong><p>This listing is fictional and demonstrates the editorial experience. Price, lineup and availability are sample data.</p></div>' +
      sectionTitle("LISTEN BEFORE YOU GO", "What will I hear?") + '<p class="standfirst">' + e.sound + "</p>" +
      clipButton(e.clip, "Hear what " + CLIPS[e.clip].label.toLowerCase() + " house sounds like", "on-light") +
      '<div class="sound-wave' + (audio.playing === e.clip ? " playing" : "") + '" aria-hidden="true">' + bars + "</div>" +
      sectionTitle("BEGINNER'S NOTE", "Why this might suit you") + "<p>" + e.beginner + "</p>" +
      sectionTitle("WARM UP YOUR EARS", "Three tracks to try first") + '<div class="track-list">' + tracks + "</div></div>" +
      '<aside class="ticket-panel"><span class="tape">DEMO EVENT</span><div class="big-date"><b>' + e.date + "</b><span>" + e.month + "</span></div>" +
      '<div class="badge-row">' + featuredBadge(e) + ageBadge(e) + "</div>" +
      (e.featured ? '<p class="featured-note">' + FEATURED_NOTE + "</p>" : "") +
      "<dl><div><dt>Age</dt><dd>" + e.age + " · " + e.ageNote + " (demo)</dd></div><div><dt>Venue</dt><dd>" + e.venue + "</dd></div><div><dt>Time</dt><dd>" + e.time + "</dd></div><div><dt>Price</dt><dd>" + e.price + "</dd></div><div><dt>Lineup</dt><dd>" + e.djs + "</dd></div></dl>" +
      '<a class="button orange full" href="' + RA_URL + '" target="_blank" rel="noreferrer">Browse real Manchester tickets ↗</a>' +
      saveButton(e.id, true) +
      '<button class="interest-button ' + (interested ? "active" : "") + '" ' + act("interest", e.id) + ">" + (interested ? "✓ Interested" : "I’m interested") + "</button>" +
      countLine(e.id) +
      "<small>" + (shared.ready && sharingOn() ? "Your interest adds to this total anonymously. Nobody sees who." : "Saved in this browser only. Other users can’t see this.") + "</small></aside></div>" +
      '<div class="continue-panel"><span>AFTER THE NIGHT</span><h2>The story behind the sound.</h2><p>' + storyFor(e.id).year + ": " + storyFor(e.id).title + "</p>" +
      '<button class="button orange" ' + act("open-story", storyFor(e.id).id) + ">Read the history →</button></div></article>";
  }

