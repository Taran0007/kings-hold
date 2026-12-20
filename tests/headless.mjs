// Local logic check. Real Three.js, GLTFLoader and models, stubbed UI, audio and rendering.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=id=>html.split('<script id="'+id+'" type="text/plain">')[1].split('</script>')[0];
const dir=fs.mkdtempSync(join(tmpdir(),'kh-check-'));
process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
const noop=()=>{},ctx=new Proxy({},{get:()=>noop}),els=new Map();
function el(){return {style:{setProperty:noop},classList:{toggle:noop,add:noop,remove:noop},getContext:()=>ctx,addEventListener:noop,appendChild:noop,append:noop,remove:noop,querySelector:el,querySelectorAll:()=>[],dataset:{}}}
function get(id){if(!els.has(id))els.set(id,el());return els.get(id)}
get('models-data').textContent=script('models-data');
let seed=21;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
Object.assign(globalThis,{window:globalThis,matchMedia:()=>({matches:false}),self:globalThis,innerWidth:390,innerHeight:844,devicePixelRatio:2,location:{search:''},requestAnimationFrame:noop,addEventListener:noop,document:{getElementById:get,createElement:el,addEventListener:noop},localStorage:{getItem:()=>null,setItem:noop}});
for(let id of ['three','loader','bgu','skeleton','main']){
 let s=script(id+'-src').replaceAll("'three'","'./three.mjs'").replaceAll('"three"','"./three.mjs"').replaceAll("'buffer-geometry-utils'","'./bgu.mjs'").replace('"gltf-loader"','"./loader.mjs"').replace('"skeleton-utils"','"./skeleton.mjs"');
 if(id==='main')s=s.replace('new T.WebGLRenderer({ canvas, antialias: true })','{shadowMap:{},render(){},setPixelRatio(){},setSize(){}}')+'\nexport {loop,lastT,input,openUpgrades,closeUpgrades,pauseGame,resumeGame,chests,openChest,revealChest,collectChest,refreshTower,towers,startWave};';
 fs.writeFileSync(join(dir,id+'.mjs'),s)
}
const m=await import(pathToFileURL(join(dir,'main.mjs')));
for(let j=0;get('playBtn').disabled&&j<200;j++)await wait(50);
const {G,hero,MODELS,pads,startRun,enemies,spawnEnemy}=window.__KH;
assert.equal(get('playBtn').disabled,false);assert.equal(Object.keys(MODELS).length,38);assert.equal(Object.values(MODELS).reduce((t,a)=>t+a.animations.length,0),75);
startRun();assert.equal(pads().length,16);assert.equal(G.mode,'playing');console.log('PASS startup, pads and animations');
function frames(n){for(let i=0;i<n;i++)m.loop(m.lastT+1000/60)}
frames(10);let x=hero.x;m.input.keys.d=true;frames(45);m.input.keys.d=false;assert.ok(hero.x>x);console.log('PASS movement');
m.pauseGame();assert.equal(G.mode,'paused');m.resumeGame();m.openUpgrades();assert.equal(G.mode,'upgrades');m.closeUpgrades();assert.equal(G.mode,'playing');console.log('PASS pause, resume, upgrades panel');
for(let id of ['towerNE','towerSE','frost','cannon','ballista']){let p=pads().find(p=>p.id===id);p.level=3;m.refreshTower(p)}
assert.ok(m.towers.length>=5);G.wave=4;m.startWave(true);assert.equal(G.wave,5);
for(let [i,type] of ['grunt','runner','shield','brute','spitter','shaman','golden','pusher','giant'].entries())spawnEnemy(type,'E',{x:19+i,z:2});
frames(240);assert.ok(enemies().every(e=>Number.isFinite(e.x+e.z+e.hp)));console.log('PASS wave 5, 5 towers and 9 enemy types over 240 frames',G.mode,enemies().length);
console.log('Variant inventory', [...MODELS.chest.materials.keys()], [...MODELS.villager.materials.keys()]);
startRun();window.__KH.spawnChest(hero.x,hero.z,'royal');let chest=m.chests.at(-1);m.openChest(chest);const actual=new Set();chest.mesh.traverse(o=>{if(o.isMesh)for(const mat of [o.material].flat())actual.add(mat.name)});console.log("Royal chest materials", [...actual]);m.revealChest();m.collectChest();assert.ok(!m.chests.includes(chest));assert.equal(G.mode,'playing');console.log('PASS restart and royal chest');if (process.argv.includes('--strict-variants')) {
  const problems = [];
  if (!actual.has('RarityRoyal') || [...actual].some(n=>n.startsWith('RarityWooden')))
    problems.push('Forced Royal chest retained incorrect materials');
  for (const key of ['VariantB','VariantC']) if (!MODELS.villager.materials.has(key))
    problems.push('Villager material lookup missing '+key);
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
}
process.exit(0)
