/* Modo de pruebas F1: saltar a sectores sin completar combates ni regalar ADN.
 * Módulo aditivo sobre V44 + Mundo 3. Todos los saltos se ejecutan en memoria.
 */
(()=>{
'use strict';
const ID='devTravelPanel';
const worldNames={eternals:'CAMINO DE LOS ETERNOS',circus:'CIRCO DE ZOMBOZO',desert:'DESIERTO DEL ALFA'};
const zoneNames={eternals:['Calles y parques','Castillo de los Eternos','Laboratorio del Rey Eterno'],circus:['Vestíbulo de la carpa','Espectáculo de obstáculos','Escenario de Zombozo'],desert:['Pueblo fronterizo','Mar de dunas','Cueva del Alfa']};
const checkpoints=[{id:'start',name:'Inicio del sector',icon:'↩',note:'Conserva los encuentros de este sector'},{id:'quarter',name:'Primera zona',icon:'I',note:'Salta las patrullas anteriores'},{id:'middle',name:'Mitad del mapa',icon:'II',note:'Salta directamente a la zona central'},{id:'last',name:'Último combate',icon:'III',note:'Deja disponible la última oleada'},{id:'exit',name:'Salida / siguiente puerta',icon:'⇥',note:'Salta todas las oleadas del sector'}];
let open=false,testing=false,restoring=false,originSlot=null;
const originalSave=gameSaveCurrent;
// No convertir los saltos de depuración en progreso real por el guardado automático.
gameSaveCurrent=function(...args){if(testing&&!restoring)return false;return originalSave(...args)};
// Las recompensas también escriben mediante writeLegacy -> Bank.commit.
// Bloquear solo gameSaveCurrent dejaría escapar un ADN obtenido durante la prueba.
if(typeof Ben10SaveBank?.commit==='function'){
 const originalCommit=Ben10SaveBank.commit.bind(Ben10SaveBank);
 Ben10SaveBank.commit=function(...args){if(testing&&!restoring)return false;return originalCommit(...args)};
}
// Si el jugador inicia otra ranura desde el menú, termina el modo de pruebas.
if(typeof Ben10SaveBank?.activate==='function'){
 const originalActivate=Ben10SaveBank.activate.bind(Ben10SaveBank);
 Ben10SaveBank.activate=function(...args){if(testing&&!restoring){testing=false;originSlot=null;$('devTravelBadge').hidden=true;}return originalActivate(...args)};
}
const previousUpdate=update;
update=function(dt){if(open||window.BlitzDesert?.rewardOpen)return;return previousUpdate(dt)};

const wrapper=document.createElement('section');wrapper.id=ID;wrapper.hidden=true;wrapper.setAttribute('role','dialog');wrapper.setAttribute('aria-modal','true');wrapper.setAttribute('aria-label','Panel de desarrollador, salto de zonas');
wrapper.innerHTML=`<div class="dev-travel-window"><header class="dev-travel-header"><div><small>OMNITRIX · HERRAMIENTAS DE DESARROLLO</small><h2>Salto de zonas <kbd>F1</kbd></h2></div><button type="button" id="devTravelClose" aria-label="Cerrar panel">✕</button></header><div class="dev-travel-info"><strong id="devTravelWorld">MUNDO</strong><span id="devTravelCurrent">Zona actual</span></div><p class="dev-travel-help">Elige un tramo y un punto para probarlo. Se omiten los combates anteriores, pero <b>no se regalan ADN ni victorias</b>.</p><div class="dev-travel-zones" id="devTravelZones"></div><div class="dev-travel-points" id="devTravelPoints"></div><div class="dev-travel-footer"><div class="dev-travel-warning" id="devTravelWarning">Los saltos activan un modo de pruebas temporal: no se sobrescribe tu partida.</div><div class="dev-travel-actions"><button type="button" id="devTravelRestore">Volver a mi partida guardada</button><button type="button" id="devTravelExit">Cerrar <kbd>Esc</kbd></button></div></div></div>`;
document.body.append(wrapper);
const $=id=>document.getElementById(id);
let chosen=0;
function story(){return ['eternals','circus','desert'].includes(adventure.story)?adventure.story:null}
function canOpen(){return !!story()&&Ben10MainMenu?.state?.screen==='game'&&!comicOpen&&!adventure.hubOpen&&!kingRewardOpen&&!zombozoRewardOpen&&!(window.BlitzDesert?.state&&$('desertReward')&&!$('desertReward').hidden)}
function currentCount(){return zoneNames[story()]?.length||0}
function draw(){const s=story();if(!s)return;
 $('devTravelWorld').textContent=worldNames[s];$('devTravelCurrent').textContent='En este momento: '+(adventure.mode==='mirror'?'Ruta Cristal':adventure.mode==='entrance'?'Entrada al circo':zoneNames[s][Math.min(campaign.phaseIndex,2)]);
 chosen=Math.max(0,Math.min(2,chosen));const container=$('devTravelZones');container.replaceChildren();
 zoneNames[s].forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.className='dev-travel-zone'+(chosen===i?' selected':'');b.textContent=(i+1)+' · '+name;b.setAttribute('aria-pressed',String(chosen===i));b.addEventListener('click',()=>{chosen=i;draw()});container.append(b)});
 const points=$('devTravelPoints');points.replaceChildren();
 for(const p of checkpoints){const b=document.createElement('button');b.type='button';b.className='dev-travel-point';b.innerHTML=`<span class="dev-travel-symbol">${p.icon}</span><span><strong>${p.name}</strong><small>${p.note}</small></span>`;b.addEventListener('click',()=>jump(chosen,p.id));points.append(b)}
 if(s!=='desert'){
  const practice=document.createElement('button');
  practice.type='button';practice.id='devPracticeDesert';practice.className='dev-travel-point';
  practice.innerHTML='<span class="dev-travel-symbol">Ⅲ</span><span><strong>Probar el desierto</strong><small>Entrar al pueblo sin alterar la campaña</small></span>';
  practice.addEventListener('click',()=>{
   if(!canOpen())return;
   activateTests();hide();cleanMirror();
   adventureStopVoice();adventure.dialogueLeft=0;$('circusDialogue').hidden=true;
   adventure.eternalsCleared=true;
   adventure.alphaDefeated=false;
   stats.setHealth(stats.config.maxHealth);
   returnToBen();
   stats.setHealth(stats.config.maxHealth);
   stats.energy=stats.config.maxEnergy;stats.rechargeLocked=false;stats.rechargeLeft=0;
   enemyUI.defeat.hidden=true;
   window.BlitzDesert.enter();
  });
  points.append(practice);
 }
 if(chosen===2){const boss=document.createElement('button');boss.type='button';boss.className='dev-travel-point dev-travel-boss';boss.innerHTML='<span class="dev-travel-symbol">★</span><span><strong>Probar jefe final</strong><small>Omite todas las oleadas; aparece el jefe sin desbloquear el ADN</small></span>';boss.addEventListener('click',()=>jump(2,'boss'));points.append(boss)}
 $('devTravelRestore').disabled=!testing;$('devTravelWarning').textContent=testing?'MODO PRUEBAS ACTIVO · Los saltos no se guardan. Usa «Volver a mi partida» para restaurar tus datos.':'Al realizar un salto se activa el modo pruebas: tu partida guardada no se sobrescribe.';
}
function show(){if(!canOpen())return false;try{if(typeof toggleWheel==='function')toggleWheel(false);if(typeof toggleProgressionPanel==='function')toggleProgressionPanel(false);if(typeof toggleAdminPanel==='function')toggleAdminPanel(false)}catch{}chosen=Math.min(2,Math.max(0,campaign.phaseIndex));draw();open=true;wrapper.hidden=false;keys.clear();pointer.active=false;$('devTravelClose').focus({preventScroll:true});return true}
function hide(){wrapper.hidden=true;open=false;keys.clear();pointer.active=false;if(!adventure.hubOpen&&Ben10MainMenu.state.screen==='game')game.focus({preventScroll:true})}
function activateTests(){if(testing)return;originSlot=Ben10SaveBank.active;testing=true;$('devTravelBadge').hidden=false;}
function cleanMirror(){if(adventure.mode!=='mirror')return;adventure.mode='circus';document.body.classList.remove('mirror-active');$('mirrorHUD').hidden=true;$('watchShortcut').disabled=false;}
function positionFor(phase,kind){
 const scale=campaign.scale,width=campaign.width,plan=encounters.plan||[];
 if(kind==='boss'){
  if(story()==='desert'||story()==='circus')return width-(story()==='desert'?685:575)*scale;
  const chapter=campaign.phase||campaign.data.chapters[phase],r=campaign.rooms.at(-1);return (r.x-chapter.x+r.width*.30)*scale-40*scale;
 }
 if(kind==='last'&&plan.length)return Math.max(45*scale,plan[plan.length-1].trigger-90*scale);
 if(kind==='exit')return campaign.exit.x-25*scale;
 if(kind==='start')return Math.min(width-180*scale,125*scale);
 const ratio=kind==='quarter'?.29:.55;
 return Math.max(45*scale,Math.min(width-135*scale,width*ratio));
}
function skipPlan(x,kind){
 const plan=encounters.plan||[];
 let skipped=kind==='boss'||kind==='exit'?plan.length:kind==='start'?0:kind==='last'?Math.max(0,plan.length-1):plan.filter(p=>p.trigger<x+22*campaign.scale).length;
 skipped=Math.max(0,Math.min(plan.length,skipped));
 enemyBattle.reset(campaign.phaseIndex);dummyList=enemyBattle.enemies;
 encounters.index=skipped;encounters.cleared=skipped;encounters.complete=skipped>=plan.length;encounters.current=null;encounters.pending=[];encounters.wave=0;encounters.between=0;encounters.spawnClock=0;encounters.lastClear=null;
 campaign.arena=null;return skipped;
}
function jump(phase,kind){const s=story();if(!s||!canOpen()){hide();return false}if(phase<0||phase>=3)return false;
 // Guardar el lugar real sólo en la ranura existente; no se toca el ADN ni las recompensas.
 activateTests();hide();
 keys.clear();pointer.active=false;returnToBen();
 if(s==='circus'){cleanMirror();adventure.mode='circus';adventureUseData();$('circusDialogue').hidden=true;adventure.dialogueLeft=0;}
 if(s==='desert'){adventure.mode='desert';adventureUseData();}
 campaignSetPhase(phase);
 if(s==='desert'&&kind==='boss')adventure.alphaDefeated=false; // Solo en memoria, para repetir la pelea.
 const x=positionFor(phase,kind);
 const target={x:Math.max(25*campaign.scale,Math.min(campaign.walkEnd-20,x)),y:campaign.offsetY+283*campaign.scale};
 let at=campaign.clampPoint(target,HUMAN.radius,props,{ignoreProps:true})||campaign.spawn(HUMAN.radius);
 if(!Number.isFinite(at.x)||!Number.isFinite(at.y))at=campaign.spawn(HUMAN.radius);
 player.x=at.x;player.y=at.y;player.dir='right';player.actionDir='right';player.faceX=1;player.faceY=0;player.actionX=1;player.actionY=0;player.mode='idle';player.moving=false;
 skipPlan(at.x,kind);
 if(s==='circus'&&phase===2&&kind==='boss')adventure.circusRouteCleared=true;
 stats.setHealth(stats.config.maxHealth);stats.energy=stats.config.maxEnergy;stats.rechargeLocked=false;stats.rechargeLeft=0;
 if(kind==='boss'&&s==='eternals'){
  // kingGameTick inicia automáticamente al acercarse al disparador con las oleadas limpias.
  const chapter=campaign.phase||campaign.data.chapters[phase],room=campaign.rooms.at(-1),trigger=(room.x-chapter.x+room.width*.30)*campaign.scale;
  player.x=Math.min(campaign.walkEnd-20,Math.max(player.x,trigger+12));
 }
 if(kind==='boss'&&s==='circus')player.x=Math.min(campaign.walkEnd-20,Math.max(player.x,campaign.width-525*campaign.scale));
 if(kind==='boss'&&s==='desert')player.x=Math.min(campaign.walkEnd-20,Math.max(player.x,campaign.width-625*campaign.scale));
 if(typeof enemyRouteLeft!=='undefined')enemyRouteLeft=0;
 $('routeHint').hidden=true;enemyUI.defeat.hidden=true;
 if(typeof enemyInvulUntil!=='undefined')enemyInvulUntil=enemyBattle.time+1.5;
 try{campaignCamera(0,true);campaignUpdateUI();enemySyncUI();syncHud();}catch(err){console.warn('[F1] La interfaz actualizará en el siguiente cuadro:',err)}
 enemyBanner('SALTO DE PRUEBA',zoneNames[s][phase]+' · '+(kind==='boss'?'JEFE FINAL':kind==='exit'?'SALIDA':kind==='last'?'ÚLTIMO COMBATE':kind==='middle'?'MITAD':kind==='quarter'?'PRIMERA ZONA':'INICIO'),2,'signal');
 game.focus({preventScroll:true});return true;
}
function restore(){if(!testing)return;const slot=originSlot;if(slot===null||slot===undefined){console.warn('[F1] No había una ranura activa para restaurar');return;}hide();restoring=true;testing=false;try{gameLoadSlot(slot);$('devTravelBadge').hidden=true;}catch(err){testing=true;console.error('[F1] No se pudo restaurar la ranura:',err)}finally{restoring=false}}
const badge=document.createElement('div');badge.id='devTravelBadge';badge.hidden=true;badge.textContent='F1 · MODO PRUEBAS · SIN GUARDAR';document.body.append(badge);badge.addEventListener('click',()=>show());
$('devTravelClose').addEventListener('click',hide);$('devTravelExit').addEventListener('click',hide);$('devTravelRestore').addEventListener('click',restore);
window.addEventListener('keydown',event=>{
 if(event.key==='F1'){event.preventDefault();event.stopImmediatePropagation();if(open)hide();else show();return}
 if(!open)return;
 if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();hide();return}
 if(event.key==='Tab'){
  const controls=[...wrapper.querySelectorAll('button:not(:disabled)')];
  const index=controls.indexOf(document.activeElement);
  controls[(index+controls.length+(event.shiftKey?-1:1))%controls.length].focus();
  event.preventDefault();event.stopImmediatePropagation();return;
 }
 if(['Shift','Enter',' '].includes(event.key)){event.stopPropagation();return}
 event.preventDefault();event.stopImmediatePropagation();
},true);
// Si el jugador regresa al menú durante una prueba, el guardado permanece inalterado.
// F1 sigue disponible para volver a la ranura original en esta misma sesión.
window.Ben10DevTravel={get isOpen(){return open},get testing(){return testing},get chosen(){return chosen},show,hide,jump,restore,zoneNames};
console.info('[F1] Saltos de desarrollo listos: zonas, último combate, salida y jefes.');
})();
