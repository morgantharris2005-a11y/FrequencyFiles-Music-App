// Builds the app into dist/index.html: one self-contained page with fonts, images, audio,
// styles and code embedded, plus the documentary in dist/media/.
// No dependencies: run with `npm run build` (or `node scripts/build.mjs`).
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");
const read = (p) => readFileSync(join(SRC, p), "utf8");
const dataUri = (p, mime) => `data:${mime};base64,${readFileSync(join(SRC, p)).toString("base64")}`;
const MIME = { jpg: "image/jpeg", webp: "image/webp", png: "image/png", mp3: "audio/mpeg" };

export function build() {
  const m = JSON.parse(read("build-manifest.json"));

  const fonts = m.fonts.map((f) =>
    `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:swap;` +
    `src:url(${dataUri("assets/fonts/" + f.file, "font/woff2")}) format('woff2')}`).join("");

  // Headings are sized to the app's own width (container units) rather than the browser window,
  // so they look the same on phones and inside the desktop phone frame.
  let css = m.css.map((f) => read("styles/" + f)).join("");
  css = css.replace(/(font(?:-size)?:[^;}]*)/g, (s) => s.replace(/(\d)vw/g, "$1cqi"));

  const img = (f) => dataUri("assets/images/" + f, MIME[f.split(".").pop()]);
  const aud = (f) => dataUri("assets/audio/" + f, MIME.mp3);
  const audioJs = m.audio.length
    ? "window.FF_AUDIO={" + m.audio.map(([k, f]) => `"${k}": "${aud(f)}"`).join(", ") + "};" : "";
  const imagesJs = "window.FF_IMAGES={" + m.images.map(([k, f]) => `${k}:"${img(f)}"`).join(",") + "};";

  const js = m.js.map((f) => read("js/" + f)).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fffdf8">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>FrequencyFiles</title>
<style>${fonts}${css}
.ff-layers{display:contents}
.saved-head h1 em{color:#fffdf8}
</style>
</head>
<body>
<div id="root"></div>
<script>${audioJs}${imagesJs}</script>
<script>${js}</script>
</body>
</html>
`;
  mkdirSync(DIST, { recursive: true });
  writeFileSync(join(DIST, "index.html"), html);
  if (existsSync(join(ROOT, "public"))) cpSync(join(ROOT, "public"), DIST, { recursive: true });
  console.log(`built dist/index.html (${Math.round(html.length / 1024)} KB)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) build();
