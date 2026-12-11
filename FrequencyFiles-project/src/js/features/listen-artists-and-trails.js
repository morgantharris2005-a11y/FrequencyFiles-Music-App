  // ---------- Listening page (ported from the Lovable project: public/listen.js) ----------
  // Kept as written, in its own scope so its names (load, audio, play…) don't clash with the app's.
  // Changes: no ES module exports; init() takes host hooks; render() takes extra HTML for the app's own sections.
  var FFListen = (function () {
const trails = [
  { title: 'Your first steps into house', tracks: [
    ['Frankie Knuckles', 'Your Love'], ['Marshall Jefferson', 'Move Your Body'],
    ['Mr. Fingers', 'Can You Feel It'], ['Phuture', 'Acid Tracks'], ['Joe Smooth', 'Promised Land'],
  ] },
  { title: 'The sounds of the Hacienda era', tracks: [
    ['A Guy Called Gerald', 'Voodoo Ray'], ['808 State', 'Pacific State'],
    ['Rhythim Is Rhythim', 'Strings of Life'], ['Inner City', 'Good Life'], ['Black Box', 'Ride on Time'],
  ] },
  { title: 'From classic house to modern club sounds', tracks: [
    ['Frankie Knuckles', 'The Whistle Song'], ['Basement Jaxx', 'Red Alert'],
    ['Daft Punk', 'Around the World'], ['Disclosure', 'Latch'], ['Fred again..', 'Marea'],
  ] },
];

function normalizedTitle(title) {
  return title.toLowerCase().split(/[([]/)[0].trim();
}
function filterArtistTracks(results, artist) {
  const seen = new Set();
  return results.filter(track => {
    if (!track.previewUrl || !track.trackViewUrl || !track.artistName?.toLowerCase().includes(artist.toLowerCase())) return false;
    const key = normalizedTitle(track.trackName);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 5);
}
function matchTrailTrack(results, artist, title) {
  const eligible = results.filter(track => track.previewUrl && track.trackViewUrl && track.artistName?.toLowerCase().includes(artist.toLowerCase()));
  return eligible.find(track => track.trackName.toLowerCase() === title.toLowerCase())
    ?? eligible.find(track => track.trackName.toLowerCase().includes(title.toLowerCase())) ?? null;
}
function nextQueueTrack(queue, index) { return queue[index + 1] ?? null; }

const requests = new Map();
async function searchTracks(term, artistOnly = false) {
  const params = new URLSearchParams({ term, entity: 'song', limit: artistOnly ? '50' : '25' });
  if (artistOnly) params.set('attribute', 'artistTerm');
  const key = params.toString();
  if (requests.has(key)) return requests.get(key);
  const request = (async () => {
    const response = await fetch(`https://itunes.apple.com/search?${key}`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('Search unavailable');
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error('Invalid search response');
    return data.results;
  })();
  requests.set(key, request);
  try { return await request; } catch (error) { requests.delete(key); throw error; }
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const safeUrl = value => { try { const url = new URL(value); return url.protocol === 'https:' ? escape(url.href) : ''; } catch { return ''; } };
const cover = track => safeUrl(track.artworkUrl100?.replace('100x100', '200x200'));
const artistNames = ['Frankie Knuckles', 'Marshall Jefferson', 'A Guy Called Gerald', '808 State'];
const additions = [
  { name: 'Marshall Jefferson', initials: 'MJ', role: 'Chicago · house', bio: 'A Chicago house pioneer, Jefferson brought soaring piano riffs and soulful vocals to the dancefloor, helping define the sound of early house.', track: 'Move Your Body', note: 'The piano-led house anthem that helped carry Chicago’s sound around the world.' },
  { name: 'A Guy Called Gerald', initials: 'GG', role: 'Manchester · acid house', bio: 'Manchester producer Gerald Simpson connected hypnotic acid basslines, inventive rhythms and the city’s underground club energy.', track: 'Voodoo Ray', note: 'A distinctive acid-house groove and cut-up vocal: a defining sound of Manchester’s late-80s dancefloors.' },
];
const groups = new Map();
let audio = null;
let queue = [];
let queueIndex = 0;
let groupId = null;
let current = null;
let playing = false;
let playbackError = '';
let playGeneration = 0;
let refreshPage = () => {};
let hooks = { onStart() {} };

function refresh() {
  const focused = document.activeElement?.getAttribute('data-ff-key');
  refreshPage();
  if (focused) document.querySelector(`[data-ff-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  updateMini();
}
function group(id) {
  if (!groups.has(id)) groups.set(id, { open: false, status: 'idle', tracks: [] });
  return groups.get(id);
}

async function load(id) {
  const data = group(id);
  if (data.status === 'ready' || data.status === 'loading') return;
  if (hooks.previewsAllowed && !hooks.previewsAllowed()) return;   // consent: nothing is requested from Apple
  data.status = 'loading'; refresh();
  try {
    if (id.startsWith('artist-')) {
      const name = artistNames[Number(id.slice(7))];
      data.tracks = filterArtistTracks(await searchTracks(name, true), name);
    } else {
      const trail = trails[Number(id.slice(6))];
      data.tracks = await Promise.all(trail.tracks.map(async ([artist, title]) => matchTrailTrack(await searchTracks(`${artist} ${title}`), artist, title)));
    }
    data.status = 'ready';
  } catch { data.status = 'error'; }
  refresh();
}

function stop(render = true) {
  playGeneration++;
  audio?.pause();
  if (audio) { audio.removeAttribute('src'); audio.load(); }
  playing = false; current = null; queue = []; groupId = null;
  if (render) refresh(); else updateMini();
}
async function play(index) {
  const track = queue[index];
  if (!track || !audio) { stop(); return; }
  const generation = ++playGeneration;
  audio.pause();
  queueIndex = index; current = track; playing = false; playbackError = '';
  audio.src = track.previewUrl;
  try {
    await audio.play();
    if (generation !== playGeneration) return;
    playing = true; hooks.onStart(track); refresh();
  } catch {
    if (generation !== playGeneration) return;
    playing = false; current = null; groupId = null;
    playbackError = "Couldn't play this preview right now. Try again in a moment.";
    refresh();
  }
}

function updateMini() {
  let mini = document.getElementById('ff-mini');
  if (!mini) { mini = document.createElement('aside'); mini.id = 'ff-mini'; mini.className = 'ff-mini'; mini.setAttribute('aria-label', 'Now playing'); document.body.append(mini); }
  mini.hidden = !playing || !current;
  document.querySelector('.app-shell')?.classList.toggle('ff-has-player', playing);
  if (current && playing) mini.innerHTML = `<img src="${cover(current)}" alt=""><div class="ff-mini-info"><strong>${escape(current.trackName)}</strong><small>${escape(current.artistName)} · preview</small></div><button class="ff-control" data-ff="stop" data-ff-key="mini-stop">Stop</button>`;
}

function row(track, id, index, selection) {
  if (!track) return `<li class="ff-track ff-unavailable"><span class="ff-number">${index + 1}</span><div class="ff-track-info"><strong>${escape(selection?.[1])} <span>· no preview</span></strong><small>${escape(selection?.[0])}</small></div></li>`;
  const active = playing && current?.trackId === track.trackId;
  return `<li class="ff-track">${selection ? `<span class="ff-number">${index + 1}</span>` : ''}<button class="ff-cover ${active ? 'is-playing' : ''}" data-ff="play" data-group="${id}" data-index="${index}" data-ff-key="play-${id}-${index}" aria-label="${active ? 'Pause' : 'Play'} ${escape(track.trackName)}" aria-pressed="${active}"><img src="${cover(track)}" alt="" loading="lazy"><span class="ff-play-disc"><span class="${active ? 'ff-pause-icon' : 'ff-play-icon'}"></span></span></button><div class="ff-track-info"><strong>${escape(track.trackName)}</strong><small>${escape(track.artistName)}</small></div><a class="ff-apple" href="${safeUrl(track.trackViewUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(track.trackName)} on Apple Music">Apple Music</a></li>`;
}

function list(id) {
  const data = group(id);
  if (!data.open) return '';
  if (hooks.previewsAllowed && !hooks.previewsAllowed()) return hooks.previewsOffHtml();
  if (data.status === 'idle') setTimeout(() => load(id), 0);   // e.g. previews were just allowed
  if (data.status === 'loading' || data.status === 'idle') return '<p class="ff-status" role="status">Loading tracks…</p>';
  if (data.status === 'error') return `<div class="ff-status" role="status"><p>Couldn't load tracks right now. Try again in a moment.</p><button class="ff-control" data-ff="retry" data-group="${id}" data-ff-key="retry-${id}">Try again</button></div>`;
  if (!data.tracks.length) return '<p class="ff-status" role="status">No previews found for this artist.</p>';
  const isTrail = id.startsWith('trail-');
  const trail = isTrail ? trails[Number(id.slice(6))] : null;
  return `<div class="ff-list">${isTrail ? `<button class="ff-control ff-ink" data-ff="trail-play" data-group="${id}" data-ff-key="trail-play-${id}" ${data.tracks.some(Boolean) ? '' : 'disabled'}>${playing && groupId === id ? 'Stop trail' : 'Play trail in order'}</button>` : ''}<ol class="ff-tracks">${data.tracks.map((track, i) => row(track, id, i, trail?.tracks[i])).join('')}</ol></div>`;
}

const listen = {
  stopPreview() { if (playing || current) stop(false); },
  init(refreshFn, hostHooks) {
    refreshPage = refreshFn;
    if (hostHooks) hooks = Object.assign(hooks, hostHooks);
    audio = document.createElement('audio');
    audio.preload = 'none';
    audio.id = 'ff-audio';
    document.body.append(audio);
    audio.addEventListener('ended', () => nextQueueTrack(queue, queueIndex) ? play(queueIndex + 1) : stop());
    audio.addEventListener('error', () => {
      if (!current) return;
      playGeneration++; playing = false; current = null; groupId = null;
      playbackError = "Couldn't play this preview right now. Try again in a moment."; refresh();
    });
    document.addEventListener('click', async event => {
      const button = event.target.closest('[data-ff]');
      if (!button) return;
      const id = button.dataset.group;
      const action = button.dataset.ff;
      if (action === 'stop') { stop(); return; }
      if (action === 'toggle') {
        const data = group(id); data.open = !data.open; refresh();
        if (data.open) await load(id);
      } else if (action === 'retry') { await load(id); }
      else if (action === 'trail-play') {
        if (playing && groupId === id) { stop(); return; }
        queue = group(id).tracks.filter(Boolean); groupId = id; await play(0);
      } else if (action === 'play') {
        const index = Number(button.dataset.index);
        const data = group(id);
        const track = data.tracks[index];
        if (!track) return;
        if (playing && current?.trackId === track.trackId) { playGeneration++; audio.pause(); playing = false; refresh(); return; }
        const selectedQueue = data.tracks.filter(Boolean);
        if (current?.trackId === track.trackId && !playing && audio.src === track.previewUrl) {
          queue = selectedQueue; queueIndex = queue.findIndex(item => item.trackId === track.trackId); groupId = id;
          const generation = ++playGeneration;
          try { await audio.play(); if (generation === playGeneration) { playing = true; hooks.onStart(track); refresh(); } } catch { if (generation === playGeneration) { stop(false); playbackError = "Couldn't play this preview right now. Try again in a moment."; refresh(); } }
          return;
        }
        queue = selectedQueue; groupId = id;
        await play(queue.findIndex(item => item.trackId === track.trackId));
      }
    });
    window.addEventListener('pagehide', () => stop(false));
  },
  stop,
  render(originalArtists, extraHtml) {
    const artists = artistNames.map(name => originalArtists.find(artist => artist.name === name) ?? additions.find(artist => artist.name === name));
    return `<div class="page listen-page"><div class="listen-head content-wrap"><p class="eyebrow">ESSENTIAL RECORDS / 001</p><h1>TRAIN<br>YOUR <em>EARS.</em></h1><div class="record-stage" role="button" tabindex="0" aria-label="Scratch the record: tap, or swipe left and right" title="Tap or swipe to scratch"><div class="head-record"><span>LISTEN<br>CLOSELY</span></div></div></div><section class="trail-section content-wrap"><div class="section-title"><span class="eyebrow">CURATED ROUTE</span><h2>Your first steps into house.</h2></div><div class="artist-grid">${artists.map((artist, i) => {
      const id = `artist-${i}`;
      return `<article class="artist-card"><div class="artist-mark">${escape(artist.initials)}<span>33⅓</span></div><div class="artist-content"><p class="eyebrow">${escape(artist.role)}</p><h2>${escape(artist.name)}</h2><p>${escape(artist.bio)}</p><div class="essential-track"><span>ESSENTIAL TRACK</span><h3>${escape(artist.track)}</h3><p>${escape(artist.note)}</p></div><button class="ff-control" data-ff="toggle" data-group="${id}" data-ff-key="toggle-${id}" aria-expanded="${group(id).open}" aria-controls="tracks-${id}">${group(id).open ? 'Hide tracks' : 'Listen'}</button></div><div class="ff-artist-results" id="tracks-${id}">${list(id)}</div></article>`;
    }).join('')}</div><p class="ff-credit">30-second previews courtesy of Apple Music</p></section><section class="ff-trail-section content-wrap"><div class="section-title"><span class="eyebrow">FOLLOW THE SOUND</span><h2>Listening trails</h2></div><div class="ff-trails">${trails.map((trail, i) => {
      const id = `trail-${i}`;
      return `<div class="ff-trail"><button class="ff-trail-toggle" data-ff="toggle" data-group="${id}" data-ff-key="toggle-${id}" aria-expanded="${group(id).open}" aria-controls="tracks-${id}"><span>${i + 1} · ${escape(trail.title)}</span><span class="ff-expand" aria-hidden="true">${group(id).open ? '−' : '+'}</span></button><div id="tracks-${id}">${list(id)}</div></div>`;
    }).join('')}</div>${playbackError ? `<p class="ff-status" role="alert">${escape(playbackError)}</p>` : ''}</section>${extraHtml || ''}</div>`;
  },
};

  return { listen: listen, trails: trails, filterArtistTracks: filterArtistTracks, matchTrailTrack: matchTrailTrack, normalizedTitle: normalizedTitle };
  })();

