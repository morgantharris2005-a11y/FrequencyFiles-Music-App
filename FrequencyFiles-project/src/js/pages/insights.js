  // ---------- Insights (creator only) ----------
  function startInsights() {
    if (!shared.ready || !shared.owner || shared.metricsUnsub) return;
    var timer = setTimeout(function () { shared.metricsStale = true; refreshShared(); }, 10000);
    shared.metricsUnsub = shared.db.collection("metrics").onSnapshot(function (snap) {
      clearTimeout(timer); shared.metricsStale = false;
      shared.metricsAll = snap.docs.map(function (d) { return d.data() || {}; });
      refreshShared();
    }, function () { clearTimeout(timer); shared.metricsStale = true; refreshShared(); });
  }

  function insightsPage() {
    if (!shared.ready) {
      return subPage("FOR THE CREATOR", "Insights", "",
        '<div class="demo-notice"><strong>Not available here</strong><p>Insights need the app’s shared storage, which works when FrequencyFiles is opened from its Claude link while signed in.</p></div>');
    }
    if (!shared.owner) {
      return subPage("FOR THE CREATOR", "Insights", "", '<p class="set-note">Only the creator of FrequencyFiles can see insights.</p>');
    }
    startInsights();
    var all = shared.metricsAll;
    if (!all) return subPage("FOR THE CREATOR", "Insights", "", '<p class="pv-note">' + (shared.metricsStale ? "Insights can’t be reached right now." : "Loading insights…") + "</p>");
    var sum = function (k) { return all.reduce(function (a, m) { return a + (+m[k] || 0); }, 0); };
    var people = all.filter(function (m) { return (+m.visits || 0) > 0; }).length;
    var returning = all.filter(function (m) { return (+m.visits || 0) >= 2; }).length;
    var visits = sum("visits"), saves = sum("saves"), tickets = sum("ticketClicks");
    var interestMarks = Object.keys(shared.counts).reduce(function (a, k) { return a + shared.counts[k]; }, 0);
    var perEventTickets = {};
    all.forEach(function (m) { var t = m.tickets && typeof m.tickets === "object" ? m.tickets : {}; Object.keys(t).forEach(function (k) { if (knownEvent(k)) perEventTickets[k] = (perEventTickets[k] || 0) + (+t[k] || 0); }); });
    function tile(n, label, note) {
      return '<div class="in-tile"><b>' + esc(String(n)) + "</b><span>" + label + "</span>" + (note ? "<small>" + note + "</small>" : "") + "</div>";
    }
    var rows = EVENTS.map(function (e) {
      return "<tr><td>" + e.title + '</td><td class="num">' + interestedCount(e.id) + '</td><td class="num">' + (perEventTickets[e.id] || 0) + "</td></tr>";
    }).join("");
    return subPage("FOR THE CREATOR", "Insights", "How FrequencyFiles is being used. Counts are anonymous: no names are stored, and only you can see this page.",
      (shared.metricsStale ? '<p class="set-note">May be out of date: the latest figures can’t be reached right now.</p>' : "") +
      '<section class="sf-block"><h3>Leading metrics</h3><p>Early signals that people find the app useful.</p><div class="in-grid">' +
      tile(saves, "Saves", "Stories, artists and nights saved") +
      tile(tickets, "Ticket-link clicks", "Taps on “Browse real tickets”") +
      tile(returning + " of " + people, "Came back", plural(visits, "visit", "visits") + " in total") +
      tile(interestMarks, "Interested", "“I’m interested” marks right now") + "</div></section>" +
      '<section class="sf-block"><h3>By night</h3><table class="in-table"><thead><tr><th>Night</th><th class="num">Interested</th><th class="num">Ticket clicks</th></tr></thead><tbody>' + rows + "</tbody></table></section>" +
      '<section class="sf-block"><h3>Lagging metrics</h3><p>Results that follow once promoters can pay to list nights.</p><div class="in-grid">' +
      tile(0, "Paid listings", "Not live yet · 1 demo featured night (unpaid)") + tile("£0", "Revenue", "Not live yet") + "</div></section>" +
      '<p class="set-note">Counts come from people who open the app from its shared link while signed in and haven’t switched sharing off in Privacy. A visit counts once per browser session.</p>');
  }

