  function historyView() {
    return '<div class="page history-page"><div class="page-head content-wrap"><p class="eyebrow">FROM CHICAGO TO MANCHESTER</p><h1>A HISTORY<br>YOU CAN <em>HEAR.</em></h1>' +
      "<p>Four chapters. One continuous pulse. Follow house from its Black, Latino and queer roots to Manchester’s transformative dancefloors.</p></div>" +
      '<div class="timeline content-wrap">' + timelineRail() + STORIES.map(function (s, i) {
        return '<article class="timeline-entry"><div class="timeline-date"><span>0' + (i + 1) + "</span><b>" + s.year + "</b></div>" +
          '<button class="timeline-image" ' + act("open-story", s.id) + '><img src="' + s.image + '" alt=""><span>OPEN STORY ↗</span></button>' +
          '<div class="timeline-copy"><p class="eyebrow">' + s.eyebrow + "</p><h2>" + s.title + "</h2><p>" + s.intro + "</p>" +
          '<div class="mini-fact"><b>FACT CHECK</b><span>' + s.fact + "</span></div>" +
          '<button class="text-link" ' + act("open-story", s.id) + ">Continue exploring →</button>" + saveButton(s.id) + "</div></article>";
      }).join("") + "</div>" +
      '<section class="oral-history doc"><div class="content-wrap"><span>ORAL HISTORY / DOCUMENTARY</span>' +
      "<h2>FrequencyFiles<br>Session 1</h2>" +
      '<p class="doc-sub">Uncovers the untold stories of the 1990s rave scene.</p>' +
      '<div class="doc-player"><video class="doc-video" preload="none" playsinline poster="media/session1-cover.jpg" src="media/session1.mp4"></video>' +
      '<button class="doc-play" type="button" tabindex="-1" aria-hidden="true"></button></div>' +
      '<button class="doc-watch" type="button" aria-label="Play FrequencyFiles Session 1, 3 minutes 54 seconds"><i aria-hidden="true">▶</i>Watch · 3:54</button>' +
      '<p class="doc-meta">Made by <b>Morgan Harris</b>, creator of FrequencyFiles · Session 2 coming soon</p>' +
      '<p class="doc-story">Real stories from the people who lived it: from hunting down the flyers to hearing your favourite MCs.<br>Session 1 takes you back inside the 1990s rave scene.</p></div></section></div>';
  }

