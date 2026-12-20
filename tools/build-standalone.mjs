// Builds Kings-Hold.html: one self-contained file (game + Three.js + GLTF
// loader + all Astra GLB models gzipped). No server / CDN needed.
// Usage: node tools/build-standalone.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const three = read("vendor/three.module.min.js");
const bgu = read("vendor/BufferGeometryUtils.js");
const gltfLoader = read("vendor/GLTFLoader.js");
const skeletonUtils = read("vendor/SkeletonUtils.js");
const game = read("src/game.js");
for (const [name, code] of [["three", three], ["bgu", bgu], ["loader", gltfLoader], ["skeleton", skeletonUtils], ["game", game]])
  if (code.includes("</script")) throw new Error(name + " contains </script>");

// model bundle: [uint32 count][uint8 nameLen, name, uint32 len, glb bytes]*
let modelsB64 = "";
const modelsDir = join(root, "assets/models");
if (existsSync(modelsDir)) {
  const files = readdirSync(modelsDir).filter((f) => f.endsWith(".glb")).sort();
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
  modelsB64 = gzipSync(bundle, { level: 9 }).toString("base64");
  console.log(`Models: ${files.length} GLBs, ${(bundle.length/1048576).toFixed(2)} MB raw -> ${(modelsB64.length/1048576).toFixed(2)} MB base64-gzip`);
}

const font = readFileSync(join(root, "vendor/nunito.woff2")).toString("base64");
const css = read("style.css").replace(
  "url(vendor/nunito.woff2)",
  "url(data:font/woff2;base64," + font + ")",
);

let html = read("index.html");
html = html
  .replace(/\s*<link rel="stylesheet"[^>]*>/, () => "\n<style>\n" + css + "\n</style>")
  .replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, "")
  .replace(
    /\s*<script type="module" src="src\/game\.js"><\/script>/,
    () => `
<script id="three-src" type="text/plain">${three}</script>
<script id="bgu-src" type="text/plain">${bgu}</script>
<script id="loader-src" type="text/plain">${gltfLoader}</script>
<script id="skeleton-src" type="text/plain">${skeletonUtils}</script>
<script id="main-src" type="text/plain">${game}</script>
<script id="models-data" type="text/plain">${modelsB64}</script>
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
</script>`,
  );

writeFileSync(join(root, "Kings-Hold.html"), html);
console.log("Wrote Kings-Hold.html (" + Math.round(html.length / 1024) + " KB)");
