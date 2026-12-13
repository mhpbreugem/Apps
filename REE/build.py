#!/usr/bin/env python3
"""Assemble the single-file REE app: REE/src/ -> REE/index.html.

    python3 REE/build.py        then, to test the solver:  node REE/src/test.js

src/page.html   the page: board, popups, results, library, start screen
src/gen.js      solver: static noisy REE with CARA investors and normal shocks, any number of assets, shocks and types
src/models.js   landmark models of the library, keyed by bibkey
src/index.json  paper list of the library (bibkey, authors, year, title, topics), from the public literature tree
src/viewer.*    blueprint tab (blocks and unknowns of the solved model); src/base.css shared base styles
"""
import os
R = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(R, 'src', p), encoding='utf-8').read()
strip = lambda s: s[:s.index('if(typeof module')]          # drop the node export at the end of a script
html = rd('page.html')
for mark, text in (('@@BASE@@', rd('base.css')), ('@@VCSS@@', rd('viewer.css')), ('@@VJS@@', rd('viewer.js')),
                   ('@@GJS@@', strip(rd('gen.js'))), ('@@MJS@@', strip(rd('models.js'))),
                   ('@@IDX@@', rd('index.json').replace('</', '<\\/'))):
    assert html.count(mark) == 1, mark
    html = html.replace(mark, text)
assert '@@' not in html
open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(html)
print('built', len(html) // 1024, 'KB')
