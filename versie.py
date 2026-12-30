#!/usr/bin/env python3
"""Zet in index.html achter elk script en stijlblad een code die bij de inhoud hoort.

Zonder die code kan een browser na een update een oud bestand uit zijn cache
combineren met een nieuw bestand, en dan werkt de site niet.
Draai dit na elke wijziging in css/, js/ of vendor/: python3 versie.py
"""
import hashlib
import json
import re
from pathlib import Path

MAP = Path(__file__).resolve().parent
pagina = MAP / 'index.html'


def met_versie(pad):
    return f"{pad}?v={hashlib.sha256((MAP / pad).read_bytes()).hexdigest()[:8]}"


scripts = sorted(p.relative_to(MAP).as_posix() for d in ('js', 'vendor') for p in (MAP / d).glob('*.js'))
kaart = json.dumps({'imports': {f'./{p}': f'./{met_versie(p)}' for p in scripts}}, indent=2)

oud = pagina.read_text(encoding='utf-8')
nieuw, n = re.subn(r'(<script type="importmap">\n).*?(\n</script>)', lambda m: m[1] + kaart + m[2], oud, flags=re.S)
nieuw, k = re.subn(r'(href|src)="(css/stijl\.css|js/app\.js)(\?v=\w+)?"', lambda m: f'{m[1]}="{met_versie(m[2])}"', nieuw)
if (n, k) != (1, 2):
    raise SystemExit('index.html ziet er anders uit dan verwacht; niets gewijzigd')
if nieuw != oud:
    pagina.write_text(nieuw, encoding='utf-8')
print('index.html bijgewerkt' if nieuw != oud else 'index.html was al bij')
