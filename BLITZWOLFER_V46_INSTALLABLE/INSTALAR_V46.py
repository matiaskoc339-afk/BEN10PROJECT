#!/usr/bin/env python3
"""Instala V45 si falta y añade el panel F1 de teletransporte V46."""
from pathlib import Path
import sys, shutil, json
from INSTALAR_V45 import run as install_v45

HERE=Path(__file__).resolve().parent


def install(project):
    project=Path(project).resolve()
    index=project/'index.html'
    package=project/'package.json'
    if not index.exists() or not package.exists():
        raise RuntimeError('No encuentro index.html y package.json del juego en esa carpeta.')
    version=json.loads(package.read_text(encoding='utf-8')).get('version','')
    if not version.startswith('0.44.'):
        raise RuntimeError(f'El instalador requiere BEN10PROJECT 0.44.x, versión encontrada: {version}')
    html=index.read_text(encoding='utf-8')
    if 'desierto-blitz/desierto.js' not in html:
        print('V45 no encontrada: instalando Mundo 3 primero...')
        install_v45(project)
        html=index.read_text(encoding='utf-8')
    else:
        print('V45 detectada: se conservará la instalación existente.')
    if 'desierto-blitz/desierto.js' not in html:
        raise RuntimeError('No se pudo instalar el mundo 3.')
    addon=project/'desierto-blitz'
    addon.mkdir(exist_ok=True)
    for file in ['dev-travel.js','dev-travel.css']:
        shutil.copy2(HERE/'desierto-blitz'/file,addon/file)
    if 'desierto-blitz/dev-travel.js' not in html:
        if '</head>' not in html or '</body>' not in html:
            raise RuntimeError('El HTML no tiene estructura válida para el panel F1.')
        html=html.replace('</head>','<link rel="stylesheet" href="desierto-blitz/dev-travel.css">\n</head>',1)
        marker='\n<!-- PANEL DE PRUEBAS: SALTOS DE ZONA F1 -->\n<script src="desierto-blitz/dev-travel.js"></script>\n'
        html=html.replace('</body>',marker+'</body>',1)
        # Backup de la versión anterior (V45 o V44), sin tocar la rama GitHub.
        backup=project/'index.antes-de-F1.html'
        if not backup.exists():shutil.copy2(index,backup)
        tmp=project/'index.html.v46.tmp'
        tmp.write_text(html,encoding='utf-8')
        tmp.replace(index)
        print('Panel F1 integrado en index.html.')
    else:
        print('El panel F1 ya estaba insertado; recursos actualizados sin duplicados.')
    print('V46 LISTA. F1 abre el panel de zonas; F9 conserva su panel de puntos.')
    return project


if __name__=='__main__':
    try:
        if len(sys.argv)<2:raise RuntimeError('Uso: python INSTALAR_V46.py RUTA_DE_LA_CARPETA_BEN10PROJECT-main')
        install(sys.argv[1])
    except Exception as exc:
        print('ERROR:',exc,file=sys.stderr)
        sys.exit(1)
