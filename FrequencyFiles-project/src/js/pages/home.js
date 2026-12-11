  function homeView() {
    var starts = [["01", "Find your night", "Decode a lineup and choose an event that fits your sound.", "events"],
      ["02", "Train your ears", "Meet key house artists and follow listening trails, from Chicago classics to modern club sounds.", "listen"],
      ["03", "Learn the roots", "Been to a night? Start in Chicago, then follow the records to Britain and Manchester.", "history"]].map(function (c) {
      return '<button class="start-card" ' + act("nav", c[3]) + "><span>" + c[0] + "</span><h3>" + c[1] + "</h3><p>" + c[2] + "</p><b>GO →</b></button>";
    }).join("");
    return '<section class="hero"><div class="hero-copy"><span class="hero-index">ARCHIVE / DANCE / MANCHESTER</span>' +
      Deck.html() +
      "<h1>KNOW THE BEAT.<br><em>KNOW THE STORY.</em></h1>" +
      "<p>Find a night, hear the sound, then discover the Manchester house story behind it.</p>" +
      '<div class="hero-actions"><button class="button orange" ' + act("nav", "events") + '>Discover events →</button><button class="button outline" ' + act("nav", "history") + ">Explore the history</button></div></div>" +
      '<div class="hero-art"><img src="' + IMG.crowd + '" alt="Crowd gathered at a night-time music event"><div class="record"><div><span>FF</span><small>33⅓</small></div></div>' +
      "<p>Photo: Sushil Nash / Unsplash<br>Atmospheric image, not the Haçienda</p></div></section>" +
      '<section class="marquee"><div>EXPERIENCE <span>●</span> LISTEN <span>●</span> LEARN <span>●</span> EXPERIENCE <span>●</span> LISTEN <span>●</span> LEARN</div></section>' +
      '<section class="start-section content-wrap">' + sectionTitle("NEW TO HOUSE?", "Start here.") + '<div class="start-grid">' + starts + "</div></section>" +
      '<section class="upcoming content-wrap">' + sectionTitle("DEMO LISTINGS", "Upcoming frequencies.") +
      '<p class="section-note">Sample events show how FrequencyFiles translates a lineup into a sound. They are not live ticket listings.</p>' +
      '<div class="event-strip">' + EVENTS.slice(0, 2).map(function (e) { return eventCard(e); }).join("") + "</div>" +
      '<button class="button dark" ' + act("nav", "events") + ">See all demo events →</button></section>" +
      '<section class="featured-story"><div class="content-wrap featured-grid"><div class="featured-image"><img src="' + IMG.doors + '" alt="People outside a brick venue at night"><span>ARCHIVE ENTRY 003</span></div>' +
      '<div><p class="eyebrow">FEATURED STORY / 8 MIN READ</p><h2>HOW MANCHESTER FOUND ITS FREQUENCY</h2><p>Imported records, post-industrial space and a generation ready to dance: the city’s house story is a network, not a myth.</p>' +
      '<button class="text-link" ' + act("open-story", "hacienda") + ">Read the full story →</button></div></div></section>";
  }

