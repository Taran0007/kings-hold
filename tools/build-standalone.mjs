// Builds the standalone game page from template.html + src/game.js + style.css
// + vendor scripts + Astra GLB models (gzipped bundle embedded as base64).
// Output: index.html (GitHub Pages) and Kings-Hold.html (identical copy).
//
// Reproducible from a clean checkout: if vendor/nunito.woff2 or
// assets/models/*.glb are absent (they are binary and not in git), they are
// recovered from the currently shipped index.html bundle and validated.
// Existing asset files are never overwritten. The build FAILS if any
// required template substitution is missing or duplicated, so a stale
// bundle can never be produced silently.
//
// Usage: node tools/build-standalone.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const fail = (msg) => { throw new Error("BUILD FAILED: " + msg); };

function exactlyOnce(haystack, needle, label) {
  const count = haystack.split(needle).length - 1;
  if (count !== 1) fail(`${label}: expected exactly 1 occurrence, found ${count}`);
}

// ---- recoverable binary inputs -------------------------------------------
function shippedIndex() {
  const p = join(root, "index.html");
  return existsSync(p) ? readFileSync(p, "utf8") : "";
}
function recoverFontB64() {
  const fontPath = join(root, "vendor/nunito.woff2");
  if (existsSync(fontPath)) return readFileSync(fontPath).toString("base64");
  const m = shippedIndex().match(/url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)/);
  if (!m) fail("vendor/nunito.woff2 missing and no font data URL found in shipped index.html");
  console.log("Font: recovered from shipped index.html (vendor/nunito.woff2 absent)");
  return m[1];
}
// bundle format: [uint32 BE count][uint8 nameLen, name, uint32 BE len, glb]*
function validateBundle(buf, source) {
  if (buf.length < 4) fail(`${source}: model bundle too short`);
  const count = buf.readUInt32BE(0);
  let off = 4;
  const names = [];
  for (let i = 0; i < count; i++) {
    if (off >= buf.length) fail(`${source}: bundle truncated at entry ${i}`);
    const nameLen = buf.readUInt8(off); off += 1;
    const name = buf.subarray(off, off + nameLen).toString("utf8"); off += nameLen;
    if (!/^[a-z0-9-]+$/.test(name)) fail(`${source}: invalid model name "${name}"`);
    if (off + 4 > buf.length) fail(`${source}: bundle truncated at length of ${name}`);
    const len = buf.readUInt32BE(off); off += 4;
    if (off + len > buf.length) fail(`${source}: bundle truncated inside ${name}.glb`);
    if (buf.subarray(off, off + 4).toString("ascii") !== "glTF")
      fail(`${source}: ${name} is not a GLB (bad magic)`);
    names.push(name);
    off += len;
  }
  if (off !== buf.length) fail(`${source}: bundle has ${buf.length - off} trailing bytes`);
  return names;
}
function modelsB64() {
  const modelsDir = join(root, "assets/models");
  const files = existsSync(modelsDir)
    ? readdirSync(modelsDir).filter((f) => f.endsWith(".glb")).sort() : [];
  if (files.length) {
    const parts = [];
    const head = Buffer.alloc(4); head.writeUInt32BE(files.length); parts.push(head);
    for (const f of files) {
      const name = f.replace(/\.glb$/, "");
      const data = readFileSync(join(modelsDir, f));
      const meta = Buffer.alloc(1 + name.length + 4);
      meta.writeUInt8(name.length, 0);
      meta.write(name, 1);
      meta.writeUInt32BE(data.length, 1 + name.length);
      parts.push(meta, data);
    }
    const bundle = Buffer.concat(parts);
    const names = validateBundle(bundle, "assets/models");
    const b64 = gzipSync(bundle, { level: 9 }).toString("base64");
    console.log(`Models: ${names.length} GLBs from assets/models, ${(bundle.length/1048576).toFixed(2)} MB raw -> ${(b64.length/1048576).toFixed(2)} MB base64-gzip`);
    return b64;
  }
  const m = shippedIndex().match(/id="models-data" type="text\/plain">([A-Za-z0-9+/=]+)</);
  if (!m) fail("assets/models missing and no models-data bundle in shipped index.html");
  const names = validateBundle(gunzipSync(Buffer.from(m[1], "base64")), "shipped index.html");
  console.log(`Models: ${names.length} GLBs recovered from shipped index.html (assets/models absent)`);
  return m[1];
}

// ---- inputs ----------------------------------------------------------------
const three = read("vendor/three.module.min.js");
const bgu = read("vendor/BufferGeometryUtils.js");
const gltfLoader = read("vendor/GLTFLoader.js");
const skeletonUtils = read("vendor/SkeletonUtils.js");
const game = read("src/game.js");
for (const [name, code] of [["three", three], ["bgu", bgu], ["loader", gltfLoader], ["skeleton", skeletonUtils], ["game", game]])
  if (code.includes("</script")) fail(name + " contains </script>");

const font = recoverFontB64();
const cssSource = read("style.css");
exactlyOnce(cssSource, "url(vendor/nunito.woff2)", "style.css font URL");
const css = cssSource.replace("url(vendor/nunito.woff2)", "url(data:font/woff2;base64," + font + ")");
const models = modelsB64();

// ---- template substitutions (each exactly once, or fail) -------------------
const template = read("template.html");
const linkTag = '<link rel="stylesheet" href="style.css"/>';
exactlyOnce(template, linkTag, "template stylesheet link");
const importMapRe = /<script type="importmap">[\s\S]*?<\/script>/g;
if ((template.match(importMapRe) || []).length !== 1) fail("template importmap: expected exactly 1");
const moduleTag = '<script type="module" src="src/game.js"></script>';
exactlyOnce(template, moduleTag, "template module script");

const html = template
  .replace(linkTag, () => "<style>\n" + css + "\n</style>")
  .replace(importMapRe, "")
  .replace(moduleTag, () => `<script id="three-src" type="text/plain">${three}</script>
<script id="bgu-src" type="text/plain">${bgu}</script>
<script id="loader-src" type="text/plain">${gltfLoader}</script>
<script id="skeleton-src" type="text/plain">${skeletonUtils}</script>
<script id="main-src" type="text/plain">${game}</script>
<script id="models-data" type="text/plain">${models}</script>
<script>
  const blobUrl = (id) => URL.createObjectURL(new Blob(
    [document.getElementById(id).textContent], { type: "text/javascript" }));
  const importMap = document.createElement("script");
  importMap.type = "importmap";
  importMap.textContent = JSON.stringify({ imports: {
    three: blobUrl("three-src"),
    "buffer-geometry-utils": blobUrl("bgu-src"),
    "gltf-loader": blobUrl("loader-src"),
    "skeleton-utils": blobUrl("skeleton-src"),
  }});
  document.head.append(importMap);
  import(blobUrl("main-src"));
</script>`);

// post-build sanity: embedded game must be the current source, once
exactlyOnce(html, 'id="main-src"', "output main-src block");
exactlyOnce(html, 'id="models-data"', "output models-data block");
if (!html.includes(game.slice(0, 200))) fail("output does not contain current src/game.js head");

writeFileSync(join(root, "index.html"), html);
writeFileSync(join(root, "Kings-Hold.html"), html);
console.log("Wrote index.html + Kings-Hold.html (" + Math.round(html.length / 1024) + " KB each, identical)");
