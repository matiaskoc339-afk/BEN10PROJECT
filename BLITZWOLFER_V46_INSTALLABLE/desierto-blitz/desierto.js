/* BEN 10: Omnitrix Fragmentado · Mundo 3: Aullido del desierto
 * Integración aditiva sobre V44: conserva combate, Omnitrix, menú y ranuras.
 * Los dibujos proceden de las hojas entregadas por el autor.
 */
(()=>{
'use strict';
if(!window.Ben10Campaign||!window.Ben10Eternals||typeof adventure==='undefined'||typeof enemyBattle==='undefined'){
 console.error('[Mundo del Alfa] Requiere la demo V44 previamente cargada.');return;
}
const ROOT='BLITZWOLFER_V46_INSTALLABLE/desierto-blitz/';
const paths={
 town:['town-1','town-2','town-3','town-4'],
 desert:['desert-1','desert-2','desert-3'],
 cave:['cave-1','cave-2','cave-3']
};
const images=new Map();
function load(file){if(!images.has(file)){const im=new Image();im.decoding='async';im.src=ROOT+'assets/'+file+'.webp';images.set(file,im)}return images.get(file)}
// Carga diferida: no decodificar 30 hojas grandes en el menú de inicio.
load('portrait');
function prefetchZone(i){for(const name of mapLists[i]||[])load(name);if(i===1)load('worm');if(i===2){for(let n=0;n<6;n++)load('alpha-'+n)}}
const zoneNames=['PUEBLO FRONTERIZO','MAR DE DUNAS','CUEVA DEL ALFA'];
const mapLists=[paths.town,paths.desert,paths.cave];
const areaWidth=1080,oneHeight=360;
const zones=['town','desert','cave'];
function buildWorld(){
 let beginning=0,index=0;
 const chapters=[],rooms=[],props={};
 zones.forEach((zone,p)=>{
   const maps=paths[zone],id=zone,chapterX=beginning;
   chapters.push({id,name:zoneNames[p],subtitle:'El rastro del Blitzwolfer Alfa',x:beginning,end:beginning+maps.length*areaWidth,entry:p===0?'Salir del pueblo':p===1?'Entrar a la cueva':'Volver al selector',segments:[],color:['#e6ad70','#d9ad64','#af9ddf'][p]});
   props[id]={static:[],animations:[]};
   // El director existente de la V44 usa habitaciones 0,2,4...11 / 0...9 / 0...5.
   // Se conserva su contrato para que cada zona tenga oleadas y puertas funcionales.
   const counts=[12,10,6],labels=[['Plaza del pueblo','Calles de arena','Último comercio','Salida hacia las dunas'],['Primeras dunas','Arco de piedra','Sendero de la cueva'],['Galería olvidada','Grietas del Alfa','La guarida del Alfa']];
   const count=counts[p],slice=maps.length*areaWidth/count;
   for(let i=0;i<count;i++)rooms.push({index:index++,chapter:id,name:labels[p][Math.min(labels[p].length-1,Math.floor(i/count*labels[p].length))],x:chapterX+i*slice,width:slice,floorY:230,walkTop:234,walkBottom:342,elevation:0,props:[],ambient:[]});
   beginning+=maps.length*areaWidth+128;
 });
 return {story:'desert',version:47,height:360,width:beginning-128,sceneWidth:640,connectorWidth:0,chapters,rooms,props};
}
const level=buildWorld();
const wolf={boss:null,rewardReady:false,rewardVisible:false,stun:0};
const worms=[];let wormClock=5.3,desertTime=0;
const selectors={};
const messages=[
 ['SEÑAL INTERCEPTADA · VILGAX','«Rastreen al Alfa hasta la cueva. Que no escape».'],
 ['BEN · MAR DE DUNAS','¡Estas marcas son de garras! Los robots que volvieron siguen luchando.'],
 ['TRANSMISIÓN DAÑADA · UNIDAD 09','«Blindaje roto. Objetivo acorralado. Repito, el Alfa sigue…»']
];
let signalTime=0;
function signal(title,text){
 selectors.signal.querySelector('strong').textContent=title;
 selectors.signal.querySelector('span').textContent=text;
 selectors.signal.hidden=false;
 signalTime=5;
}
function clearOverlays(){
 wolf.stun=0;
 wolf.rewardVisible=false;
 signalTime=0;
 selectors.signal.hidden=selectors.reward.hidden=selectors.stun.hidden=selectors.hud.hidden=true;
}

function ensureUI(){
 if(document.getElementById('desertBossHUD'))return;
 const div=document.createElement('div');div.innerHTML=`
 <aside id="desertSignal" role="status" hidden><strong></strong><span></span></aside>
 <div id="desertBossHUD" hidden role="status" aria-live="polite"><div class="desert-boss-head"><span>GUARDIÁN DE LA CUEVA</span><strong>BLITZWOLFER ALFA</strong><em id="desertBossPhase">FASE 1 / 3</em></div><div class="desert-boss-track"><i id="desertBossLife"></i></div><small id="desertBossNotice">Rodea y embiste</small></div>
 <div id="desertStun" hidden>¡ATURDIDO POR EL AULLIDO!</div>
 <div id="desertReward" hidden role="dialog" aria-modal="true" aria-labelledby="desertRewardTitle"><div class="desert-reward-shell"><img src="${ROOT}assets/portrait.webp" alt="Blitzwolfer Alfa"><div><span>OMNITRIX · ADN RECUPERADO</span><h2 id="desertRewardTitle">¡BLITZWOLFER DESBLOQUEADO!</h2><p>El Alfa ha caído. Su ADN ha sido escaneado y añadido al Omnitrix.</p><button id="desertTryWolf" type="button">Probar a Blitzwolfer</button><button id="desertReturnHub" type="button">Elegir siguiente rival</button></div></div></div>`;
 document.body.append(...Array.from(div.children));
 selectors.signal=document.getElementById('desertSignal');
 selectors.hud=document.getElementById('desertBossHUD');selectors.phase=document.getElementById('desertBossPhase');selectors.life=document.getElementById('desertBossLife');selectors.notice=document.getElementById('desertBossNotice');selectors.stun=document.getElementById('desertStun');selectors.reward=document.getElementById('desertReward');
 document.getElementById('desertReturnHub').addEventListener('click',()=>closeReward(false));
 document.getElementById('desertTryWolf').addEventListener('click',()=>closeReward(true));
 const grid=document.querySelector('#villainHub .villain-grid');if(!grid)return;
 const button=document.createElement('button');button.id='chooseDesert';button.type='button';button.className='villain-card desert-villain-card';
 button.innerHTML=`<img src="${ROOT}assets/portrait.webp" alt="Blitzwolfer Alfa, guardián de la cueva"><span>EL DESIERTO DEL AULLIDO</span><strong>BLITZWOLFER ALFA</strong><small id="desertRouteState">Pueblo · Dunas · Cueva</small><b>ENTRAR AL NIVEL →</b>`;
 const placeholder=grid.querySelector('.villain-future');grid.insertBefore(button,placeholder);
 button.addEventListener('click',desertChoose);
 document.getElementById('desertRouteState').textContent=adventure.alphaDefeated?'ADN recuperado · Exploración libre':'Pueblo · Desierto · Cueva';
}
function isDesert(){return adventure.story==='desert'}
function desertUseData(){
 campaign.data=level;encounters.data=level;enemyBattle.circus=false;encounters.circus=false;encounters.entrance=false;
 document.body.classList.remove('circus-active');document.body.classList.add('desert-active');
}
const previousUseData=adventureUseData;
adventureUseData=function(){if(isDesert())desertUseData();else{document.body.classList.remove('desert-active');previousUseData()}};
const previousSnapshot=adventureSnapshot;
adventureSnapshot=function(){return {...previousSnapshot(),alphaDefeated:!!adventure.alphaDefeated,desertVisited:!!adventure.desertVisited}};
const previousRestore=adventureRestore;
adventureRestore=function(record){clearOverlays();previousRestore(record);adventure.alphaDefeated=!!record.adventure?.alphaDefeated;adventure.desertVisited=!!record.adventure?.desertVisited;wolf.rewardReady=false;wolf.boss=null;wormClock=5.3;worms.length=0;ensureUI();if(document.getElementById('desertRouteState'))document.getElementById('desertRouteState').textContent=adventure.alphaDefeated?'ADN recuperado · Exploración libre':'Pueblo · Desierto · Cueva'};

function desertChoose(){
 if(!adventure.eternalsCleared&&!kingEncounter.rewardGranted)return false;
 adventureHideHub();returnToBen();adventure.story='desert';adventure.mode='desert';adventure.desertVisited=true;
 wolf.boss=null;wolf.rewardReady=false;wormClock=4.5;worms.length=0;
 desertUseData();campaignSetPhase(0);signal(...messages[0]);
 enemyBanner('EL DESIERTO DEL AULLIDO','SIGUE EL RASTRO HACIA LA GUARIDA DEL ALFA',3,'signal');gameSaveCurrent();return true;
}
const previousSetPhase=campaignSetPhase;
campaignSetPhase=function(i,initial){
 if(isDesert()){wolf.boss=null;wolf.rewardReady=false;wolf.stun=0;worms.length=0;wormClock=4.3;}
 clearOverlays();
 const res=previousSetPhase(i,initial);
 if(isDesert()){prefetchZone(i);

  campaign.exit={x:campaign.width-(i===2?108:145)*campaign.scale,y:campaign.offsetY+285*campaign.scale,range:100*campaign.scale};
  campaign.walkEnd=campaign.width-20*campaign.scale;
  // Conservar índices y oleadas de las partidas, limitando el fuego cruzado.
  for(const encounter of encounters.plan){
   for(const wave of encounter.waves){
    const cap=i===0?3:4;
    if(wave.length>cap)wave.splice(cap-1,wave.length-cap);
    if(i===2&&wave[0]?.role==='champion')wave[0]={role:'melee',tier:'crystal'};
    // Máximo un reparador por grupo.
    let support=false;
    for(const unit of wave)if(unit.role==='support'){
     if(support)unit.role='melee';
     support=true;
    }
   }
  }
  campaignUpdateUI();
 }
 return res;
};
const previousEnter=campaignEnter;
campaignEnter=function(){
 if(!isDesert())return previousEnter();
 if(adventure.hubOpen||!campaignExitReady||!campaignCanEnter())return false;
 if(campaign.phaseIndex<2){const next=campaign.phaseIndex+1;campaignSetPhase(next);signal(...messages[next]);enemyBanner(next===1?'MAR DE DUNAS':'LA CUEVA DEL ALFA',next===1?'LOS GUSANOS PERCIBEN CADA PASO':'ALGO SE MUEVE EN LA OSCURIDAD',2.7,'signal');gameSaveCurrent();return true}
 if(!adventure.alphaDefeated)return false;
 adventureShowHub();return true;
};
const previousKingTick=kingGameTick;
kingGameTick=function(dt){if(isDesert())return;return previousKingTick(dt)};
const previousKingExit=kingCanExit;
kingCanExit=function(){if(isDesert())return campaign.phaseIndex!==2||!!adventure.alphaDefeated;return previousKingExit()};
const previousBackground=campaignArt.background.bind(campaignArt);
campaignArt.background=function(c,l,view){
 if(!isDesert())return previousBackground(c,l,view);
 const list=mapLists[l.phaseIndex],span=areaWidth*l.scale;
 c.save();c.fillStyle=['#e1ad6f','#ce975c','#3d344f'][l.phaseIndex];c.fillRect(0,l.offsetY,l.width,oneHeight*l.scale);
 for(let k=0;k<list.length;k++){
  const x=k*span,im=load(list[k]);if(view&&((x+span<view.left-180)||(x>view.right+180)))continue;
  if(im.complete&&im.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(im,x,l.offsetY,span+2,oneHeight*l.scale);}
 }
 c.restore();
};
const previousAmbient=campaignArt.ambient.bind(campaignArt);
campaignArt.ambient=function(c,l,time,view){
 if(!isDesert())return previousAmbient(c,l,time,view);
 if(l.phaseIndex===1){c.save();c.fillStyle='#edc17d';for(let n=0;n<18;n++){const sx=((n*191+time*18*(n%2?1:-1))%(l.width+100)+l.width+100)%(l.width+100);const sy=l.offsetY+(235+n%9*11)*l.scale;c.globalAlpha=.12+.10*Math.sin(time*2+n);c.fillRect(sx,sy,6+n%4*4,1)}c.restore()}
};
const oldSpawn=enemyBattle.spawn.bind(enemyBattle);
enemyBattle.spawn=function(role,tier,point,progress,boss){
 const e=oldSpawn(role,tier,point,progress,boss);
 if(e&&isDesert()){
  e.robot=true;e.robotType=role==='ranged'?'ranged':role==='support'||role==='defender'||role==='champion'?'hybrid':'melee';
  e.robotTier=role==='champion'?(campaign.phaseIndex===0?'elite':'crystal'):tier==='crystal'?'crystal':tier==='elite'?'elite':'recruit';e.name='Unidad de Vilgax';
  // Los modelos más antiguos son más grandes y tienen mayores reservas.
  e.bodyHeight=e.robotTier==='recruit'?83:e.robotTier==='elite'?107:131;
  e.robotFireClock=1.5+e.id%4*.3;
  if(role==='champion'){
   e.robotType='hybrid';e.bodyHeight=150;
   e.health=e.maxHealth=campaign.phaseIndex===0?330:480;
  }
  e.spriteId='robot'; // El renderizador común dibuja el rayo en vez de una flecha.
  e.damage=Math.max(1,Math.round(e.damage*.85));
 }
 return e;
};
const oldDamage=enemyBattle.damage.bind(enemyBattle);
enemyBattle.damage=function(e,amount,opts){if(e?.alpha)return damageAlpha(e,amount,opts);return oldDamage(e,amount,opts)};
const oldTickEnemy=enemyBattle.tickEnemy.bind(enemyBattle);
enemyBattle.tickEnemy=function(e,dt,playerRef,worldRef){
 if(e.alpha)return tickAlpha(e,dt,playerRef,worldRef);
 oldTickEnemy(e,dt,playerRef,worldRef);
 if(!isDesert()||!e.robot||!e.alive||e.spawnLeft>0||e.role==='ranged'||worldRef.captured===e||e.skillHidden||e.skillLift>1)return;
 if(e.robotType==='hybrid'&&e.robotFireClock!==undefined&&!e.support&&!e.stunTime){
  e.robotFireClock-=dt;const dx=playerRef.x-e.x,dy=playerRef.y-e.y,d=Math.hypot(dx,dy*1.6);
  if(e.robotFireClock<=0&&d>100&&d<305&&!e.attack){
   const u=Math.hypot(dx,dy)||1;enemyBattle.projectiles.push({x:e.x,y:e.y-7,origin:{x:e.x,y:e.y},dx:dx/u,dy:dy/u,speed:350,life:1.3,damage:Math.round(e.damage*.8),owner:e,kind:'bolt'});
   e.robotFireClock=e.robotTier==='crystal'?2.1:2.8;
  }
 }
};
const oldEnemyDraw=enemyDraw;
enemyDraw=function(e,options){if(isDesert()&&e.alpha)return drawAlpha(ctx,e);if(isDesert()&&e.robot)return drawRobot(ctx,e);return oldEnemyDraw(e,options)};
function drawSprite(c,img,frame,row,x,y,size,flip=false,cols=6,rows=6){
 if(!img.complete||!img.naturalWidth)return;
 const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.imageSmoothingEnabled=true;
 c.drawImage(img,((frame%cols)+cols)%cols*sw,Math.max(0,Math.min(rows-1,row))*sh,sw,sh,-size*.5,-size*.9,size,size);c.restore();
}
function drawRobot(c,e){
 const ids={melee:0,ranged:3,hybrid:6},tiers={recruit:0,elite:1,crystal:2},img=load('robot-'+(ids[e.robotType]+tiers[e.robotTier]));
 const size=(e.role==='champion'?190:e.robotTier==='recruit'?119:e.robotTier==='elite'?148:171)*campaign.scale/1.25;
 c.save();c.fillStyle='#08060455';c.beginPath();c.ellipse(e.x,e.y,22*(size/140),6*(size/140),0,0,Math.PI*2);c.fill();
 const phase=e.alive?(e.mode==='hurt'?3:e.mode==='attack'||e.mode==='secondary'?2:e.mode==='walk'?1:0):5;
 const frame=Math.floor((e.animationTime||e.modeTime||0)*8)%6;
 drawSprite(c,img,frame,phase,e.x,e.y,size,e.facing==='right');
 if(e.hit>0){c.globalAlpha=Math.min(.38,e.hit);c.fillStyle='#ffc879';c.beginPath();c.arc(e.x,e.y-size*.55,14,0,Math.PI*2);c.fill()}
 if(e.alive&&e.robotType==='hybrid'&&e.robotFireClock<=.5&&!e.attack&&!e.support){
  c.fillStyle='#fff0bc';c.shadowColor='#ff6222';c.shadowBlur=9;c.beginPath();
  c.arc(e.x,e.y-size*.55,5,0,Math.PI*2);c.fill();c.shadowBlur=0;
 }
 if(e.alive&&e.health<e.maxHealth&&e.kind!=='miniboss'){
  const top=e.y-size*.9;
  c.fillStyle='#120d12dd';c.fillRect(e.x-24,top,48,6);
  c.fillStyle=e.robotTier==='crystal'?'#fb8662':'#ffd485';
  c.fillRect(e.x-23,top+1,46*e.health/e.maxHealth,4);
 }
 if(e.robotTier==='crystal'){
   // Deterioro visible en las placas de las unidades veteranas.
   c.strokeStyle='rgba(236,188,137,.72)';c.lineWidth=2.6;c.beginPath();
   c.moveTo(e.x-16,e.y-size*.61);c.lineTo(e.x+3,e.y-size*.47);
   c.moveTo(e.x-4,e.y-size*.65);c.lineTo(e.x+13,e.y-size*.51);c.stroke();
 }
 c.restore();
}
function drawAlpha(c,e){
 const state=e.alphaMotion||'idle',modes={idle:[0,0],circle:[3,0],windup:[4,1],dash:[4,2],howl:[5,1],pounce:[1,3],stagger:[2,1],down:[2,5]};
 const [sheet,row]=modes[state]||modes.idle,img=load('alpha-'+sheet),size=230*campaign.scale/1.25;
 c.save();c.fillStyle='#0008';c.beginPath();c.ellipse(e.x,e.y,57,12,0,0,Math.PI*2);c.fill();
 drawSprite(c,img,Math.floor((e.animationTime||0)*9)%6,row,e.x,e.y,size,e.facing==='right');
 if(e.alive&&state==='windup'){
  // Marcar el área peligrosa antes del contacto, en coordenadas de suelo.
  c.save();c.fillStyle='#ff95332b';c.strokeStyle='#ffdd8e';c.lineWidth=2;
  const angle=Math.atan2(e.target.y-e.y,e.target.x-e.x);
  c.beginPath();
  if(e.action==='howl'){
   c.moveTo(e.x,e.y);c.arc(e.x,e.y,285,angle-Math.acos(.55),angle+Math.acos(.55));c.closePath();
  }else if(e.action==='pounce'){
   c.ellipse(e.target.x,e.target.y,55,37,0,0,2*Math.PI);
  }else{
   const length=(e.phase===3?750:585)*.62;
   c.translate(e.x,e.y);c.rotate(angle);
   c.rect(0,-35,length,70);
  }
  c.fill();c.stroke();c.restore();
 }
 if(e.phase>=2&&e.alphaMotion==='howl'){for(let j=0;j<3;j++){const rad=35+((e.modeTime*180+j*68)%235);c.beginPath();c.arc(e.x,e.y-90,rad,.1*Math.PI,.9*Math.PI);c.lineWidth=3;c.strokeStyle=`rgba(205,178,255,${Math.max(0,.48-rad/560)})`;c.stroke()}}
 if(e.phase===3){c.globalAlpha=.14;c.strokeStyle='#ff7d90';c.lineWidth=3;c.beginPath();c.ellipse(e.x,e.y-75,78+5*Math.sin(t*6),88,0,0,Math.PI*2);c.stroke()}
 if(wolf.rewardReady)drawAlphaCrystal(c,e.x,e.y-65,timeVisual())
 c.restore();
}
const oldEnemyEffects=enemyArt.effects.bind(enemyArt);
enemyArt.effects=function(c,b,time){oldEnemyEffects(c,b,time);if(isDesert()){
 if(wolf.boss&&!wolf.boss.alive&&wolf.rewardReady&&!enemyBattle.enemies.includes(wolf.boss))drawAlphaCrystal(c,wolf.boss.x,wolf.boss.y-65,time);
 drawDesertEffects(c,time);
}};
function timeVisual(){return typeof t==='number'?t:performance.now()/1000}
function drawAlphaCrystal(c,x,y,time){
 c.save();c.translate(x,y);c.shadowColor='#a1fc4a';c.shadowBlur=18;c.fillStyle='#85f43c';
 const size=20+2*Math.sin(time*5);
 c.beginPath();c.moveTo(0,-size);c.lineTo(size*.7,0);c.lineTo(0,size);c.lineTo(-size*.7,0);c.closePath();c.fill();
 c.strokeStyle='#e8ffab';c.lineWidth=2;c.beginPath();c.moveTo(-6,-9);c.bezierCurveTo(7,-7,-8,7,7,9);c.stroke();
 c.restore();
}
function drawDesertEffects(c,time){
 if(campaign.phaseIndex!==1)return;
 const im=load('worm');c.save();
 for(const w of worms){
  const progress=w.age/w.total,frame=Math.min(23,Math.floor(progress*23)),row=Math.floor(frame/6),col=frame%6;
  if(!w.hit){
   c.fillStyle='rgba(126,36,13,.34)';c.strokeStyle='#ffe7a4';c.lineWidth=2;
   c.beginPath();c.ellipse(w.x,w.y,65,65/1.6,0,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#ffb342';c.beginPath();c.ellipse(w.x,w.y,65*w.age/.7,40*w.age/.7,0,0,Math.PI*2);c.fill();
  }
  if(progress>.18&&progress<.92&&im.complete&&im.naturalWidth){
   c.globalAlpha=Math.min(1,(progress-.18)*8,(.92-progress)*11);
   drawSprite(c,im,col,row,w.x,w.y,175*campaign.scale/1.25,false,6,4);c.globalAlpha=1;
  }
  c.strokeStyle=`rgba(255,225,165,${Math.max(0,.48-progress*.45)})`;c.lineWidth=2;c.beginPath();c.ellipse(w.x,w.y,28+progress*65,9+progress*25,0,0,Math.PI*2);c.stroke();
 }
 c.restore();
}
function wormUpdate(dt){
 if(campaign.phaseIndex!==1||!isDesert()){worms.length=0;return}
 wormClock-=dt;desertTime+=dt;
 if(wormClock<=0&&stats.health>0&&!adventure.hubOpen){
  const ahead=(Math.random()-.5)*110;const site=campaign.clampPoint({x:player.x+ahead,y:player.y+(Math.random()-.5)*38},12,props);
  if(site)worms.push({x:site.x,y:site.y,age:0,total:1.5,hit:false});
  wormClock=4.1+Math.random()*2.7;audioSafe('ground.land',site);
 }
 for(const w of worms){
  w.age+=dt;
  if(!w.hit&&w.age>=.70){w.hit=true;if(Math.hypot(player.x-w.x,(player.y-w.y)*1.6)<65){const dx=player.x-w.x,dy=player.y-w.y,n=Math.hypot(dx,dy)||1;enemyPlayerHit({enemy:null,damage:8,dir:{x:dx/n,y:dy/n}})}}
 }
 for(let i=worms.length-1;i>=0;i--)if(worms[i].age>=worms[i].total)worms.splice(i,1);
}
function alphaStart(fromSave=false,pending=false){
 if(wolf.boss||adventure.alphaDefeated)return;
 signalTime=0;selectors.signal.hidden=true;
 document.getElementById('routeHint').hidden=true;
 if(typeof enemyRouteLeft!=='undefined')enemyRouteLeft=0;
 const end=campaign.width-115*campaign.scale,point=campaign.clampPoint({x:end,y:campaign.offsetY+282*campaign.scale},27,props)||campaign.spawn(26);
 const e=enemyBattle.spawn('champion','crystal',point,1);e.alpha=true;e.robot=false;e.kind='alpha';e.role='champion';e.name='Blitzwolfer Alfa';e.phase=1;e.radius=30;e.bodyHeight=178;
 e.health=e.maxHealth=1600;e.damage=17;e.armor=.12;e.spawnLeft=0;e.attack=null;e.support=null;
 Object.assign(e,{alphaMotion:'idle',timer:0,action:'circle',age:0,actionClock:2.0,orbit:e.id%2?1:-1,hitThisAction:false,howlCount:0,howlCooldown:3.1,stunTime:0,facing:'left'});
 wolf.boss=e;wolf.rewardReady=false;
 campaign.arena={left:campaign.width-720*campaign.scale,right:campaign.width-14*campaign.scale};
 if(!pending){
  enemyBanner('BLITZWOLFER ALFA','CUEVA DEL ALFA · JEFE DE TRES FASES',2.2,'boss');
  audioSafe('wolf.howl',e);
 }
 if(!fromSave)gameSaveCurrent();
}
function audioSafe(name,at){try{audioPlay(name,at,{gain:.55,key:'alpha-'+name,interval:.5})}catch{}}
function damageAlpha(e,damage){
 if(!e?.alive||!(damage>0))return {damage:0,killed:false,blocked:false};
 const reduction=e.action==='recover'?-.5:e.phase===3?.015:e.phase===2?.11:.19;
 const actual=Math.max(1,Math.round(damage*(1-reduction)));e.health=Math.max(0,e.health-actual);e.hit=.2;
 if(e.health<=0){e.alive=false;e.mode='defeat';e.alphaMotion='down';e.modeTime=0;e.action='down';e.age=0;signalTime=0;selectors.signal.hidden=true;e.attack=null;wolf.stun=0;wolf.rewardReady=false;enemyBanner('EL ALFA HA CAÍDO','ACÉRCATE AL ADN PARA RECUPERAR A BLITZWOLFER',3.8,'clear');gameSaveCurrent();return {damage:actual,killed:true,blocked:false}}
 const next=e.health<=e.maxHealth*.27?3:e.health<=e.maxHealth*.62?2:1;
 if(next>e.phase){
  e.phase=next;
  e.action='regroup';e.age=0;e.howlCooldown=next===2?1.1:.4;e.alphaMotion='stagger';
  const heal=next===2?12:16;
  stats.heal(heal);
  stats.energy=Math.min(stats.config.maxEnergy,stats.energy+18);
  enemyBanner('FASE '+next+' / 3',next===2?'AULLIDO SÓNICO Y SALTOS':'FURIA DEL ALFA · DEFENSA EXPUESTA',1.6,'boss');
  signal('OMNITRIX · RECUPERACIÓN','Hasta +'+heal+' PV y +18 de energía. Prepárate para el aullido.');
  signalTime=1.6;
  selectors.hud.hidden=true;
 }
 return {damage:actual,killed:false,blocked:false};
}
function direction(x,y){const length=Math.hypot(x,y)||1;return{x:x/length,y:y/length}}
function hitAlpha(e,p,n){
 if(e.hitThisAction||stats.health<=0)return;
 if(Math.hypot(p.x-e.x,(p.y-e.y)*(e.action==='howl'?1:1.5))>n.range)return;
 const d=direction(p.x-e.x,p.y-e.y);
 const success=enemyPlayerHit({enemy:e,damage:n.damage,dir:d});if(success){e.hitThisAction=true;if(n.stun)applyHowlStun(n.stun)}
}
function applyHowlStun(seconds){wolf.stun=Math.max(wolf.stun,seconds);keys.clear();pointer.active=false;selectors.stun.hidden=false;audioSafe('ghost.phase',wolf.boss)}
function selectWolfAction(e,playerRef){
 e.age=0;e.hitThisAction=false;e.charge=null;e.target={x:playerRef.x,y:playerRef.y};
 const p=e.phase;
 if(p>1&&e.howlCooldown<=0){e.action='howl';e.howlCooldown=p===3?6.5:7.5;e.howlCount=p===3?3:1;e.alphaMotion='windup';return}
 const r=Math.random();e.action=p===1?(r<.55?'lunge':'circle'):(r<.40?'pounce':r<.70?'lunge':'circle');e.alphaMotion=e.action==='circle'?'circle':'windup';
}
function recoverAlpha(e,seconds){
 e.action='recover';e.age=0;e.orbit*=-1;
 e.recovery=seconds;e.alphaMotion='stagger';
}
function tickAlpha(e,dt,p,w){
 if(e.alive&&(w.captured===e||e.skillHidden||e.skillLift>1))return;
 e.modeTime+=dt;e.animationTime+=dt;e.hit=Math.max(0,e.hit-dt);
 if(!e.alive){e.deadAge=(e.deadAge||0)+dt;if(e.deadAge>1.1)wolf.rewardReady=true;return}
 e.howlCooldown-=dt;e.age+=dt;
 const d=direction(p.x-e.x,p.y-e.y),r=Math.hypot(p.x-e.x,(p.y-e.y)*1.55),speed=e.phase===3?365:e.phase===2?270:220;
 const move=(vx,vy)=>{const q=campaign.move(e,vx,vy,e.radius,props);e.x=q.x;e.y=q.y;};
 e.facing=d.x>=0?'right':'left';
 if(e.action==='regroup'){
  if(e.age>=1.6){e.age=0;e.action='circle';e.alphaMotion='circle'}
 }else if(e.action==='recover'){
  if(e.age>=e.recovery){e.age=0;e.action='circle';e.alphaMotion='circle'}
 }else if(e.action==='circle'){
  e.alphaMotion='circle';const orbit=e.orbit;
  move((d.x*.42-d.y*orbit*.75)*speed*dt,(d.y*.43+d.x*orbit*.45)*speed*dt);
  if(e.age>1.25+(e.phase===1?.45:0)||r<70){selectWolfAction(e,p)}
 }else if(e.action==='lunge'){
  e.alphaMotion=e.age<.5?'windup':'dash';
  if(e.age>.5&&e.age<1.12){
   if(!e.charge)e.charge=direction(e.target.x-e.x,e.target.y-e.y);
   const step=(e.phase===3?750:585)*dt;
   move(e.charge.x*step,e.charge.y*step);hitAlpha(e,p,{range:52,damage:e.phase===3?24:17})}
  if(e.age>=1.17)recoverAlpha(e,.95);
 }else if(e.action==='pounce'){
  e.alphaMotion=e.age<.42?'windup':'pounce';
  if(e.age>=.42&&e.age<1.05){const v=direction(e.target.x-e.x,e.target.y-e.y);move(v.x*(e.phase===3?700:525)*dt,v.y*(e.phase===3?465:340)*dt);hitAlpha(e,p,{range:55,damage:e.phase===3?23:17,stun:.22})}
  if(e.age>=1.15)recoverAlpha(e,1.1);
 }else if(e.action==='howl'){
  e.alphaMotion=e.age<.43?'windup':'howl';
  if(e.age>.45&&e.age-dt<=.45)audioSafe('wolf.howl',e);
  if(e.age>.45&&e.age<.74&&!e.hitThisAction){
   const q=direction(p.x-e.x,p.y-e.y),distance=Math.hypot(p.x-e.x,p.y-e.y),aim=e.target||p,aimDir=direction(aim.x-e.x,aim.y-e.y);
   if(distance<285&&q.x*aimDir.x+q.y*aimDir.y>.55)hitAlpha(e,p,{range:285,damage:e.phase===3?12:10,stun:e.phase===3?.32:.6});
  }
  if(e.age>=.93){e.howlCount--;if(e.howlCount>0){const side=e.orbit*(e.howlCount%2?1:-1),point=campaign.clampPoint({x:p.x+side*125,y:p.y+(e.howlCount%2?45:-45)},e.radius,props);if(point){e.x=point.x;e.y=point.y}e.target={x:p.x,y:p.y};e.age=0;e.hitThisAction=false;e.alphaMotion='windup';}else recoverAlpha(e,1.7)}
 }
 e.mode=e.action;e.modeTime=e.age;
}
const baseEnemyTick=enemyGameTick;
enemyGameTick=function(dt,before){
 baseEnemyTick(dt,before);
 if(!isDesert()||adventure.hubOpen)return;
 if(stats.health<=0){clearOverlays();return}
 if(signalTime>0){
  signalTime=Math.max(0,signalTime-dt);
  selectors.signal.hidden=signalTime===0;
 }
 wormUpdate(dt);
 if(campaign.phaseIndex===2&&encounters.complete&&!wolf.boss&&!adventure.alphaDefeated&&player.x>=campaign.width-640*campaign.scale)alphaStart();
 if(wolf.stun>0){wolf.stun=Math.max(0,wolf.stun-dt);keys.clear();pointer.active=false;player.moving=false;selectors.stun.hidden=wolf.stun<=0}else selectors.stun.hidden=true;
 const b=wolf.boss;if(b&&!adventure.alphaDefeated){
  selectors.hud.hidden=b.action==='regroup';selectors.phase.textContent='FASE '+b.phase+' / 3';selectors.life.style.width=(b.health/b.maxHealth*100).toFixed(2)+'%';
  selectors.notice.textContent=b.alive&&b.action==='recover'?'¡CONTRAATACA! · DAÑO ×1,5':
   b.alive&&b.alphaMotion==='windup'?({howl:'AULLIDO · SAL DEL CONO',lunge:'EMBESTIDA · ESQUIVA DE LADO',pounce:'SALTO · SAL DEL CÍRCULO'})[b.action]:
   b.alive?(b.phase===1?'Rodeos y embestidas':b.phase===2?'Aullido sónico · saltos y esquivas':'Aullidos encadenados · máxima velocidad'):wolf.rewardReady?'ACÉRCATE AL CRISTAL VERDE':'EL ALFA HA SIDO DERROTADO';
  if(!b.alive&&wolf.rewardReady&&!adventure.alphaDefeated&&Math.hypot(player.x-b.x,(player.y-b.y)*1.5)<70)alphaCollect();
 }else selectors.hud.hidden=true;
};
function alphaCollect(){if(adventure.alphaDefeated)return;
 adventure.alphaDefeated=true;wolf.rewardReady=false;campaignUnlocks.blitzwolfer=true;
 enemyHudSignature='';enemyBannerLeft=0;enemyUI.banner.classList.remove('show');
 enemySyncUI();
 state.kills++;stats.awardXP(450);evolutionSave();refreshCampaignAlienLocks();
 campaign.arena=null;wolf.rewardVisible=true;selectors.reward.hidden=false;selectors.hud.hidden=true;keys.clear();pointer.active=false;
 document.getElementById('desertTryWolf').focus({preventScroll:true});
 document.getElementById('desertRouteState').textContent='ADN recuperado · Exploración libre';gameSaveCurrent();
}
function closeReward(tryWolf){
 if(!wolf.rewardVisible)return;
 selectors.reward.hidden=true;wolf.rewardVisible=false;
 if(tryWolf){returnToBen();stats.energy=stats.config.maxEnergy;stats.rechargeLocked=false;stats.rechargeLeft=0;selectSlot(8);game.focus({preventScroll:true});gameSaveCurrent()}
 else adventureShowHub();
}
const oldUpdateUI=campaignUpdateUI;
campaignUpdateUI=function(){oldUpdateUI();if(!isDesert())return;
 const i=campaign.phaseIndex;campaignUI.campaignPhase.textContent='MUNDO 3 · '+zoneNames[i];
 campaignUI.campaignExitLabel.textContent=i===0?'CAMINO DE LAS DUNAS':i===1?'ENTRADA DE LA CUEVA':'GUARDIÁN DEL ADN';
 campaignUI.campaignExitTitle.textContent=i===0?'Abandona el pueblo':i===1?'Sigue las huellas del Alfa':'La guarida del Alfa';
 campaignUI.campaignEnter.querySelector('span').textContent=i===0?'Salir del pueblo':i===1?'Entrar a la cueva':'Volver al selector';
};
const oldSyncUI=enemySyncUI;
enemySyncUI=function(){oldSyncUI();if(!isDesert())return;
 if(!enemyUI.boss.hidden){
  enemyUI.boss.querySelector('strong').textContent='CENTINELA DE VILGAX';
  enemyUI.boss.querySelector('span').textContent='UNIDAD DE ASALTO';
 }
 if(adventure.alphaDefeated&&campaign.phaseIndex===2&&encounters.complete){
  enemyUI.status.innerHTML='<span>ADN DE BLITZWOLFER</span><em>RECUPERADO</em>';
 }else if(wolf.boss&&!adventure.alphaDefeated){enemyUI.boss.hidden=true;enemyUI.status.innerHTML='<span>BLITZWOLFER ALFA · FASE '+wolf.boss.phase+' / 3</span><em>'+(!wolf.boss.alive?'ESCANEA EL ADN':wolf.boss.action==='howl'?'¡ESQUIVA EL AULLIDO!':'JEFE DE LA CUEVA')+'</em>';}
 else if(campaign.phaseIndex===1&&stats.health>0&&!encounters.current)enemyUI.status.innerHTML='<span>DESIERTO ABIERTO</span><em>ATENTO A LOS GUSANOS DE ARENA</em>';
 if(stats.health<=0){
  enemyUI.defeat.querySelector('span').textContent='DESIERTO DEL AULLIDO';
  if(wolf.boss)document.getElementById('retryEncounter').textContent='Reintentar contra el Alfa';
 }
};
const oldRetry=enemyRetry;
enemyRetry=function(){
 if(!isDesert())return oldRetry();
 worms.length=0;wormClock=4.3;
 if(!wolf.boss){
  if(encounters.complete){
   // Un gusano puede alcanzar a Ben después de despejar las dunas.
   stats.setHealth(stats.config.maxHealth);stats.drainEvents();
   stats.energy=stats.config.maxEnergy;stats.rechargeLocked=false;stats.rechargeLeft=0;
   campaignResetEffects();player.x=campaign.exit.x;player.y=campaign.exit.y;
   enemyUI.defeat.hidden=true;keys.clear();syncHud();campaignCamera(0,true);
   campaignUpdateUI();game.focus({preventScroll:true});gameSaveCurrent();
   return;
  }
  return oldRetry();
 }
 campaignResetEffects();stats.setHealth(stats.config.maxHealth);stats.energy=stats.config.maxEnergy;stats.rechargeLocked=false;stats.rechargeLeft=0;
 stats.drainEvents();enemyRouteLeft=0;enemyInvulUntil=1.5;enemyStaggerUntil=0;
 enemyBattle.reset(2);encounters.index=encounters.cleared=encounters.plan.length;encounters.current=null;encounters.pending=[];encounters.complete=true;
 wolf.boss=null;wolf.rewardReady=false;wolf.stun=0;selectors.stun.hidden=true;
 const x=campaign.width-660*campaign.scale,y=campaign.offsetY+290*campaign.scale;
 const at=campaign.clampPoint({x,y},HUMAN.radius,props)||campaign.spawn(HUMAN.radius);
 player.x=at.x;player.y=at.y;player.selectedAlien=-1;player.pendingForm=null;player.mode='idle';player.modeTime=0;enemyUI.defeat.hidden=true;keys.clear();pointer.active=false;dummyList=enemyBattle.enemies;
 alphaStart();syncHud();campaignCamera(0,true);game.focus({preventScroll:true});gameSaveCurrent();return at;
};
document.getElementById('retryEncounter').addEventListener('click',e=>{if(isDesert()){e.stopImmediatePropagation();enemyRetry()}},{capture:true});
const oldResume=adventureResumeCheckpoint;
adventureResumeCheckpoint=function(record){if(!isDesert())return oldResume(record);
 if(!adventure.alphaDefeated&&campaign.phaseIndex===2&&['alpha','alpha-reward'].includes(record.checkpoint?.kind)){
  encounters.index=encounters.cleared=encounters.plan.length;encounters.current=null;encounters.pending=[];encounters.complete=true;
  if(record.checkpoint.kind==='alpha-reward'){
   alphaStart(true,true);wolf.boss.alive=false;wolf.boss.health=0;wolf.boss.mode='defeat';wolf.boss.alphaMotion='down';wolf.boss.deadAge=2;wolf.rewardReady=true;
  }else alphaStart(true);
 }
 if(adventure.alphaDefeated){campaignUnlocks.blitzwolfer=true;refreshCampaignAlienLocks();}
};
const oldRoute=enemyShowRoute;
enemyShowRoute=function(complete){oldRoute(complete);
 if(isDesert()&&!complete&&encounters.cleared===3){
  const clues=[
   ['BEN · RASTRO DE METAL','A los nuevos ni un rasguño. Los más grandes tienen marcas de garras.'],
   ['OMNITRIX · ALERTA SÍSMICA','Cuando tiemble la arena, sal del círculo antes de que emerja el gusano.'],
   ['BEN · ÚLTIMA SEÑAL','Vinieron a cazarlo. Ahora el Alfa cree que yo también soy uno de ellos.']
  ];
  signal(...clues[campaign.phaseIndex]);
  if(campaign.phaseIndex===2)audioSafe('wolf.howl',player);
 }
 if(isDesert())document.querySelector('#routeHint small').textContent=complete?(campaign.phaseIndex===0?'Ruta del desierto':campaign.phaseIndex===1?'Entrada de la cueva':'Guarida del Alfa'):'Siguiente patrulla robótica'};
// Si un aullido alcanza a Ben, los movimientos y combos se bloquean un instante.
// Mientras está abierto el premio, solo sus dos acciones pueden recibir controles.
document.addEventListener('keydown',event=>{
 if(!wolf.rewardVisible)return;
 event.stopImmediatePropagation();
 if(event.key==='Tab'){
  event.preventDefault();
  const first=document.getElementById('desertTryWolf'),last=document.getElementById('desertReturnHub');
  (document.activeElement===first?last:first).focus();
 }else if(event.key==='Escape'){event.preventDefault();closeReward(false)}
 else if(!['Enter',' '].includes(event.key))event.preventDefault();
},true);
document.addEventListener('pointerdown',event=>{
 if(event.target===game&&isDesert()&&(wolf.stun>0||wolf.rewardVisible))event.stopImmediatePropagation();
},true);
const oldMove=campaignMovePlayer;
campaignMovePlayer=function(x,y){if(isDesert()&&wolf.stun>0)return;return oldMove(x,y)};
document.addEventListener('keydown',event=>{if(isDesert()&&wolf.stun>0&&['w','a','s','d',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','f','F'].includes(event.key)){event.preventDefault();event.stopImmediatePropagation()}},true);
ensureUI();
window.BlitzDesert={get rewardOpen(){return wolf.rewardVisible},get bossAlive(){return !!wolf.boss?.alive},get rewardReady(){return !!wolf.boss&&!wolf.boss.alive&&!adventure.alphaDefeated},get state(){return {story:adventure.story,phase:campaign.phaseIndex,alphaDefeated:!!adventure.alphaDefeated,bossPhase:wolf.boss?.phase||0,activeWorms:worms.length}},level,enter:desertChoose,debug:{alphaStart,wormUpdate}};
console.info('[Mundo 3] Pueblo, desierto, cueva y Blitzwolfer Alfa cargados.');
})();
