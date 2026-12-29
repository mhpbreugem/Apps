/* His data on GitHub, in one JSON file: in a secret gist, with the same token as his other apps on this phone,
   or in a private repository. The phone keeps a copy, so the app also works without a connection. */
const SY9 = window.SY9 = (() => {
  const FILE = 'two-months.json', NS = 'two-', mem = {};
  const get = k => { try { const v = localStorage.getItem(NS + k); if (v != null) return v; } catch (e) {} return k in mem ? mem[k] : null; };
  const put = (k, v) => { delete mem[k]; try { v == null ? localStorage.removeItem(NS + k) : localStorage.setItem(NS + k, v); return true; } catch (e) { if (v != null) mem[k] = v; return false; } };
  const read = k => { try { return JSON.parse(get(k)); } catch (e) { return null; } };
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  let busy = false, again = false, timer = 0, state = '', at = 0;

  const local = () => ({ v: 9, plan: read('plan'), own: read('own') || {}, hours: read('hours') });
  const good = o => !!o && o.v === 9 && !!o.plan && Array.isArray(o.plan.plan) && !!o.own && !!o.hours && Array.isArray(o.hours.p) && Array.isArray(o.hours.bk);
  const store = o => [['plan', o.plan], ['own', o.own], ['hours', o.hours]].map(([k, v]) => put(k, JSON.stringify(v))).every(Boolean);
  const ready = () => good(local());
  /* a file without a plan in it, as an earlier version could write it: the same as no file yet */
  const hollow = o => plain(o) && o.v === 9 && !o.plan && !o.hours;
  const parse = s => { try { return JSON.parse(s); } catch (e) { return 'unreadable'; } };

  /* ---- GitHub ---- */
  const b64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function api(path, opt = {}) {
    const r = await fetch('https://api.github.com' + path, { cache: 'no-store', ...opt, headers: { Authorization: 'Bearer ' + get('token'), Accept: 'application/vnd.github+json', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
    if (!r.ok) { const e = new Error('GitHub ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  const stamp = () => 'Two months, ' + new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const repo = {
    load: async () => {
      try { const f = await api('/repos/' + get('repo') + '/contents/' + FILE); return { sha: f.sha, data: parse(un64(f.content)) }; }
      catch (e) { if (e.status === 404) return { sha: null, data: null }; throw e; }
    },
    write: (data, sha) => api('/repos/' + get('repo') + '/contents/' + FILE, { method: 'PUT', body: JSON.stringify({ message: stamp(), content: b64(JSON.stringify(data, null, 1)), ...(sha ? { sha } : {}) }) }),
  };
  const gist = {
    load: async () => {
      if (!get('gist')) for (let n = 1; n <= 10; n++) { const l = await api('/gists?per_page=100&page=' + n), g = l.find(g => g.files && g.files[FILE]); if (g) { put('gist', g.id); break; } if (l.length < 100) break; }
      if (!get('gist')) return { sha: null, data: null };
      let g; try { g = await api('/gists/' + get('gist')); } catch (e) { if (e.status === 404) { put('gist', null); return { sha: null, data: null }; } throw e; }
      const f = g.files[FILE]; if (!f) return { sha: null, data: null };
      return { sha: g.updated_at, data: parse(f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content) };
    },
    write: async data => { const files = { [FILE]: { content: JSON.stringify(data) } }; if (get('gist')) return api('/gists/' + get('gist'), { method: 'PATCH', body: JSON.stringify({ files }) }); put('gist', (await api('/gists', { method: 'POST', body: JSON.stringify({ description: 'Two months, planner data', public: false, files }) })).id); },
  };
  const load = async () => { const f = await (get('repo') ? repo : gist).load(); return hollow(f.data) ? { ...f, data: null } : f; }, write = (data, sha) => (get('repo') ? repo : gist).write(data, sha);
  /* the link that another app of his made in this browser */
  const other = () => { try { const k = window.Android && Android.key ? JSON.parse(Android.key() || 'null') : null; if (k && k.t) return { t: k.t, r: k.r || '', n: 'in Chrome' }; } catch (e) {} for (const [k, n] of [['hours-gh', 'Hours'], ['kashi-gh', 'Kāshi'], ['mdr-gh', 'MDR']]) try { const t = localStorage.getItem(k); if (t) return { t, n }; } catch (e) {} return null; };

  /* Two devices changed something: take both. b = what both had, l = here, r = there. Where both changed the same thing, this device wins */
  function merge(b, l, r) {
    if (same(l, r) || same(b, r)) return l;
    if (same(b, l)) return r;
    if (plain(l) && plain(r)) {
      const o = {}; b = plain(b) ? b : {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) { const v = merge(b[k], l[k], r[k]); if (v !== undefined) o[k] = v; }
      return o;
    }
    if (Array.isArray(l) && Array.isArray(r)) {
      b = Array.isArray(b) ? b : [];
      const ids = A => A.every(x => plain(x) && x.id != null) && new Set(A.map(x => x.id)).size === A.length;
      if ([b, l, r].every(ids)) {
        const B = new Map(b.map(x => [x.id, x])), L = new Map(l.map(x => [x.id, x])), R = new Map(r.map(x => [x.id, x]));
        return [...l.map(x => x.id), ...r.map(x => x.id).filter(i => !L.has(i))].map(i => merge(B.get(i), L.get(i), R.get(i))).filter(x => x !== undefined);
      }
      if (![...l, ...r].some(x => plain(x) || Array.isArray(x))) return l;
      const J = A => new Set(A.map(x => JSON.stringify(x))), B = J(b), L = J(l), R = J(r);
      return [...l.filter(x => { const k = JSON.stringify(x); return R.has(k) || !B.has(k); }), ...r.filter(x => { const k = JSON.stringify(x); return !L.has(k) && !B.has(k); })];
    }
    return l;
  }

  const open = () => !!document.getElementById('ls9');
  /* Fetch, merge, save. What came from elsewhere is shown at once, never while a window is open. Only a changed plan loads the page again */
  async function sync() {
    /* never save before there is a plan here: he may be on the first screen, copying it from elsewhere */
    if (!get('token') || !ready()) return;
    if (busy) { again = true; return; }
    busy = true; state = 'busy';
    try {
      for (let n = 0; n < 4; n++) {
        const far = await load(), b0 = read('base'), base = good(b0) ? b0 : null, here = local();
        if (far.data && !good(far.data)) throw Object.assign(new Error('file'), { status: 'file' });
        const out = far.data ? merge(base, here, far.data) : here, news = !same(out, here);
        if (news && open()) { later(4000); break; }
        /* out holds all of theirs, so theirs is the new common ground. What is still only here goes up after loading again */
        if (news) {
          store(out); put('base', JSON.stringify(far.data));
          if (!SY9.live || !same(out.plan, here.plan)) { location.reload(); return; }
          SY9.live(); again = true; break;
        }
        if (!far.data || !same(out, far.data)) {
          try { await write(out, far.sha); }
          catch (e) { if ((e.status === 409 || e.status === 422) && n < 3) continue; throw e; }
        }
        put('base', JSON.stringify(out));
        break;
      }
      state = 'ok'; at = Date.now();
    } catch (e) {
      state = e.status === 401 || e.status === 403 ? 'token' : e.status === 404 ? 'repo' : e.status === 'file' ? 'file' : 'off';
    }
    busy = false;
    const m = document.getElementById('sy9'); if (m) m.textContent = says();
    if (again) { again = false; later(500); }
  }
  const later = ms => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  const says = () => ({ busy: 'Saving…', ok: 'Saved at ' + new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '.', token: 'GitHub does not accept the token. It may have expired: paste a new one.', repo: 'The place on GitHub was not found with this token.', file: 'The file ' + FILE + ' is damaged. Nothing was overwritten.', off: 'No connection. Your changes are on this phone and go up later.' })[state] || 'Not saved yet.';

  /* every change: wait until he stops tapping, then one commit */
  const dirty = () => { if (get('token')) later(12000); };
  document.addEventListener('visibilitychange', () => { if (get('token')) { clearTimeout(timer); sync(); } });
  addEventListener('online', () => later(800));

  /* the part of the settings window that is about his data */
  function box({ e6, row, bt9, go, P9 }) {
    if (!get('token')) return [e6('h3', '', { textContent: 'Your data', css: 'margin-top:14px' }), e6('p', 'ms9', { textContent: 'Kept in this browser only.', css: 'margin:0 0 4px' }), row(bt9('Connect to GitHub', () => { document.getElementById('ls9').remove(); door(() => location.reload()); }))];
    return [e6('h3', '', { textContent: 'Your data', css: 'margin-top:14px' }),
      e6('p', 'ms9', { textContent: says(), id: 'sy9', css: 'margin:0 0 4px' }),
      e6('p', 'ms9', { textContent: get('repo') ? 'Private repository ' + get('repo') : 'Secret gist on your GitHub, like your other apps', css: 'margin:0 0 4px;font-size:14px;overflow-wrap:anywhere' }),
      row(bt9('Save now', () => { sync(); go(); }), bt9('Change the link', () => { put('token', null); put('gist', null); put('base', null); location.reload(); })),
      /* Chrome hands the link to his own Android app, to that app only. There one tap uses it */
      !window.Android && /Android/.test(navigator.userAgent) ? row(bt9('Link the Android app', () => { location.href = hand(); })) : null].filter(Boolean);
  }
  const hand = () => 'intent://link#Intent;scheme=twomonths;package=io.github.mhpbreugem.twomonths;S.key=' + encodeURIComponent(get('token')) + ';S.repo=' + encodeURIComponent(get('repo') || '') + ';end';

  /* ---- changes to his plan that come with a new version ----
     The page is public and his plan is not, so such a change is sealed: it is encrypted, and the key is a text that only stands in his own plan.
     With another plan nothing opens and nothing happens. Each change is made once */
  const SEALED = [{ n: "admin-1", c: [["T1yG9L3RaWXHKoEN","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"],["wO7Rj/j0wiF7YOzb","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"],["xEN1KcVlZzp8umEZ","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"],["euyLPY9CFVEwn/8y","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"]] }];
  const step = (o, k) => Array.isArray(o) && plain(k) ? o.find(e => e && e.id === k.id) : o == null ? undefined : o[k];
  const at_ = (o, path) => path.slice(0, -1).reduce(step, o);
  const ACT = {
    set: (o, [path, v]) => { const p = at_(o, path); if (p) p[path[path.length - 1]] = v; },
    del: (o, [path]) => { const p = at_(o, path); if (p) delete p[path[path.length - 1]]; },
    before: (o, [path, a, b]) => { const l = path.reduce(step, o); if (!Array.isArray(l)) return; const i = l.findIndex(e => e.id === a); if (i < 0 || !l.some(e => e.id === b)) return; const [e] = l.splice(i, 1); l.splice(l.findIndex(e => e.id === b), 0, e); },
    swap: (o, [path, a, b]) => { const p = at_(o, path), l = p && p[path[path.length - 1]]; if (Array.isArray(l)) l.forEach((v, i) => { if (v === a) l[i] = b; }); },
    /* one project goes up in another: open tasks become tasks of the other one, hours that were logged go along */
    merge: (o, [from, into, sr]) => {
      const P = o.hours.p, F = P.find(p => p.id === from), T = P.find(p => p.id === into), w = o.own, L = o.plan.plan, pl = L.find(p => p.id === from); if (!F || !T) return;
      const dn = ((w.cx || {})[from] || {}).d || {}, te = (w.te || {})[from] || {}, add = [];
      if (pl) pl.g.forEach(s => s[1].forEach(t => { if (!dn[t[2]] && !(te.rm || []).includes(t[2])) add.push([t[2], t[1], (te.du || {})[t[2]] ?? t[7], (te.pd || {})[t[2]]]); }));
      (te.ad || []).forEach(t => { if (!dn[t.g] && !(te.rm || []).includes(t.g)) add.push([t.g, t.h, (te.du || {})[t.g], (te.pd || {})[t.g]]); });
      w.pr = [...(w.pr || []), ...add.map(([g, h, due, pd], i) => ({ id: 'u' + from + i, g, h, due: due || null, pd: pd || null, cat: T.cat, pid: into, pn: T.name, sr, ug: false }))];
      (w.win || []).forEach(e => { if (e.id === from) { e.id = into; e.n = T.name; } });
      for (const k in w.evp || {}) if (w.evp[k].pid === from) w.evp[k].pid = into;
      T.st = [...T.st, ...F.st]; o.hours.p = P.filter(p => p !== F); o.hours.bk.forEach(b => { if (b.p === from) b.p = into; });
      o.plan.plan = L.filter(p => p !== pl); ['cx', 'te'].forEach(k => { if (w[k]) delete w[k][from]; }); ['groups', 'stages'].forEach(k => { if (o.plan[k]) delete o.plan[k][from]; });
    },
    /* a source that became a project: its hours are hours of that project from now on */
    source: (o, [from, sr, pid]) => {
      const w = o.own, n = (o.hours.p.find(p => p.id === pid) || {}).name; if (!n) return; w.evp = { ...(w.evp || {}) };
      (w.pr || []).forEach(e => {
        if (e.sr !== from || e.pid) return; Object.assign(e, { sr, pid, pn: n }); if (!e.cal) return;
        for (const d in w.prl || {}) { w.prl[d] = w.prl[d].filter(l => { if (l.id !== e.id) return true; o.hours.bk.push({ id: 'mu' + e.id, d, h: l.qs.length, p: pid, n, t: null, qs: l.qs, at: l.at }); return false; }); if (!w.prl[d].length) delete w.prl[d]; }
        w.evp[e.ev] = { d: e.dn, h: e.h, sr, pid, lg: 1 }; e.gone = 1;
      });
      w.pr = (w.pr || []).filter(e => !e.gone);
      for (const k in w.evp) if (w.evp[k].sr === from) Object.assign(w.evp[k], { sr, pid });
    },
  };
  async function update() {
    const o = local(); if (!good(o) || !globalThis.crypto || !crypto.subtle) return; let ch = 0;
    const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    for (const u of SEALED) {
      if ((o.own.up9 || []).includes(u.n)) continue;
      find: for (const p of o.plan.plan) for (const c of p.y ? u.c : []) try {
        const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('two-' + u.n + '|' + p.y)), 'AES-GCM', false, ['decrypt']);
        const ops = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(c[0]) }, k, raw(c[1])))), t = JSON.parse(JSON.stringify(o));
        ops.forEach(([a, ...v]) => ACT[a](t, v)); t.own.up9 = [...(t.own.up9 || []), u.n];
        if (good(t)) { Object.assign(o, t); ch = 1; }
        break find;
      } catch (e) { /* not the key */ }
    }
    if (ch) { put('old', JSON.stringify(local())); store(o); }
  }

  /* first time, or without a token: one tap when another app is linked already, else a token */
  function door(start) {
    const D = document.createElement('main'), o_ = other(); D.id = 'door';
    D.innerHTML = '<h1>Two months</h1><p>Your plan is kept on your own GitHub, not in the app.</p>' +
      (o_ ? '<button id="do"></button><p class="small">Or with another token:</p>' : '') +
      '<label for="dt">GitHub token</label><input id="dt" type="password" autocomplete="off" placeholder="ghp_… or github_pat_…">' +
      '<label for="dr">Private repository, if you want one</label><input id="dr" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="name/planner-data">' +
      '<button id="dg">Open</button><p id="dm" role="status"></p>' +
      '<p class="small">Without a repository the plan goes in a secret gist, like your other apps. A gist is hidden, but anyone who has its link can read it. A private repository only opens for you.</p>' +
      '<p class="small"><a id="d2" target="_blank" rel="noopener">Make a token</a><a id="d1" target="_blank" rel="noopener">Make a repository</a></p>';
    document.body.append(D);
    const $ = i => D.querySelector('#' + i), say = t => { $('dm').textContent = t; };
    $('dr').value = get('repo') || '';
    const links = () => { const [o, n] = $('dr').value.trim().split('/'); $('d1').href = 'https://github.com/new?name=' + encodeURIComponent(n || 'planner-data') + '&visibility=private'; $('d2').href = n ? 'https://github.com/settings/personal-access-tokens/new?name=Two+months&description=Planner+data&contents=write&expires_in=366' + (o ? '&target_name=' + encodeURIComponent(o) : '') : 'https://github.com/settings/tokens/new?scopes=gist&description=Two+months'; };
    links(); $('dr').oninput = links;
    const enter = async o => { if (!store(o)) return say('This browser does not let me save. Turn off private browsing.'); D.remove(); await start(); later(300); };
    const go = async (t, r_) => {
      const r = t ? r_ || '' : $('dr').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/+$|\.git$/g, ''); t = t || $('dt').value.trim();
      if (r && !/^[\w.-]+\/[\w.-]+$/.test(r)) return say('Write the repository as name/repository.');
      if (!t) return say('Paste the token.');
      if ((get('repo') || '') !== r) { put('base', null); put('gist', null); }
      put('repo', r || null); put('token', t); D.querySelectorAll('button').forEach(b => b.disabled = true); say('Looking…');
      try {
        if (r) { const i = await api('/repos/' + r); if (!i.private) throw Object.assign(new Error('public'), { say: 'That repository is public: everybody could read your plan. Make it private first.' }); }
        const f = await load();
        if (f.data && good(f.data)) { const here = local(), o = good(here) ? merge(good(read('base')) ? read('base') : null, here, f.data) : f.data; if (!good(here)) put('base', JSON.stringify(f.data)); enter(o); return; }
        if (f.data) throw Object.assign(new Error('file'), { say: 'The file ' + FILE + ' there is not a plan of this app.' });
        if (ready()) { enter(local()); return; }
        return paste();
      } catch (e) {
        put('token', null);
        say(e.say || (e.status === 401 ? 'GitHub does not accept this token. It may have expired.' : e.status === 404 ? r ? 'Not found. Does the token have access to this repository?' : 'This token has no access to gists.' : e.status === 403 ? r ? 'The token may not read this repository. Give it Contents, read and write.' : 'This token has no access to gists.' : 'No connection to GitHub.'));
      }
      D.querySelectorAll('button').forEach(b => b.disabled = false);
    };
    if (o_) { $('do').textContent = 'Same GitHub as ' + o_.n; $('do').onclick = () => go(o_.t, o_.r); }
    $('dg').onclick = () => go(); $('dt').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    function paste() {
      D.innerHTML = '<h1>Bring your plan</h1><p>There is no plan on your GitHub yet. In the Claude version tap the three dots, then Copy. Paste it here.</p><textarea id="dp" rows="6" aria-label="Your plan"></textarea><button id="dg">Start</button><p id="dm" role="status"></p>';
      $('dg').onclick = () => { let o = null; try { o = JSON.parse($('dp').value.trim()); } catch (e) { return say('The text is not complete. Copy it again.'); } if (!good(o)) return say('That is not a copy from the planner.'); enter(o); };
    }
  }

  function start(run_) {
    const run = p => update().catch(() => {}).then(() => { run_(read('plan')); });
    const own = window.DATA9; if (own && good(own) && !ready()) store(own);
    if (ready() && (get('token') || own)) run().then(sync); else door(() => run());
  }
  return { get, put, start, dirty, box, sync, merge, says, later };
})();
