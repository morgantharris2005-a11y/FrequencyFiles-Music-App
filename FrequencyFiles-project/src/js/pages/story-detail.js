  function storyDetail(s) {
    return '<article class="story-detail"><button class="back-link" ' + act("back") + ">← Back to timeline</button>" +
      '<div class="story-hero"><img src="' + s.image + '" alt="Club crowd used as an atmospheric editorial image">' +
      '<div class="story-hero-copy"><span class="tape">' + s.year + ' / VERIFIED HISTORY</span><p class="eyebrow">' + s.eyebrow + "</p><h1>" + s.title + "</h1></div></div>" +
      '<div class="article-grid content-wrap"><div>' +
      '<p class="standfirst">' + s.intro + "</p>" +
      "<p>House music was not invented by a single record or in a single evening. It developed through DJs, dancers, producers, record shops and independent labels. The story matters because the culture around the music—who made it, where it was heard and who found freedom in it—is inseparable from the sound.</p>" +
      "<blockquote>“The dancefloor is part of the archive. Every generation hears these records differently.”</blockquote>" +
      "<p>These chapters use concise, established historical context. First-hand memories live separately, in the FrequencyFiles documentary at the end of the History timeline.</p>" +
      "</div><aside>" +
      '<div class="fact-box"><span>THE SHORT VERSION</span><strong>' + s.fact + "</strong></div>" +
      '<div class="why-card"><span>WHY IT MATTERS</span><p>' + s.why + "</p></div>" + saveButton(s.id) +
      "</aside></div>" +
      '<div class="continue-panel"><span>KEEP DIGGING</span><h2>Follow the records north.</h2><button class="button orange" ' + act("nav", "listen") + ">Explore essential tracks →</button></div></article>";
  }

