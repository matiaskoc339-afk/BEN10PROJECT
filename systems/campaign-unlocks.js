(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Ben10CampaignUnlocks=factory()})(typeof globalThis==='undefined'?this:globalThis,function(){
 'use strict';
 const KEY='ben10.campaign.v37.unlocks';
 class Unlocks{
  constructor(storage){this.storage=storage;this.diamondhead=false;this.ghostfreak=false;this.blitzwolfer=false;try{const saved=JSON.parse(storage?.getItem(KEY)||'null');this.diamondhead=saved?.version===1&&saved.diamondhead===true;this.blitzwolfer=saved?.version===1&&saved.blitzwolfer===true;this.ghostfreak=saved?.version===1&&saved.ghostfreak===true}catch{}}
  has(id){return id==='blitzwolfer'&&this.blitzwolfer||id==='four-arms'||id==='heatblast'||id==='diamondhead'&&this.diamondhead||id==='ghostfreak'&&this.ghostfreak}
  unlockDiamondhead(){const fresh=!this.diamondhead;this.diamondhead=true;try{this.storage?.setItem(KEY,JSON.stringify({version:1,blitzwolfer:this.blitzwolfer,diamondhead:true,ghostfreak:this.ghostfreak}))}catch{}return fresh}
  unlockGhostfreak(){const fresh=!this.ghostfreak;this.ghostfreak=true;try{this.storage?.setItem(KEY,JSON.stringify({version:1,blitzwolfer:this.blitzwolfer,diamondhead:this.diamondhead,ghostfreak:true}))}catch{}return fresh}
 }
 return {KEY,Unlocks};
});
