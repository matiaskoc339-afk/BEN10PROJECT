#!/usr/bin/env python3
"""Integra Mundo 3 en BEN10PROJECT V44 sin eliminar niveles anteriores."""
from pathlib import Path
import shutil,sys,re,json

HERE=Path(__file__).resolve().parent

def replace_once(s,old,new,label,optional=False):
    if new in s:return s
    if old not in s:
        if optional:return s
        raise RuntimeError('No localicé la sección de '+label+'; no se modificó ese archivo. Revisa que sea V44.')
    return s.replace(old,new)

def source_changes(s):
    patches=[
      ("['eternals','circus','hub'].includes(a.story)","['eternals','circus','desert','hub'].includes(a.story)",'ruta del desierto'),
      ("['circus','entrance','mirror'].includes(a.mode)","['circus','entrance','mirror','desert'].includes(a.mode)",'modo del desierto'),
      ('zombozoDefeated:a.zombozoDefeated===true,mirrorIndex:', 'zombozoDefeated:a.zombozoDefeated===true,alphaDefeated:a.alphaDefeated===true,desertVisited:a.desertVisited===true,mirrorIndex:', 'progreso de la cueva'),
      ('ghostfreak:record.unlocks?.ghostfreak===true}', 'ghostfreak:record.unlocks?.ghostfreak===true,blitzwolfer:record.unlocks?.blitzwolfer===true}', 'ADN del lobo'),
      ("'zombozo-victory'].includes(p.kind)","'zombozo-victory','alpha','alpha-reward','alpha-victory'].includes(p.kind)",'checkpoints del jefe'),
    ]
    for a,b,label in patches:s=replace_once(s,a,b,label)
    return s

def menus_changes(s):
    patches=[
     ("const boss=kingEncounter.boss,kind=adventure.hubOpen?'selection':", "const boss=kingEncounter.boss,kind=adventure.hubOpen?'selection':adventure.story==='desert'&&window.BlitzDesert?.bossAlive?'alpha':adventure.story==='desert'&&window.BlitzDesert?.rewardReady?'alpha-reward':adventure.story==='desert'&&adventure.alphaDefeated?'alpha-victory':",'guardado del jefe'),
     ('ghostfreak:campaignUnlocks.ghostfreak},adventure:', 'ghostfreak:campaignUnlocks.ghostfreak,blitzwolfer:!!campaignUnlocks.blitzwolfer},adventure:', 'guardado del ADN'),
     ('campaignUnlocks.ghostfreak=record.unlocks.ghostfreak;evolutionLoad()', 'campaignUnlocks.ghostfreak=record.unlocks.ghostfreak;campaignUnlocks.blitzwolfer=!!record.unlocks.blitzwolfer;evolutionLoad()', 'carga del ADN'),
     ("point.kind==='boss'&&adventure.story!=='circus'", "point.kind==='boss'&&adventure.story==='eternals'", 'carga del Rey Eterno'),
     ("point.kind==='victory'&&adventure.story!=='circus'", "point.kind==='victory'&&adventure.story==='eternals'", 'recompensa del Rey Eterno'),
    ]
    for a,b,label in patches:s=replace_once(s,a,b,label)
    return s

def run(project):
    index=project/'index.html';package=project/'package.json'
    if not index.exists() or not package.exists():raise RuntimeError('La carpeta debe contener index.html y package.json del BEN10PROJECT.')
    doc=json.loads(package.read_text(encoding='utf-8'));version=doc.get('version','')
    if not version.startswith('0.44.'):
        raise RuntimeError(f'Se esperaba la versión V44 (0.44.x), pero esta carpeta indica {version!r}.')
    html=index.read_text(encoding='utf-8')
    if 'desierto-blitz/desierto.js' in html:
        print('La V45 ya figura instalada. No se han duplicado las etiquetas.');return
    html=source_changes(html)
    html=menus_changes(html)
    if '</head>' not in html or '</body>' not in html:raise RuntimeError('index.html no contiene los cierres HTML necesarios.')
    html=html.replace('</head>','<link rel="stylesheet" href="desierto-blitz/desierto.css">\n</head>',1)
    i=html.rfind('</body>')
    html=html[:i]+'\n<!-- MUNDO 3: EL AULLIDO DEL DESIERTO -->\n<script src="desierto-blitz/desierto.js"></script>\n'+html[i:]
    # Trabajar sobre una copia hasta que todas las comprobaciones terminen.
    modified={index:html}
    for path,patch in [(project/'systems/save-slots.js',source_changes),(project/'systems/main-menu-game.js',menus_changes)]:
        if not path.exists():raise RuntimeError('Falta el código modular '+str(path.relative_to(project)))
        modified[path]=patch(path.read_text(encoding='utf-8'))
    addon=project/'desierto-blitz';addon.mkdir(exist_ok=True)
    for file in (HERE/'desierto-blitz').rglob('*'):
        if not file.is_file():continue
        dest=addon/file.relative_to(HERE/'desierto-blitz');dest.parent.mkdir(parents=True,exist_ok=True)
        if file.resolve()!=dest.resolve():shutil.copy2(file,dest)
    backup=project/'index.V44.antes-de-blitzwolfer.html'
    if not backup.exists():shutil.copy2(index,backup)
    for path,text in modified.items():
        tmp=path.with_suffix(path.suffix+'.v45-tmp');tmp.write_text(text,encoding='utf-8');tmp.replace(path)
    print('V45 instalada en:',project)
    print('Conservados: V44, los otros niveles, partidas, cómic y árbol de habilidades.')
    print('Abre index.html para jugar. Tras derrotar al Rey Eterno aparecerá Blitzwolfer Alfa.')

if __name__=='__main__':
    try:
        p=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE
        # Puede ejecutarse dentro de la carpeta BEN10PROJECT o desde la carpeta del addon.
        if not (p/'index.html').exists():
            print('Uso: python INSTALAR_V45.py RUTA_A_LA_CARPETA_BEN10PROJECT')
            sys.exit(2)
        run(p)
    except Exception as exc:
        print('ERROR:',exc,file=sys.stderr);sys.exit(1)
