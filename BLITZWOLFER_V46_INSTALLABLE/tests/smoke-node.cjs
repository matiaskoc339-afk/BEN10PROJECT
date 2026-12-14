const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const elements={};
class Element{
 constructor(id=''){this.id=id;this.hidden=false;this.children=[];this.style={};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.textContent='';this.value='';this.onclick=null;this.handlers={}}
 set innerHTML(s){this._html=s;for(const m of s.matchAll(/id="([^"]+)"/g))if(!elements[m[1]])elements[m[1]]=new Element(m[1]);}
 get innerHTML(){return this._html||''}
 addEventListener(n,cb){this.handlers[n]=cb}
 querySelector(s){return new Element(s)}
 insertBefore(el,before){this.children.push(el);if(el.id)elements[el.id]=el}
 append(...children){this.children.push(...children)}
 focus(){}
 setAttribute(){}
}
for(const id of ['villainHub','routeHint','retryEncounter','watchShortcut','mirrorHUD','circusDialogue','zombozoRouteState'])elements[id]=new Element(id);
const grid=new Element('grid');grid.children.push(new Element('villain-future'));
const document={body:new Element('body'),getElementById(id){return elements[id]||null},createElement(){return new Element()},querySelector(s){return s==='#villainHub .villain-grid'?grid:new Element(s)},querySelectorAll(){return []},addEventListener(){}};
const enemy={enemies:[],projectiles:[],circus:false,time:0,nextId:0,spawn(role,tier,point){const e={...point,id:++this.nextId,role,tier,health:400,maxHealth:400,alive:true,spawnLeft:0,damage:14,mode:'idle',modeTime:0,animationTime:0,kind:'soldier'};this.enemies.push(e);return e},damage(){return {damage:10}},tickEnemy(){},reset(){this.enemies=[]},get living(){return this.enemies.filter(e=>e.alive)}};
const cmp={scale:1.25,offsetY:620,data:{chapters:[]},width:0,walkEnd:0,phaseIndex:0,exit:{},arena:null,move(p,dx,dy){return {x:p.x+dx,y:p.y+dy}},clampPoint(p){return p},spawn(){return {x:80,y:980}},laneAt(){return {top:900,bottom:1100}}};
const stats={health:50,energy:90,config:{maxEnergy:90,maxHealth:50},awardXP(){},setHealth(x){this.health=x},heal(){},damage(){this.health-=1;return 1}};
const campaignUI={campaignPhase:new Element(),campaignExitLabel:new Element(),campaignExitTitle:new Element(),campaignEnter:new Element(),campaignStatus:new Element()};
const stub=()=>{};const sandbox={console,Math,Date,Image:class{constructor(){this.complete=true;this.naturalWidth=1254;this.naturalHeight=1254;}set src(s){this._src=s}get src(){return this._src}},window:null,document,performance:{now:()=>1234},
 Ben10Campaign:{Level:class{}},Ben10Eternals:{},adventure:{story:'hub',hubOpen:true,eternalsCleared:true,alphaDefeated:false},
 player:{x:100,y:980,mode:'idle'},stats,state:{kills:0},progression:{comboLog:[]},
 campaign:cmp,props:[],enemyBattle:enemy,encounters:{data:null,circus:false,plan:[],complete:false,index:0,cleared:0,setPhase(i){this.plan=Array.from({length:i===2?4:6},(_,i)=>({index:i,waves:[[{role:'champion'}]]}));this.index=0;this.cleared=0;this.complete=false}},
 campaignUI,enemyUI:{boss:new Element(),status:new Element(),defeat:new Element()},campaignArt:{background:stub,ambient:stub},enemyArt:{effects:stub},
 campaignUnlocks:{has(){return false},blitzwolfer:false},kingEncounter:{rewardGranted:true},
 game:{focus:stub},keys:{clear:stub},pointer:{active:false},HUMAN:{radius:14},t:0,
 gameSaveCurrent:stub,kingGameTick:stub,kingCanExit:()=>true,enemyDraw:stub,enemyGameTick:stub,enemyRetry:stub,enemyShowRoute:stub,enemySyncUI:stub,enemyPlayerHit:()=>true,enemyBanner:stub,
 adventureUseData:stub,adventureSnapshot:()=>({story:'hub'}),adventureRestore:stub,adventureResumeCheckpoint:stub,
 adventureHideHub(){sandbox.adventure.hubOpen=false},returnToBen:stub,
 campaignSetPhase(i){cmp.phaseIndex=i;const p=cmp.data.chapters[i];cmp.width=(p.end-p.x)*cmp.scale;cmp.walkEnd=cmp.width;sandbox.encounters.setPhase(i)},
 campaignEnter:stub,campaignUpdateUI:stub,campaignCanEnter:()=>true,campaignMovePlayer:stub,
 refreshCampaignAlienLocks:stub,evolutionSave:stub,selectSlot:stub,syncHud:stub,campaignCamera:stub,campaignResetEffects:stub,
 enemyBattleHit:stub,audioPlay:stub,ctx:{save:stub,restore:stub,beginPath:stub,ellipse:stub,fill:stub,stroke:stub,drawImage:stub,moveTo:stub,lineTo:stub,translate:stub,scale:stub,arc:stub,bezierCurveTo:stub,closePath:stub},
};sandbox.window=sandbox;sandbox.globalThis=sandbox;sandbox.addEventListener=stub;
const context=vm.createContext(sandbox);
const gameFile=path.resolve(__dirname,'../desierto-blitz/desierto.js');vm.runInContext(fs.readFileSync(gameFile,'utf8'),context,{filename:gameFile});
assert.ok(sandbox.BlitzDesert,'El addon se inicia');
assert.equal(sandbox.BlitzDesert.level.chapters.length,3);
assert.deepEqual(Array.from(sandbox.BlitzDesert.level.chapters.map((ch,i)=>sandbox.BlitzDesert.level.rooms.filter(r=>r.chapter===ch.id).length)),[12,10,6]);
assert.ok(elements.chooseDesert,'El selector recibe su tarjeta');
assert.equal(sandbox.BlitzDesert.enter(),true,'Entrar en el nuevo mundo');
assert.equal(sandbox.adventure.story,'desert');
assert.equal(sandbox.campaign.phaseIndex,0);
sandbox.campaignSetPhase(1);for(let i=0;i<46;i++)sandbox.BlitzDesert.debug.wormUpdate(.1);
assert.equal(sandbox.BlitzDesert.state.phase,1);
assert.ok(sandbox.BlitzDesert.state.activeWorms>=1,'Aparece el gusano en el desierto');
sandbox.campaignSetPhase(2);sandbox.BlitzDesert.debug.wormUpdate(10);
assert.equal(sandbox.BlitzDesert.state.activeWorms,0,'No aparece en la cueva');
sandbox.BlitzDesert.debug.alphaStart();const boss=sandbox.BlitzDesert.debug&&sandbox.enemyBattle.enemies.find(e=>e.alpha);
assert.ok(boss&&boss.health===1600,'Aparece el jefe completo');
sandbox.enemyBattle.damage(boss,800,{});assert.equal(boss.phase,2,'Fase 2 por daño');
sandbox.enemyBattle.damage(boss,800,{});assert.equal(boss.phase,3,'Fase 3 por daño');
sandbox.enemyBattle.damage(boss,9999,{});assert.equal(boss.alive,false);
console.log('OK: selector, 3 zonas, 28 habitaciones, gusano restringido, jefe 3 fases y derrota');
