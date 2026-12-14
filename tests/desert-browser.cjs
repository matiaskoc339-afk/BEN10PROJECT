// Actual campaign closure and artwork. Only the deterministic clock, positioning
// and accelerated wave clears below are injected into the test response.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(__dirname,'..');
const out = path.join(root,'artifacts/v'+require('../package.json').version.split('.')[1]);
fs.mkdirSync(out,{recursive:true});
const report = {errors:[],missing:[],phases:[],sectors:[]};
const html = fs.readFileSync(root+'/index.html','utf8');
const at = html.lastIndexOf('\n})();');
assert.ok(at > html.indexOf('// DESERT_END'));
const hook = `
const stepUpdate = update;
update = () => {};
function advance(seconds) {
 for(let i=0;i<Math.ceil(seconds*60);++i) stepUpdate(1/60);
 campaignCamera(0,true);
 render(0);
}
window.desertTest = {
 advance, load:gameLoadSlot,
 status(){
  const boss=enemyBattle.enemies.find(e=>e.alpha);
  return {...BlitzDesert.state,form:stats.form?.id,unlocked:campaignAlienUnlocked('blitzwolfer'),
   hp:stats.health,bossHP:boss?.health,cleared:encounters.cleared,complete:encounters.complete,
   slots:Ben10SaveBank.snapshot().map(s=>s&&[s.checkpoint?.kind,s.unlocks.blitzwolfer])};
 },
 patrol(){
  player.x=encounters.plan[0].trigger+1;
  advance(1.6);
  return enemyBattle.living.map(e=>e.robotType);
 },
 clearSector(){
  const counts={encounters:encounters.plan.length,waves:0,robots:0};
  for(const entry of encounters.plan)counts.waves+=entry.waves.length;
  stats.invulnerable=true;
  for(let i=0;!encounters.complete&&i<2000;i++){
   if(!encounters.current)player.x=encounters.plan[encounters.index].trigger+1;
   encounters.update(.29,player,enemyBattle,campaign);
   for(const robot of enemyBattle.living){
    if(!robot.robot||robot.alpha)throw Error('Unexpected actor before Alpha');
    counts.robots++;
    damageDummy(robot,99999,true);
   }
  }
  if(!encounters.complete||BlitzDesert.bossAlive)throw Error('Bad gate at '+campaign.phaseIndex);
  stats.invulnerable=false;
  Object.assign(player,{x:campaign.exit.x-60,y:campaign.exit.y,mode:'idle'});
  advance(.05);
  return counts;
 },
 die(){enemyInvulUntil=0;enemyPlayerHit({damage:9999,dir:{x:-1,y:0}});advance(.05)},
 faceBoss(){
  const b=enemyBattle.living.find(e=>e.alpha);
  Object.assign(player,{x:b.x-60,y:b.y,dir:'right',faceX:1,faceY:0});
  campaignCamera(0,true);
  return {x:(b.x-cam.x)*cam.zoom/dpr+campaignView.x/dpr,y:(b.y-cam.y-40)*cam.zoom/dpr+campaignView.y/dpr};
 },
 hit(n){
  const b=enemyBattle.living.find(e=>e.alpha);
  player.x=campaign.arena.left+55;
  damageDummy(b,n,true,{attackScale:1});
  advance(.1);
  return b.phase;
 },
 approach(){
  const b=enemyBattle.enemies.find(e=>e.alpha);
  Object.assign(player,{x:b.x-82,y:b.y});
  advance(.05);
 }
};
`;
const inspected=html.slice(0,at)+hook+html.slice(at);
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(name==='/favicon.ico')return res.writeHead(204).end();
 if(name==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(inspected);
 const file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+'/')||!fs.existsSync(file))return res.writeHead(404).end();
 fs.createReadStream(file).pipe(res);
});
let browser;
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)});
 p.on('response',r=>{if(r.status()>=400)report.missing.push(r.url())});
 await p.addInitScript(()=>{
  const key='ben10.omnitrix-fragmentado.saves.v1';
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,slots:[
   {adventure:{story:'hub',eternalsCleared:true},checkpoint:{kind:'selection',introSeen:true},unlocks:{diamondhead:true}},
   {adventure:{story:'eternals'},checkpoint:{kind:'travel',introSeen:true}},null]}));
 });
 const state=()=>p.evaluate(()=>desertTest.status());
 const step=seconds=>p.evaluate(t=>desertTest.advance(t),seconds);
 const shot=async name=>{await p.waitForTimeout(450);await step(0);await p.screenshot({path:out+'/desert-'+name+'.png'})};
 const open=async()=>{await p.waitForFunction(()=>window.Ben10MainMenu?.state.ready,null,{timeout:90000});await p.locator('[data-save-slot="0"]').click()};
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{timeout:90000});
 await open();
 await p.locator('#chooseZombozo').focus();
 await p.keyboard.press('Tab');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'chooseDesert');
 await shot('hub');
 await p.keyboard.press('Enter');
 assert.equal((await state()).story,'desert');
 await p.keyboard.press('F1');
 await p.locator('.dev-travel-zone').nth(2).click();
 await p.locator('.dev-travel-boss').click();
 await step(.2);
 assert.equal((await state()).bossHP,1600);
 assert.deepEqual((await state()).slots[0],['travel',false]);
 await p.keyboard.press('F1');
 await p.locator('#devTravelRestore').click();
 assert.equal((await state()).phase,0);
 assert.equal(await p.evaluate(()=>Ben10DevTravel.testing),false);
 assert.deepEqual(await p.evaluate(()=>desertTest.patrol()),['melee','melee','ranged']);
 await shot('pueblo');
 for(let i=0;i<3;i++){
  assert.equal((await state()).phase,i);
  if(i===1){
   await step(4.9);
   assert.ok((await state()).activeWorms>0);
   await shot('dunas');
  }
  const counts=await p.evaluate(()=>desertTest.clearSector());
  report.sectors.push(counts);
  assert.equal(counts.encounters,[6,6,4][i]);
  assert.equal(counts.waves,[9,11,8][i]);
  if(i<2)await p.keyboard.press(i===0?'e':'Enter');
 }
 assert.equal((await state()).activeWorms,0);
 assert.equal((await state()).bossHP,1600);
 await p.evaluate(()=>desertTest.die());
 await p.locator('#retryEncounter').click();
 await step(.12);
 assert.equal((await state()).hp,50);
 assert.equal((await state()).bossHP,1600);
 assert.equal((await state()).cleared,4);
 await shot('alfa');
 const aim=await p.evaluate(()=>desertTest.faceBoss());
 await p.mouse.click(aim.x,aim.y);
 await step(.5);
 assert.ok((await state()).bossHP<1600,'real mouse attack hits Alpha');
 report.phases.push((await state()).bossPhase);
 for(const n of [800,800])report.phases.push(await p.evaluate(n=>desertTest.hit(n),n));
 assert.deepEqual(report.phases,[1,2,3]);
 await step(2.58);
 await shot('furia');
 await p.evaluate(()=>desertTest.hit(9999));
 assert.deepEqual((await state()).slots[0],['alpha-reward',false]);
 await p.reload({timeout:90000});
 await open();
 assert.equal((await state()).bossHP,0);
 await p.evaluate(()=>desertTest.approach());
 await p.keyboard.down('d');await step(.3);await p.keyboard.up('d');
 assert.deepEqual((await state()).slots[0],['alpha-victory',true]);
 await shot('adn');
 await p.locator('#desertTryWolf').click();
 await step(1.5);
 assert.equal((await state()).form,'blitzwolfer');
 await shot('lobo');
 await p.evaluate(()=>desertTest.load(1));
 assert.equal((await state()).unlocked,false);
 await p.keyboard.press('F1');
 await p.locator('#devPracticeDesert').click();
 assert.equal((await state()).story,'desert');
 await p.keyboard.press('F1');
 await p.locator('#devTravelRestore').click();
 assert.equal((await state()).story,'eternals');
 assert.equal((await state()).unlocked,false);
 await p.evaluate(()=>desertTest.load(0));
 assert.equal((await state()).unlocked,true);
 assert.equal((await state()).alphaDefeated,true);
 assert.equal((await state()).bossHP,undefined);
 assert.deepEqual(report.errors,[]);
 assert.deepEqual(report.missing,[]);
 report.persistentDNA=report.passed=true;
 console.log('Desert campaign, retry, pending reward, transformation and slot isolation passed',report);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
 fs.writeFileSync(out+'/desert-review.json',JSON.stringify(report,null,2));
 await browser?.close();server.close();
});
