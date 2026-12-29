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
 if(id==='main')s=s.replace('new T.WebGLRenderer({ canvas, antialias: true })','{shadowMap:{},render(){},setPixelRatio(){},setSize(){}}')+'\nexport {loop,lastT,input,openUpgrades,closeUpgrades,pauseGame,resumeGame,chests,openChest,revealChest,collectChest,refreshTower,towers,startWave,GATES,damageGate,updateGateDoors,completePad,guideStep,updateWaveFlow,colliders,villagers,applyChestRarity,fireProjectile,updateProjectiles,damageHero,updateHeroSquad,questGoal,projectiles,updateKingAttack,mapPoint};';
 fs.writeFileSync(join(dir,id+'.mjs'),s)
}
const m=await import(pathToFileURL(join(dir,'main.mjs')));
for(let j=0;get('playBtn').disabled&&j<200;j++)await wait(50);
const {G,hero,MODELS,pads,startRun,enemies,spawnEnemy}=window.__KH;
assert.equal(get('playBtn').disabled,false);assert.equal(Object.keys(MODELS).length,38);assert.equal(Object.values(MODELS).reduce((t,a)=>t+a.animations.length,0),75);
startRun();assert.equal(pads().length,16);assert.equal(G.mode,'playing');console.log('PASS startup, pads and animations');
function frames(n){for(let i=0;i<n;i++)m.loop(m.lastT+1000/60)}
// Exercise the king without running squad AI or enemy timers.
function kingFrames(n){
  for(let i=0;i<n;i++){
    G.time+=1/60;
    m.updateKingAttack(1/60,0);
    m.updateProjectiles(1/60);
  }
}
startRun();
hero.mesh.position.set(hero.x,0,hero.z);
assert.equal(hero.gear.sword.parent.name,"HandR");
assert.equal(hero.gear.bow.parent.name,"HandL");
assert.ok(hero.mesh.userData.actions.RoyalDraw.getClip().tracks.length>=17);
const front=spawnEnemy("brute","E",{x:hero.x,z:hero.z+2});
const side=spawnEnemy("brute","E",{x:hero.x+1.4,z:hero.z+2.1});
const weak=spawnEnemy('grunt','E',{x:hero.x,z:hero.z+3});
weak.hp=1;
const rear=spawnEnemy("brute","E",{x:hero.x,z:hero.z-2.7});
kingFrames(12);
assert.equal(hero.mesh.userData.current,"Attack");
assert.equal(front.hp,front.maxHp);
kingFrames(16);
assert.ok(front.hp<front.maxHp && side.hp<side.maxHp && rear.hp===rear.maxHp);
assert.ok(hero.gear.slash.visible);assert.equal(G.kingKills,1);
const hitHP=front.hp;
kingFrames(16);assert.equal(front.hp,hitHP);
startRun();
const archerTarget=spawnEnemy("brute","E",{x:hero.x+10,z:hero.z});
assert.equal(G.kingKills,0);archerTarget.hp=1;
kingFrames(28);assert.equal(hero.mesh.userData.current,"RoyalDraw");
assert.ok(hero.gear.bow.visible && !hero.gear.sword.visible);
assert.equal(m.projectiles.length,0);
kingFrames(16);
assert.equal(m.projectiles.length,1);
assert.equal(m.projectiles[0].target,archerTarget);
assert.ok(Math.abs(m.projectiles[0].sx-hero.x)<2 && m.projectiles[0].sy>0);
assert.equal(m.projectiles[0].hostile,false);
kingFrames(30);assert.equal(G.kingKills,1);
spawnEnemy("brute","E",{x:hero.x+10,z:hero.z});
kingFrames(16);assert.ok(hero.swing);
m.damageHero(999);assert.equal(hero.swing,null);
assert.equal(hero.gear.slash.visible,false);
startRun();
const distant=spawnEnemy("brute","E",{x:hero.x+18,z:hero.z});
kingFrames(100);assert.equal(hero.swing,null);assert.equal(distant.hp,distant.maxHp);
console.log("PASS king alone, sword arc, bow draw and projectile damage, interruption and range");
const [cx,cy]=m.mapPoint(0,0);
for(const [dx,dz,h,v] of [[0,-1,1,-1],[-1,0,-1,-1],[0,1,-1,1],[1,0,1,1]]){
  const [x,y]=m.mapPoint(dx,dz);
  assert.equal(Math.sign(x-cx),h);assert.equal(Math.sign(y-cy),v);
}
get('realm').width=960;get('realm').height=648;
const beforeMap=G.phaseT;
get('rose').onclick();frames(30);
assert.equal(G.mode,"map");assert.equal(G.phaseT,beforeMap);
assert.ok(get('gateStatus').textContent.includes('E 100%'));
get('mapClose').onclick();assert.equal(G.mode,'playing');
get('mapOpen').onclick();assert.equal(G.mode,'map');get('mapClose').onclick();
console.log("PASS compass quadrants and map pause, gate readout and resume");
for(const wave of [3,8]){
  startRun(); G.wave=wave;
  const shot={x:hero.x+5,z:hero.z,tx:hero.x,tz:hero.z,dmg:10,kind:'spit',targetObj:hero};
  const spit=m.fireProjectile(shot);
  assert.ok(spit.hostile);
  m.updateProjectiles(1);
  assert.equal(hero.hp,110);
  const foe=spawnEnemy('grunt','E',{x:12,z:1});
  const hp=foe.hp;
  const arrow=m.fireProjectile({x:0,z:0,tx:foe.x,tz:foe.z,target:foe,dmg:60});
  assert.equal(arrow,spit);
  m.updateProjectiles(1);
  assert.equal(hero.hp,110,'Friendly shot inherited spitter damage target');
  assert.ok(foe.hp<hp);
  // A spitter fires at the old location. The king dodges it.
  m.fireProjectile(shot);
  hero.z+=3; m.updateProjectiles(1); assert.equal(hero.hp,110);
  spawnEnemy('brute','E',{x:-23,z:0});
  G.coins=486;
  for(let attempt=0;attempt<3;attempt++){
    const coins=G.coins;
    m.damageHero(999);m.damageHero(999);
    assert.equal(G.coins,coins-Math.floor(coins/2));
    assert.equal(hero.downT,5);
    for(let i=0;i<305;i++)m.updateHeroSquad(1/60);
    assert.ok(hero.shieldT>3.8 && hero.downT===0);
    assert.ok(Math.hypot(hero.x+23,hero.z)>5);
    assert.equal(hero.hp,120);
    m.damageHero(999);assert.equal(hero.hp,120);
    for(let i=0;i<240;i++)m.updateHeroSquad(1/60);
    m.damageHero(10);assert.equal(hero.hp,110);
  }
}
startRun();
for (let i=0;i<175;i++) m.fireProjectile({x:1,z:1,tx:3,tz:1,dmg:2});
assert.equal(new Set(m.projectiles).size,160);
assert.equal(m.projectiles.length,160);
m.updateProjectiles(1);
assert.equal(hero.hp,120);
assert.equal(m.projectiles.length,0);
console.log('PASS waves 3 and 8, projectile reuse, dodging and six respawns with shield expiry');
startRun();
G.questIdx=6;frames(2);
assert.equal(m.questGoal().id,'mine');
assert.equal(get('questPointer').hidden,false);
assert.equal(get('questDistance').textContent,'37 m');
assert.ok(Number.isFinite(parseFloat(get('questNeedle').style.transform.slice(7))));
hero.x=-33;hero.z=-32;frames(1);assert.equal(get('questPointer').hidden,true);
G.questIdx=7;frames(1);assert.equal(m.questGoal().x,52);
G.questIdx=8;frames(1);assert.equal(get('questPointer').hidden,true);
assert.ok(html.includes('Made by <strong>TJ SINGH</strong>'));
console.log('PASS quest guidance, arrival, objective change and creator credit');

