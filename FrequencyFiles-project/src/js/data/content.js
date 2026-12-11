  // ---------- Data (from the Figma Make design) ----------
  var IMG = window.FF_IMAGES; // { crowd, stage, doors, logo }

  var STORIES = [
    { id: "chicago", year: "1977–83", eyebrow: "THE ORIGIN STORY", title: "Chicago: a new music for a new dancefloor", image: IMG.stage,
      intro: "House emerged from Chicago’s Black, Latino and queer club cultures, where DJs extended disco’s communal pulse with drum machines, edits and electronic production.",
      fact: "The genre’s name is closely associated with The Warehouse, where Frankie Knuckles was resident DJ.",
      why: "Manchester inherited more than a tempo. House brought a belief that a club could be a community: open-minded, expressive and built around the DJ’s musical journey." },
    { id: "atlantic", year: "1986–87", eyebrow: "THE RECORDS TRAVEL", title: "From import bins to UK dancefloors", image: IMG.crowd,
      intro: "Chicago records reached Britain through specialist shops, radio, record collectors and adventurous DJs. The stripped-back rhythm felt futuristic beside the pop of the day.",
      fact: "Farley “Jackmaster” Funk’s Love Can’t Turn Around reached the UK top ten in 1986.",
      why: "Those imported 12-inches gave Manchester DJs a shared language with Chicago while local crowds and venues transformed it into something distinctly northern." },
    { id: "hacienda", year: "1988", eyebrow: "MANCHESTER TURNS ON", title: "The Haçienda and the acid house moment", image: IMG.doors,
      intro: "Factory Records’ vast city-centre club became a focal point as acid house, ecstasy culture and a new style of collective dancing converged in the late 1980s.",
      fact: "The Haçienda opened in 1982, years before house music defined its most celebrated era.",
      why: "Its influence lives in Manchester’s faith in ambitious spaces, genre-crossing residents and club culture as part of the city’s creative identity." },
    { id: "rave", year: "1989–95", eyebrow: "BEYOND THE CLUB", title: "Rave expands the map", image: IMG.crowd,
      intro: "Promoters, sound systems and dancers took electronic music into warehouses and unconventional spaces. House splintered and cross-pollinated with techno, breakbeat and hardcore.",
      fact: "“Rave” describes a culture and gathering as much as one specific musical genre.",
      why: "Manchester’s contemporary scene still values temporary spaces, DIY promotion and the idea that a night can create its own short-lived world." }
  ];

  var ARTISTS = [
    { id: "frankie", initials: "FK", name: "Frankie Knuckles", role: "Chicago pioneer · soulful house",
      bio: "Known as “The Godfather of House”, Knuckles shaped long, emotionally paced sets from disco, European electronics and early drum-machine tracks.",
      track: "Your Love", note: "A patient, intimate bassline and soaring vocal: an ideal lesson in house as feeling, not just rhythm." },
    { id: "808", initials: "8S", name: "808 State", role: "Manchester · acid house / techno",
      bio: "Formed in Manchester in 1987, 808 State connected the city’s club energy to a distinctive, exploratory electronic sound.",
      track: "Pacific State", note: "Dreamlike saxophone, bird calls and machine rhythm made this a defining late-80s crossover." },
    { id: "graeme", initials: "GP", name: "Graeme Park", role: "Haçienda resident · house",
      bio: "A key Haçienda resident whose selections helped translate American house records for a rapidly changing Manchester dancefloor.",
      track: "Haçienda classics playlist", note: "Start with vocal and piano house to hear the joyful, communal side of the era." }
  ];

  var EVENTS = [
    { id: "mirrorball", date: "07", month: "JUN", title: "Mirrorball Sunday: Disco House Social", venue: "Demo rooftop · Ancoats",
      time: "16:00–23:00", price: "Sample price: £10", style: "Disco house", djs: "Mirrorball Collective · Dee Lux", image: IMG.stage,
      sound: "Filtered disco loops, rubbery octave basslines and string stabs over a steady four-to-the-floor kick. Warm, groovy and made for dancing in daylight.",
      beginner: "A friendly first night out: it starts early, the hooks feel familiar even if you don’t know the records, and the crowd is there to have fun rather than look serious." },
    { id: "warehouse-tech", date: "13", month: "JUN", title: "Circuit Night: Tech House Warehouse", venue: "Demo warehouse · Ardwick",
      time: "22:00–04:00", price: "Sample price: £12", style: "Tech house", djs: "Kade Morrow · Lena Volt", image: IMG.doors,
      sound: "Tight, punchy drums, a rolling bassline and short percussive stabs. Vocals are rare: the groove does the talking, building slowly and hypnotically.",
      beginner: "Good if you like music that locks you into a steady groove. It’s driving rather than melodic, and the room tends to stay busy all night." },
    { id: "archive-session", date: "14", month: "JUN", title: "Archive Session: Deep Foundations", venue: "Demo venue · Manchester city centre",
      time: "22:00–03:00", price: "Sample price: £8", style: "Deep house", djs: "Maya Lune · North Quarter Selectors", image: IMG.stage,
      sound: "The sample lineup is framed around deep house: steady four-to-the-floor drums, warm basslines, jazz-tinted chords and long blends rather than abrupt drops.",
      beginner: "Choose this if you want a spacious, unhurried introduction. Expect a focused dancefloor and music that builds gradually." },
    { id: "jack-classics", date: "20", month: "JUN", title: "Jack Your Body: Chicago Classics", venue: "Demo club · Oxford Road",
      time: "22:00–03:00", price: "Sample price: £9", style: "Classic house", djs: "DJ Marla Stone · The Warehouse Kids",
      image: IMG.crowd,
      sound: "Raw drum machines, a jacking bassline and bright organ stabs: the original late-80s Chicago and early Manchester house sound.",
      beginner: "A great history lesson you can dance to. Expect records that shaped everything else in this app, and a crowd that knows every hook." },
    { id: "piano-energy", date: "21", month: "JUN", title: "Piano Energy: 1988 → Now", venue: "Demo warehouse · Ardwick",
      time: "21:30–04:00", price: "Sample price: £12", style: "Piano house", djs: "The M1 Collective · Aisha Rose", image: IMG.crowd,
      sound: "This prototype night pairs bright piano riffs, soulful vocals and rolling percussion with newer tracks influenced by late-80s house.",
      beginner: "A good fit if you like high-energy, melodic music and a crowd that responds to big, recognisable hooks." },
    { id: "sunday-soul", date: "27", month: "JUN", title: "Soul Service: Gospel & Soulful House", venue: "Demo venue · Northern Quarter",
      time: "21:00–02:00", price: "Sample price: £10", style: "Soulful house", djs: "Grace Adeyemi · Soul Service Band (live keys)",
      image: IMG.stage,
      sound: "Warm keys, gospel chords and big vocals over a swinging, shuffling groove. Uplifting and full of feeling.",
      beginner: "Perfect if you love a singalong. It’s joyful and welcoming, with live keys over the records and an earlier finish." },
    { id: "leftfield", date: "28", month: "JUN", title: "After Dark / Leftfield Frequencies", venue: "Demo basement · Northern Quarter",
      time: "23:00–04:00", price: "Sample price: £10", style: "Acid / electro", djs: "Circuit Breaker · Nia Flux", image: IMG.doors,
      sound: "A sharper, stranger palette: squelching acid bass, clipped drum machines and flashes of electro. More angular than soulful house.",
      beginner: "Try this if you enjoy experimental electronic music and smaller, darker rooms. Earplugs are always a good idea." }
  ];

  // Sounds each demo night fits (matched against the profile), which clip it plays, and price as a number for filtering
  var EVENT_META = {
    "archive-session": { sounds: ["Deep", "Soulful"], clip: "deep", cost: 8, age: "18+", ageNote: "Photo ID checked at the door" },
    "piano-energy": { sounds: ["Piano", "Soulful"], clip: "piano", cost: 12, age: "18+", ageNote: "Photo ID checked at the door", featured: true },
    "leftfield": { sounds: ["Acid", "Tech"], clip: "acid", cost: 10, age: "18+", ageNote: "Photo ID checked at the door" },
    "mirrorball": { sounds: ["Disco", "Soulful"], clip: "disco", cost: 10, age: "18+", ageNote: "Photo ID checked at the door" },
    "warehouse-tech": { sounds: ["Tech"], clip: "tech", cost: 12, age: "18+", ageNote: "Photo ID checked at the door" },
    "jack-classics": { sounds: ["Classic"], clip: "classic", cost: 9, age: "18+", ageNote: "Photo ID checked at the door" },
    "sunday-soul": { sounds: ["Soulful", "Deep"], clip: "soulful", cost: 10, age: "18+", ageNote: "Photo ID checked at the door" }
  };
  var STORY_FOR = { "warehouse-tech": "rave", "jack-classics": "atlantic", "sunday-soul": "chicago", "mirrorball": "chicago", "archive-session": "chicago", "piano-energy": "hacienda", "leftfield": "rave",
    "past-acid-revival": "hacienda", "past-soul-kitchen": "atlantic", "past-deep-zero": "chicago" };
  function storyFor(id) { return STORIES.filter(function (s) { return s.id === STORY_FOR[id]; })[0]; }
  EVENTS.forEach(function (e) { var m = EVENT_META[e.id]; e.sounds = m.sounds; e.clip = m.clip; e.cost = m.cost; e.age = m.age; e.ageNote = m.ageNote; e.featured = !!m.featured; });
  var FEATURED_NOTE = "Featured listing (demo): promoters pay to feature their nights.";
  function ageBadge(e) { return '<span class="age-badge" title="Age limit: ' + e.age + '">' + e.age + "</span>"; }
  function featuredBadge(e) { return e.featured ? '<span class="feat-badge">Featured</span>' : ""; }

  var NAV = [
    { id: "home", label: "Home", icon: "M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1z" },
    { id: "events", label: "What's On", icon: "M5 4h14a2 2 0 012 2v14H3V6a2 2 0 012-2zm3-2v4m8-4v4M3 10h18" },
    { id: "listen", label: "Listen", icon: "M9 18V5l10-2v13M9 9l10-2M6 21a3 3 0 100-6 3 3 0 000 6zm10-2a3 3 0 100-6 3 3 0 000 6z" },
    { id: "history", label: "History", icon: "M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2V4zm0 2H3v12a2 2 0 002 2" },
    { id: "saved", label: "Saved", icon: "M6 3h12v19l-6-4-6 4z" }
  ];
  var BOOKMARK = "M6 3h12v19l-6-4-6 4z";
  // Gear outline (Feather icon set, MIT)
  var GEAR = "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z";
  var RA_URL = "https://ra.co/events/uk/manchester";

