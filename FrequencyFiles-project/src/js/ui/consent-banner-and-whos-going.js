  function setConsent(previews) {
    state.consent = { decided: true, previews: !!previews, at: Date.now() };
    store("ff-consent", state.consent);
    if (!previews) FFListen.listen.stop(false);
  }
  function previewsAllowed() { return !!(state.consent && state.consent.decided && state.consent.previews); }

  function consentBanner() {
    if (state.consent && state.consent.decided) return "";
    return '<section class="consent" role="dialog" aria-labelledby="consent-title" aria-describedby="consent-body">' +
      '<h2 id="consent-title">Cookies &amp; counts</h2><div id="consent-body">' +
      "<p><b>Anonymous usage counts.</b> FrequencyFiles counts saves, ticket-link taps and visits, for statistics only, to improve the app. No names are kept. You can opt out any time in Privacy.</p>" +
      "<p><b>Apple Music previews.</b> The Listen page plays 30-second previews from Apple, which may set third-party cookies. Can we load them?</p></div>" +
      '<div class="consent-actions"><button class="button orange" ' + act("consent", "accept") + ">Accept</button>" +
      '<button class="button outline" ' + act("consent", "reject") + ">Reject</button>" +
      '<button class="text-link" ' + act("settings", "privacy") + ">Privacy settings</button></div></section>";
  }

  function goingSheet() {
    if (!state.goingId) return "";
    var on = state.interested.indexOf(state.goingId) > -1;
    var n = interestedCount(state.goingId);
    var body = !shared.ready
      ? '<p>Interested counts appear when FrequencyFiles is opened from its shared link while signed in. Your interest is saved in this browser for now.</p>'
      : n === 0
        ? '<div class="going-count"><b>0</b><span>No one yet</span></div><p>Be the first. As more people mark nights they’re into, you’ll see how many are going, without anyone being named.</p>'
        : '<div class="going-count"><b>' + n + "</b><span>" + (n === 1 ? "person is" : "people are") + " interested</span></div>" +
          "<p>" + (n < 3 ? "It’s early days for this night. Add yours and help others decide." : "Counts are anonymous: you see how many, never who.") + "</p>";
    return '<div class="going-overlay" role="presentation" ' + act("closeGoing") + '><section class="going-panel" role="dialog" aria-modal="true" aria-labelledby="going-title" ' + act("noop") + ">" +
      '<button class="going-close" ' + act("closeGoing") + ' aria-label="Close">×</button><span>WHO’S GOING</span><h2 id="going-title">Who’s interested?</h2>' + body +
      '<button class="button orange full" ' + act("goingInterest") + ">" + (on ? "Remove my interest" : "I’m interested") + "</button></section></div>";
  }

