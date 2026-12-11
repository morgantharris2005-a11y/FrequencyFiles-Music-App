  function eventsView() {
    var list = EVENTS.filter(function (e) {
      return (state.filter === "All sounds" || e.style.indexOf(state.filter) > -1) &&
        (state.dateFilter === "any" || e.date === state.dateFilter) &&
        (state.priceFilter === "any" || e.cost <= +state.priceFilter);
    });
    var mySounds = state.profile.sounds;
    // featured listing first, then nights that match the profile's sounds, then date order
    list = list.map(function (e, i) { return { e: e, i: i, m: mySounds.length ? matchOf(e).length : 0 }; })
      .sort(function (a, b) { return (b.e.featured ? 1 : 0) - (a.e.featured ? 1 : 0) || b.m - a.m || a.i - b.i; }).map(function (x) { return x.e; });
    var dateOpts = [["any", "Any date"]].concat(EVENTS.map(function (e) { return [e.date, (+e.date) + " " + e.month.charAt(0) + e.month.slice(1).toLowerCase()]; }));
    var priceOpts = [["any", "Any price"], ["8", "Up to £8"], ["10", "Up to £10"], ["12", "Up to £12"]];
    function select(name, label, val, opts) {
      return '<select class="' + (val !== "any" ? "active" : "") + '" data-filter="' + name + '" aria-label="' + label + '">' + opts.map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === val ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") + "</select>";
    }
    var sortLine = mySounds.length
      ? '<p class="sort-note content-wrap"><span>Your sounds first: <b>' + esc(mySounds.join(" · ")) + "</b></span><button class=\"text-link\" " + act("settings", "profile") + ">Edit</button></p>"
      : '<div class="sound-prompt content-wrap"><span>Tell us the sounds you like and we’ll put the nights that match first.</span><button class="text-link" ' + act("settings", "profile") + ">Set your sounds →</button></div>";
    var filtered = state.filter !== "All sounds" || state.dateFilter !== "any" || state.priceFilter !== "any";
    return '<div class="page events-page"><div class="events-head content-wrap"><span class="tape">MANCHESTER / DEMO DATA</span><h1>FIND YOUR<br><em>FREQUENCY.</em></h1>' +
      "<p>Not sure what a lineup means? We translate each night into the sound, atmosphere and confidence you need before you go.</p></div>" +
      '<div class="filters content-wrap" aria-label="Filter demo events by sound">' +
      ["All sounds", "Deep", "Classic", "Piano", "Soulful", "Tech", "Acid", "Disco"].map(function (f) {
        return '<button class="' + (state.filter === f ? "active" : "") + '" ' + act("filter", f) + ">" + f + "</button>";
      }).join("") +
      '<div class="filter-selects">' + select("date", "Filter by date", state.dateFilter, dateOpts) + select("price", "Filter by price", state.priceFilter, priceOpts) + "</div></div>" +
      '<div class="demo-banner content-wrap"><b>DEMO EVENT DATA</b><span>These listings are fictional and clearly labelled. For current listings, use the external Resident Advisor link.</span>' +
      '<a href="' + RA_URL + '" target="_blank" rel="noreferrer">Browse real listings ↗</a></div>' +
      sortLine +
      '<div class="events-list content-wrap">' + (list.length ? list.map(function (e) { return eventCard(e, true, true); }).join("")
        : '<div class="empty-state"><div class="empty-record">?</div><h2>No nights match.</h2><p>Try a different sound, date or price.</p>' +
          '<button class="button orange" ' + act("resetFilters") + ">Reset filters</button></div>") + "</div>" +
      (filtered && list.length ? '<p class="filter-count content-wrap">' + plural(list.length, "night", "nights") + ' shown · <button class="text-link" ' + act("resetFilters") + ">Reset filters</button></p>" : "") +
      "</div>";
  }

