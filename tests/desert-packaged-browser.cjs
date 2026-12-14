// No game hooks. Exercise the installed HTML with keyboard, mouse and real slot data.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const version=require('../package.json').version.split('.')[1];
const dir=path.resolve(process.env.BEN10_PACKAGE_STAGE||'/workspace/BEN10-DEMO-V'+version);
const out=path.resolve(__dirname,'../artifacts/v'+version);
fs.mkdirSync(out,{recursive:true});
const errors=[];
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(name==='/favicon.ico')return res.writeHead(204).end();
 const file=path.resolve(dir,name==='/'?'index.html':'.'+name);
 if(!file.startsWith(dir+'/')||!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
const key='ben10.omnitrix-fragmentado.saves.v1';
const checkpoint=kind=>({
 adventure:{story:'desert',mode:'desert',eternalsCleared:true,desertVisited:true},
 unlocks:{diamondhead:true},checkpoint:{phase:2,cleared:4,kind,x:3650,y:973,introSeen:true}
});
let browser;
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const base='http://127.0.0.1:'+server.address().port;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.route('**/*',route=>{
  const url=route.request().url();
  if(new URL(url).origin===base)return route.continue();
  errors.push('External request '+url.slice(0,80));return route.abort();
 });
 await p.addInitScript(({key,slots})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,slots}));
 },{key,slots:[null,checkpoint('alpha'),checkpoint('alpha-reward')]});
 await p.goto(base+'/',{timeout:90000});
 const choose=i=>require('./launch-save-slot.cjs')(p,i);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).slots,key);
 const press=k=>p.keyboard.press(k);
 const click=id=>p.locator('#'+id).click();
 const visible=id=>p.locator('#'+id).waitFor({state:'visible',timeout:12000});
 const exit=async()=>{await press('p');await click('gameSaveExit');await visible('mainMenu')};
 await choose(0);await press('Escape');
 await press('F1');await click('devPracticeDesert');
 await visible('desertSignal');
 assert.equal(await p.evaluate(()=>BlitzDesert.state.story),'desert');
 const initial=(await read())[0];
 await p.keyboard.down('d');
 await p.waitForFunction(()=>document.querySelector('#waveStatus').innerText.includes('RONDA'));
 await p.keyboard.up('d');
 await press('r');await press('1');await p.waitForTimeout(1500);
 await p.mouse.click(1030,500);
 await press('F1');await p.locator('.dev-travel-zone').nth(1).click();
 await p.locator('.dev-travel-point').first().click();
 await p.waitForFunction(()=>BlitzDesert.state.activeWorms>0);
 await press('F1');await p.locator('.dev-travel-zone').nth(2).click();
 await p.locator('.dev-travel-boss').click();await visible('desertBossHUD');
 assert.deepEqual((await read())[0],initial);
 await press('F1');await click('devTravelRestore');
 assert.equal(await p.evaluate(()=>BlitzDesert.state.story),'eternals');
 await exit();
 await choose(1);await visible('desertBossHUD');
 assert.equal(await p.evaluate(()=>BlitzDesert.bossAlive),true);
 await exit();
 await choose(2);await visible('desertBossHUD');
 assert.equal(await p.evaluate(()=>BlitzDesert.rewardReady),true);
 await p.keyboard.down('d');await visible('desertReward');await p.keyboard.up('d');
 await click('desertReturnHub');await visible('villainHub');
 assert.match(await p.locator('#desertRouteState').textContent(),/ADN recuperado/);
 await click('villainSaveExit');await visible('mainMenu');
 const slots=await read();
 assert.deepEqual(slots.map(s=>s.unlocks.blitzwolfer),[false,false,true]);
 assert.equal(slots[1].checkpoint.kind,'alpha');
 assert.equal(slots[2].adventure.alphaDefeated,true);
 assert.equal(slots[2].adventure.story,'hub');
 await choose(2);await click('chooseZombozo');
 await p.waitForFunction(()=>BlitzDesert.state.story==='circus');
 assert.equal(await p.locator('#desertBossHUD').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('Packaged desert: new slot, F1 practice, worm, boss, restore, pending DNA, hub and circus passed.');
})().catch(e=>{console.error(e,errors);process.exitCode=1}).finally(async()=>{
 await browser?.close();server.close();
});
