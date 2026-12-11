# FrequencyFiles

A house-music discovery app for Manchester, made by Morgan Harris. Find nights by the sound you like, hear what each genre sounds like before you go, and learn where the scene came from.

## What's in the app

| Section | What it does | Code |
|---|---|---|
| **Home** | Turntable logo that spins as the app opens. Press the record for Dad's voice note over the documentary music loop. "Start here" cards | `pages/home.js`, `features/turntable-logo.js` |
| **What's On** | Event listings filtered by sound, date and price. 18+ labels, featured demo listing, "Matches your sound" sorting | `pages/whats-on.js`, `data/content.js` |
| **Event pages** | What you'll hear, in-app genre sound clip, anonymous "who's going" count, tickets | `pages/event-detail.js`, `features/sound-clips.js` |
| **History** | Music history timeline with a draggable scrubber, story pages, and the *Session 1* documentary on the 1990s rave scene | `pages/history.js`, `pages/story-detail.js`, `features/history-timeline-scrubber.js` |
| **Listen** | Genre discovery: artist profiles, listening trails, Apple Music 30-second previews, queue, mini player, scratchable vinyl | `pages/listen.js`, `features/listen-artists-and-trails.js`, `features/vinyl-scratch.js` |
| **Saved** | Saved nights | `pages/saved.js` |
| **Settings** | Profile and sounds, past events, recently listened, calendar, notifications, ticketing FAQ, Safety & Privacy, Terms of Service | `pages/settings.js`, `pages/settings-safety-privacy.js` |
| **Insights** | Creator-only dashboard: saves, ticket clicks, revisits (leading metrics) | `pages/insights.js`, `services/shared-counts.js` |

Also in the app: pull-to-refresh with a spinning vinyl, a cookie/consent banner, and links you can share to any screen (`#history`, `#event-piano-energy`, …).

## Getting started

Needs [Node.js](https://nodejs.org) 20 or newer. There are no packages to install.

```bash
npm run dev      # builds the app and serves it at http://localhost:5173, rebuilding when you save
npm run build    # builds the finished app into dist/
npm start        # serves dist/ without watching for changes
```

After saving a change with `npm run dev` running, reload the browser to see it.

## Project structure

```
src/
  js/                     the app's JavaScript, one file per page or feature
    00-app-start.js
    data/content.js       events, artists, history stories, navigation
    core/                 state & URL routing, actions (buttons), rendering, start-up
    ui/                   shared pieces: cards, buttons, badges, consent banner, who's-going sheet
    pages/                Home, What's On, Event, History, Story, Listen, Saved, Settings, Insights
    features/             turntable logo, sound clips, vinyl scratch, timeline scrubber,
                          pull-to-refresh, Listen page (artists, trails, Apple previews, mini player)
    services/             shared "interested" counts and metrics
  styles/                 CSS, applied in number order (00 is the original Figma design)
  assets/
    images/               photos and the turntable logo layers
    audio/                Dad's voice note and the documentary music loop
    fonts/                Oswald, DM Sans, Archivo Black, Anton, Inter (+ licences)
  build-manifest.json     the order files are combined in, and which assets are embedded
public/media/             the documentary video and cover (copied next to the app on build)
scripts/
  build.mjs               builds dist/index.html
  dev.mjs                 local server with rebuild-on-save
design-source/            original Figma Make CSS, logo and photos, for reference
tools/make_logo_layers.py re-cuts the logo into the turntable and tonearm layers (Python)
.github/workflows/        publishes the app to GitHub Pages
```

### How the build works

The app is plain JavaScript and CSS with no framework. `scripts/build.mjs` combines everything into one page, `dist/index.html`, with fonts, images, audio, styles and code embedded. The documentary stays as a separate file in `dist/media/`. This means the finished app is a single page that runs anywhere.

The JavaScript files are sections of **one** app. They share one scope and are joined in the order listed in `src/build-manifest.json`. That means:

- a function in one file can be used from any other
- the files aren't standalone modules, so edit them in place rather than importing them
- to add a file, put it in `src/js/` and add it to the `js` list in `build-manifest.json`

CSS works the same way, using the `css` list.

## Publishing on GitHub Pages

1. Create a repository and upload this whole folder, including the hidden `.github` folder. On a Mac, Finder hides it: press **Cmd + Shift + .** to show hidden files before dragging. GitHub Desktop includes it automatically.
2. In the repository, go to **Settings → Pages**, and under **Source** choose **GitHub Actions**.
3. Each push to `main` now builds the app and publishes it at `https://<username>.github.io/<repo-name>/`. Progress shows in the **Actions** tab.

To host it somewhere else, run `npm run build` and upload the contents of `dist/`.

## Notes

- **Apple Music previews** need a normal website. They work on GitHub Pages and locally, but not inside the Claude preview.
- **Shared counts & Insights** use Claude's artifact storage when the app is opened through Claude. Anywhere else, the app keeps "I'm interested", saves and settings on each person's own device. Sharing counts between people on your own site would need a backend, such as Firebase or Supabase.
- **Demo content**: the events, featured listing and Terms of Service are demo or draft content.
- **Music**: the documentary and the turntable loop include tracks and clips by other artists, and those rights stay with their owners. If the app goes public or commercial, get permission or use licensed audio.
- **Fonts** are under the SIL Open Font License (`src/assets/fonts/licenses/`).
