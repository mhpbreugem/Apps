"""Two months: python3 two-months/build.py puts src/ together in index.html and sw.js."""
import hashlib, pathlib
D = pathlib.Path(__file__).parent; S = D / 'src'
rd = lambda n: (S / n).read_text(encoding='utf-8').strip()
h = rd('page.html')
for k, n in (('__FONTS__', 'fonts.css'), ('__STYLE__', 'style.css'), ('__SYNC__', 'sync.js'), ('__APP__', 'app.js')):
    h = h.replace(k, rd(n).replace('</script', '<\\/script'))
v = hashlib.sha256(h.encode()).hexdigest()[:10]
(D / 'index.html').write_text(h + '\n', encoding='utf-8')
(D / 'sw.js').write_text(rd('sw.js').replace('__VER__', v) + '\n', encoding='utf-8')
print(f'{len(h)//1024} KB, version {v}')