get('playBtn').onclick();
assert.equal(m.guideStep,1);
m.updateWaveFlow(30);
get('callWave').onclick();
assert.equal(G.phaseT,14);
hero.x=-7;hero.z=6;frames(15);
assert.equal(m.guideStep,2);
assert.equal(G.coins,30);
hero.x=-19;hero.z=-7;frames(150);
assert.equal(m.guideStep,3);
assert.equal(window.__KH.squad().length,4);
assert.equal(pads()[0].paid,0);
get('guideDone').onclick();
frames(2);assert.ok(G.phaseT<14);
get('playBtn').onclick();assert.equal(m.guideStep,0);
get('tutorialBtn').onclick();assert.equal(m.guideStep,1);
get('guideDone').onclick();assert.equal(m.guideStep,0);
console.log('PASS guided play, protected funds, first hire, timer, replay and skip');
for(const gate of m.GATES){
  const cross=gate.axis==='x'?'z':'x';
  const hinges=[gate.doorL,gate.doorR].map(d=>d.getWorldPosition(d.position.clone()));
  console.log(gate.id,hinges.map(p=>p.toArray()));
  for(const h of hinges)assert.ok(Math.abs(h[gate.axis]-gate[gate.axis])<0.1);
  assert.ok(Math.abs(Math.abs(hinges[0][cross]-hinges[1][cross])-6)<0.1);
  hero.x=gate.x;hero.z=gate.z;m.updateGateDoors(1);
  assert.ok(gate.doorL.rotation.y>1.5 && gate.doorR.rotation.y< -1.5);
  hero.x=-16;hero.z=0;m.updateGateDoors(1);
  assert.ok(Math.abs(gate.doorL.rotation.y)<0.001);
  m.damageGate(gate,1e6,0,0);m.updateGateDoors(1);
  assert.ok(!gate.alive && gate.doorL.rotation.y>1.7);
}
m.completePad(pads().find(p=>p.id==='walls'));
assert.ok(m.GATES.every(g=>g.alive && g.hp===g.maxHp && !g.doorL.rotation.y && !g.doorR.rotation.y));
for(const p of pads())assert.ok(!m.colliders.some(c=>p.x>c.x0-.7&&p.x<c.x1+.7&&p.z>c.z0-.7&&p.z<c.z1+.7),p.id);
console.log('PASS gate alignment, opening, closure, destruction, repair and pad clearance');
startRun();frames(10);let x=hero.x;m.input.keys.d=true;frames(45);m.input.keys.d=false;assert.ok(hero.x>x);console.log('PASS movement');
m.pauseGame();assert.equal(G.mode,'paused');m.resumeGame();m.openUpgrades();assert.equal(G.mode,'upgrades');m.closeUpgrades();assert.equal(G.mode,'playing');console.log('PASS pause, resume, upgrades panel');
for(let id of ['towerNE','towerSE','frost','cannon','ballista']){let p=pads().find(p=>p.id===id);p.level=3;m.refreshTower(p)}
assert.ok(m.towers.length>=5);G.wave=4;m.startWave(true);assert.equal(G.wave,5);
for(let [i,type] of ['grunt','runner','shield','brute','spitter','shaman','golden','pusher','giant'].entries())spawnEnemy(type,'E',{x:19+i,z:2});
frames(240);assert.ok(enemies().every(e=>Number.isFinite(e.x+e.z+e.hp)));console.log('PASS wave 5, 5 towers and 9 enemy types over 240 frames',G.mode,enemies().length);
function names(root) {
  const set=new Set();
  root.traverse(o=>{if(o.isMesh)for(const mat of [o.material].flat())set.add(mat.name)});
  return set;
}
if(process.argv.includes('--strict-variants')){
  const tiers=['Wooden','Silver','Golden','Royal'];
  const group=tiers.map((tier,i)=>{
    const chest=window.__KH.spawnChest(i*5,0,tier.toLowerCase());
    m.applyChestRarity(chest,tier.toLowerCase());
    return chest;
  });
  group.forEach((c,i)=>assert.ok(names(c.mesh).has('Rarity'+tiers[i]),tiers[i]));
  for(const [i,key] of ['VariantA','VariantB','VariantC'].entries())
    assert.ok(names(m.villagers[i].mesh).has(key),key);
  console.log('PASS simultaneous chest tiers and villager tunics');
}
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
