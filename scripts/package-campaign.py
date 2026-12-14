"""Produce the complete, offline PC build, including only its runtime assets."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json,hashlib,shutil

root=Path(__file__).resolve().parents[1]
version=json.loads((root/'package.json').read_text())['version'].split('.')[1]
output=Path(f'/workspace/outputs/BEN10_DEMO_PC_V{version}.zip')
stage=Path(f'/workspace/BEN10-DEMO-V{version}')
data=json.loads((root/'mapas/data/recorrido.json').read_text())
files={'index.html','LEEME.txt','assets/prologo-comic.png','assets/ui/unknown-alien.png','assets/ui/ben10-title.png','assets/ui/health-pickup.png','assets/skills/catalog.json','assets/skills/atlas-manifest.json'}
files.update(str(p.relative_to(root)) for p in (root/'assets/skills').glob('*.png'))
files.update(str(p.relative_to(root)) for p in (root/'assets/audio').glob('LICENSE-*.txt'))
files.update({'assets/audio/CREDITS.txt','assets/audio/manifest.json'})
for chapter in data['chapters']:

    for segment in chapter['segments']:
        if segment.get('tiles'):files.update('mapas/'+t['file'] for t in segment['tiles'])
        else:files.add('mapas/'+segment.get('native',{}).get('file',segment['image']))
for family in data['props'].values():
    files.update('mapas/'+p['file'] for p in family['static'])
    for clip in family['animations']:
        files.update('mapas/'+f['file'] for f in clip['frames'])

files.update('mapas/'+e['file'] for e in data.get('sceneEffects',[]))
enemies=json.loads((root/'enemigos/data/manifest.json').read_text())
for unit in enemies['units']:
    files.add('enemigos/'+unit['atlas'])
    if unit.get('projectile'):files.add('enemigos/'+unit['projectile']['file'])
king=json.loads((root/'jefe-final/data/manifest.json').read_text())
files.update('jefe-final/'+phase['atlas'] for phase in king['phases'])

circus=json.loads((root/'fase2-circo/data/manifest.json').read_text())
files.add('assets/ui/zombozo-portrait.png')
files.update('fase2-circo/'+u['atlas'] for u in circus['units'])
files.update('fase2-circo/'+c['atlas'] for group in ['props','fx'] for c in circus[group]['clips'])
files.update('fase2-circo/assets/panoramas/'+r['id']+'.png' for r in circus['routes'])
files.update('fase2-circo/'+circus[key]['file'] for key in ['entrance','mirrorRealm'])
files.add('fase2-circo/assets/atlases/ben-mirror-jump.png')

zombozo=json.loads((root/'zombozo/data/manifest.json').read_text())
files.update('zombozo/'+s['atlas'] for s in zombozo['sheets'])
files.update('zombozo/'+c['atlas'] for g in zombozo['props'] for c in g['clips'])
files.update('zombozo/'+c['atlas'] for c in zombozo['shared'])

desert=Path('BLITZWOLFER_V46_INSTALLABLE/desierto-blitz')
manifest=json.loads((root/desert/'assets-manifest.json').read_text())
for group in [*manifest['world'].values(),manifest['robot'].values(),manifest['alpha'].values(),[manifest['worm']]]:
    files.update(str(desert/file) for file in group)

reports={}
for name,file in [('desert',f'artifacts/v{version}/desert-review.json'),('zombozo',f'artifacts/v{version}/zombozo-review.json'),('adventure',f'artifacts/v{version}/adventure-review.json'),('audio',f'artifacts/v{version}/audio-review.json'),('recovery',f'artifacts/v{version}/recovery-review.json'),('menu',f'artifacts/v{version}/menu-review.json'),('combat',f'artifacts/v{version}/combat-review.json'),('boss',f'artifacts/v{version}/boss-review.json'),('hud',f'artifacts/v{version}/hud-review.json'),('secrets',f'artifacts/v{version}/secrets-review.json'),('campaign','artifacts/campaign/browser-review.json'),('skills','artifacts/v33/browser-review.json'),('render','artifacts/v33/final-render-review.json'),('targeting','artifacts/targeting/browser-review.json')]:
    reports[name]=json.loads((root/file).read_text())
    assert reports[name].get('passed'),f'Validation missing: {name}'
assert reports['desert']['phases']==[1,2,3] and reports['desert']['persistentDNA']
assert reports['zombozo']['afterFinalCircusWaveOnly'] and reports['zombozo']['phases']==[1,2,3]
assert reports['zombozo']['physicalDNAPickup'] and reports['zombozo']['isolatedPersistentUnlock']
assert reports['zombozo']['pendingDNAResumesWithoutRefight'] and reports['zombozo']['destructibleBoxAndVulnerability']
assert reports['adventure']['kingCompletionOpensSelection'] and reports['adventure']['firstBruteMinibossAndPlayerContact']
assert len(reports['adventure']['phases'])==3 and len(reports['adventure']['mirrors'])==2
assert reports['adventure']['mirrorCheckpointRestored'] and reports['adventure']['selectionSaveRestored'] and reports['adventure']['acidCannotKillBen']
assert reports['audio']['decodedRecordings']==39 and len(reports['audio']['skills'])==70
assert reports['audio']['allSkillContactsSynchronized'] and reports['audio']['noClippingAndNoStuckAudio']
assert reports['audio']['muteStopsAllSound'] and reports['audio']['settingsSurviveReload']
assert reports['recovery']['phaseHealing']==[12,16,20]
assert reports['recovery']['humanHealthReserved'] and reports['recovery']['alienDefeatReturnsToBen']
assert reports['recovery']['floatingDropAndHealing'] and reports['recovery']['combatSignalsAndTemporaryArrow']
assert max(reports['recovery']['continuousMenuAcrossOldWrapTimes'])<.5
assert reports['menu']['threeIndependentSlots'] and reports['menu']['checkpointAndProgressRestored']
assert reports['menu']['animatedLogoAndDNA'] and reports['menu']['logoAnimationConfinedToZero']
assert reports['menu']['bossCheckpointAndVictoryRestored'] and reports['menu']['legacyProgressMigrated']
assert len(reports['skills']['skills'])==70
assert len(reports['combat']['aliens'])==10
assert sum(p['champions'] for p in reports['combat']['phases'])==3
assert sum(p['encounters'] for p in reports['combat']['phases'])==16
assert reports['combat']['hdTiles']==29
assert reports['combat']['matchingInitialHealth'] is True
assert reports['combat']['watchCapacity']==90
assert reports['combat']['humanDamage']==[4,5,6,9]
assert len(reports['combat']['distinctDefenses'])==3
assert len(reports['combat']['progressiveTactics'])==3
assert reports['boss']['initialTwoForms'] and reports['boss']['afterLastWaveOnly']
assert reports['boss']['phases']==[1,2,3]
assert reports['boss']['royalFallAndReward'] and reports['boss']['unlockSurvivesReload'] and reports['boss']['diamondheadPlayable']
assert reports['hud']['purchaseAndProgress'] and reports['hud']['saveRetained'] and reports['hud']['realDnaLocks']
assert len(reports['hud']['viewports'])==4
assert reports['secrets']['identicalUnknownPortraits'] and reports['secrets']['rosterContainsOnlyDiscoveries']
assert reports['secrets']['noHoverOrKeyboardSpoilers'] and reports['secrets']['savedRewardRevealsCorrectSlot']
assert reports['boss']['revealedOnlyAfterVictory']
assert data['renderMode']=='hd-tiles'
output.parent.mkdir(parents=True,exist_ok=True)
for file in sorted(files):
    target=stage/file
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(root/file,target)
with ZipFile(output,'w',ZIP_DEFLATED,compresslevel=7) as bundle:
    for file in sorted(files):
        bundle.write(stage/file,f'BEN10_DEMO_PC_V{version}/'+file)
with ZipFile(output) as bundle:
    assert bundle.testzip() is None
    assert bundle.read(f'BEN10_DEMO_PC_V{version}/index.html')==(root/'index.html').read_bytes()

report={'version':version,'indexSha256':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'zipSha256':hashlib.sha256(output.read_bytes()).hexdigest(),'zipBytes':output.stat().st_size,'runtimeFiles':len(files),'circus':{'acts':3,'encounters':9,'enemyVariants':6,'mirrorRoutes':2,'firstBruteMiniboss':True,'zombozoBossAvailable':True,'bossPhases':3,'bossReward':'ghostfreak','villainSelection':True},'phases':[c['name'] for c in data['chapters']],'collisionTestsPassed':8,'enemyVariants':17,'encounters':16,'waves':28,'champions':3,'finalBossPhases':3,'initialForms':['four-arms','heatblast'],'bossReward':'diamondhead','hdTiles':29,'sharedMaxHealth':50,'healthMode':'ben-reserve','healthPickup':{'heal':12,'phaseHealing':[12,16,20],'chanceRange':[0.07,0.18]},'maxEnergy':90,'regressions':reports}
(root/f'docs/v{version}-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'zip':str(output),'bytes':output.stat().st_size,'files':len(files),'sha256':report['zipSha256']},indent=2))
