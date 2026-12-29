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
    const enter = o => { if (!store(o)) return say('This browser does not let me save. Turn off private browsing.'); D.remove(); start(); };
    const go = async (t, r_) => {
      const r = t ? r_ || '' : $('dr').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/+$|\.git$/g, ''); t = t || $('dt').value.trim();
      if (r && !/^[\w.-]+\/[\w.-]+$/.test(r)) return say('Write the repository as name/repository.');
      if (!t) return say('Paste the token.');
      if ((get('repo') || '') !== r) { put('base', null); put('gist', null); }
      put('repo', r || null); put('token', t); D.querySelectorAll('button').forEach(b => b.disabled = true); say('Looking…');
      try {
        if (r) { const i = await api('/repos/' + r); if (!i.private) throw Object.assign(new Error('public'), { say: 'That repository is public: everybody could read your plan. Make it private first.' }); }
        const f = await load();
        if (f.data && good(f.data)) { const here = local(), o = good(here) ? merge(good(read('base')) ? read('base') : null, here, f.data) : f.data; if (!good(here)) put('base', JSON.stringify(f.data)); enter(o); later(300); return; }
        if (f.data) throw Object.assign(new Error('file'), { say: 'The file ' + FILE + ' there is not a plan of this app.' });
        if (ready()) { enter(local()); later(300); return; }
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
      $('dg').onclick = () => { let o = null; try { o = JSON.parse($('dp').value.trim()); } catch (e) { return say('The text is not complete. Copy it again.'); } if (!good(o)) return say('That is not a copy from the planner.'); enter(o); later(300); };
    }
  }

  function start(run) {
    const own = window.DATA9; if (own && good(own) && !ready()) store(own);
    if (ready() && (get('token') || own)) { run(read('plan')); sync(); } else door(() => run(read('plan')));
  }
  return { get, put, start, dirty, box, sync, merge, says, later };
})();
