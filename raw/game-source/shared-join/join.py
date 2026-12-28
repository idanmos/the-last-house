# Moves the code repeated in avenue.js, baked.js and stone-town-*.js into src/shared/.   python3 join.py <folder with src>
# Every cut is found by its first and last words and must stand exactly once, so a changed source stops the script and nothing is written.
import sys, re, shutil, os, json, hashlib
LEARN = '--learn' in sys.argv; cuts = [] # cuts.json: what was cut when I last read it. A cut with other words inside stops the script
root = sys.argv[1] + '/src/'; here = os.path.dirname(os.path.abspath(__file__)); out = {}
def load(f): out[f] = open(root + f, encoding='utf8').read()
def cut(f, a, b, new, keep=False):  # from a up to and with b
    s = out[f]; assert s.count(a) == 1, (f, s.count(a), a[:80]); i = s.index(a); j = s.index(b, i + len(a) if b != a else i); j += 0 if keep else len(b); cuts.append([f, a[:60], hashlib.sha1(s[i:j].encode()).hexdigest()]); out[f] = s[:i] + new + s[j:]
def one(f, a, new): cut(f, a, a, new)
AV, BK, SW, SP = 'city/avenue.js', 'engine/sites/baked.js', 'engine/sites/stone-town-worker.js', 'engine/sites/stone-town-page.js'
for f in (AV, BK, SW, SP): load(f)
U, T = '//@include shared/unpack.js\n', '//@include shared/traced-light.js\n'
INF, INFE = '  async function inflate(t) {', "\n  }\n"
for f in (AV, BK, SW): cut(f, INF, INFE, U)
cut(AV, '  function indices(z, o, n)', '\n', '')
for f in (AV, BK): cut(f, '  const img = (b64)', '\n', '')
cut(BK, '  const AT = [...', '\n', '')
cut(AV, "const z = await inflate(text || (await get(url)).split('\\n')[line]), b = [", 'I: indices(z, n * 28, ni) };', "return unpackPiece(await inflate(text || (await get(url)).split('\\n')[line]), n, ni);")
cut(BK, "      const z = await inflate(text || (await lines(url))[line]), b = [", 'c: b[2], I };', "      return unpackPiece(await inflate(text || (await lines(url))[line]), n, ni);")
# the page
cut(AV, '  let unpack; { const W = []', '}); }; }\n', T + "  const pool = workerPool(self_, jobs, (a, id) => a.line != null ? (/half/.test(a.url) ? 0 : 1) : id), unpack = (job, a) => pool(job, a.url ? { ...a, url: new URL(a.url, document.baseURI).href } : a);\n")
cut(BK, '  let unpack; { const W = []', '// one file is always read by the same worker\n', T + "  const unpack = workerPool(me, jobs, (a, id) => a.url ? a.url.length + a.url.charCodeAt(a.url.length - 9) : id, !phone && navigator.hardwareConcurrency > 5 ? 4 : 2);\n")
cut(SP, '  let unpack; { const wait', '  let unpack; { const wait', T + '  let unpack; { const wait')
TAB = '[90, 95, 100, 106, 113, 121, 131, 143, 157, 173, 187, 203, 217, 229, 239, 247, 254, 260, 265, 270]'
one(AV, 'let tick = 0; const AZ = ' + TAB + ';', 'let tick = 0;'); one(SP, ' const AZ = ' + TAB + ';', ''); cut(BK, '  const AZ = ' + TAB, '\n', '')
for f, a in ((AV, 'z = (Math.atan2(s[2], s[0])'), (BK, 'z = (Math.atan2(q[2], q[0])'), (SP, 'a = (Math.atan2(s[2], s[0])')): v = a[-5]; cut(f, ', ' + a, '/ 19, 0, 1);', '; U.uDayT.value = tracedHour(' + a.split('atan2(')[1][0] + ');')
G = '= new THREE.BufferGeometry(), i16'
cut(AV, 'const g ' + G, '(a.onUploadCallback = drop); }\n', 'const g = tracedGeometry(THREE, new Int16Array(a.buffer), new Int8Array(b.buffer), tints, q.n < 65536 ? new Uint16Array(I) : I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), c.r / c.sc); g.boundingBox = null;\n')
cut(BK, 'const g ' + G, '// on the graphics chip once is enough\n', 'const g = tracedGeometry(THREE, new Int16Array(a.buffer), new Int8Array(b.buffer), tints, a.length < 65536 * 12 ? new Uint16Array(I) : I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), c.r / c.sc);\n')
cut(SP, 'const g ' + G, 'g.setIndex(new THREE.BufferAttribute(r.I, 1));\n', 'const g = tracedGeometry(THREE, r.a, r.b, r.c, r.I);\n'); one(SP, ' [i16, i8, u8, g.index].forEach(free);', '')
cut(SP, '  const free = (o) =>', '\n', ''); out[SP] = re.sub(r'\bfree\(', 'freeOnUpload(', out[SP]); out[SP] = re.sub(r'forEach\(free\)', 'forEach(freeOnUpload)', out[SP])
# the material
for f, n in ((AV, 'street'), (BK, 'baked'), (SP, 'gamla')):
    cut(f, "const rep = (k, a, b) => { if (!sh[k].includes(a)) console.warn('%s material: no', a);" % n, '() => b); };', "rep = replacer(sh, '%s material');" % n if False else "const rep = replacer(sh, %s);" % ("TOWN.id + ' material'" if f == SP else "'%s material'" % n))
def light(f, stop, shade=''):
    s = out[f]; i = s.index('      let L = C.lights_fragment_begin'); j = s.index(stop, i); old = s[i:j]
    m = re.search(r'\* avSoft;\n      (.*?) \}\\n`\)', old, re.S); assert m, f
    nm = "TOWN.id + ' material'" if f == SP else "'%s material'" % ('street' if f == AV else 'baked')
    cuts.append([f, 'light', hashlib.sha1(old.encode()).hexdigest()]); out[f] = s[:i] + "      tracedLight(C, rep, %s, `%s`%s);\n" % (nm, m[1], shade) + s[j:]
END = "      rep('fragmentShader', '#include <lights_fragment_end>'"
light(AV, END); light(BK, END); light(SP, "      rep('fragmentShader', '#include <opaque_fragment>'", ", ' * smoothstep(-0.75, -0.2, gW1 - gW0)'")
for f in (AV, BK): cut(f, END, '#endif`);', '      sunThroughCloth(rep);')
known = here + '/cuts.json'
if LEARN: json.dump(cuts, open(known, 'w'), indent=1)
else:
    for a, b in zip(cuts, json.load(open(known))): assert a == b, ('changed since it was read, look at it again:', a)
os.makedirs(root + 'shared', exist_ok=True)
for f in ('unpack.js', 'traced-light.js'): shutil.copy(here + '/shared/' + f, root + 'shared/' + f)
for f, s in out.items(): open(root + f, 'w', encoding='utf8').write(s)
