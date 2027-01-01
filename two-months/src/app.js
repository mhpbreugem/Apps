function planner(K9) {
 "use strict";
 const WD = [ "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat" ], MN = [ "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" ], TAU = 2 * Math.PI, $ = i => document.getElementById(i), pad = n => String(n).padStart(2, "0"), copy = o => JSON.parse(JSON.stringify(o)), KEY = "two-hours", CATS = [ "Research", "Teaching", "Chair & Admin", "Chores", "Personal" ];
 const MON = 28;
 let DAYS = [], TD = 0, Q = 0;
 function amW(ms) {
  const F = amW.f || (amW.f = new Intl.DateTimeFormat("en-GB", {
   timeZone: "Europe/Amsterdam",
   hourCycle: "h23",
   year: "numeric",
   month: "numeric",
   day: "numeric",
   hour: "numeric",
   minute: "numeric",
   second: "numeric"
  })), o = {};
  for (const p of F.formatToParts(ms)) o[p.type] = +p.value;
  return new Date(o.year, o.month - 1, o.day, o.hour, o.minute, o.second);
 }
 function clock() {
  const n = amW(Date.now()), t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12);
  TD = MON + (t.getDay() + 6) % 7;
  Q = (60 * n.getHours() + n.getMinutes()) / 1440;
  DAYS = [ ...Array(105) ].map((_, i) => {
   const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - TD + i, 12);
   return {
    n: d.getDate(),
    wd: d.getDay(),
    w: WD[d.getDay()],
    mn: MN[d.getMonth()],
    id: d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
   };
  });
  return pad(n.getHours()) + ":" + pad(n.getMinutes());
 }
 clock();
 const P = id => S.p.find(p => p.id === id), tasks = p => (p.st || []).flatMap(s => (s.t || []).map(t => ({
  ...t,
  s: s.n
 })));
 let S;
 try {
  S = JSON.parse(SY9.get("hours"));
 } catch {}
 S.bk = S.bk || [];
 const past = [], save = () => {
  SY9.put("hours", JSON.stringify(S));
  SY9.dirty();
 };
 const change = f => {
  past.push(copy(S));
  if (past.length > 40) past.shift();
  f();
  S.bk = S.bk.filter(b => b.h > 0);
  save();
  draw();
 };
 const V = {
  k: 0,
  mo: 0,
  home: 1,
  all: 0,
  m: 0,
  p: null,
  wk: 0
 }, cats = () => CATS.filter(c => null != S.bud[c]), cap = () => Object.values(S.bud).reduce((a, b) => a + +b, 0) / 5 || 8, on = i => S.bk.filter(b => b.d === DAYS[i].id && P(b.p)).sort((a, b) => CATS.indexOf(P(a.p).cat) - CATS.indexOf(P(b.p).cat));
 const cv = $("stage"), X = cv.getContext("2d"), W = 360;
 let H = 700, A = {}, hits = [], drag = null, pop = null, note = "";
 const rgb = c => [ 1, 3, 5 ].map(n => parseInt(c.substr(n, 2), 16)), mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v * (1 - t) + rgb(b)[i] * t).toString(16).padStart(2, "0")).join("");
 let FF = "Jost";
 const mid_ = {}, capMid = () => mid_[FF] ??= (() => {
  X.textBaseline = "alphabetic";
  X.font = `400 100px ${FF},Jost,sans-serif`;
  const n = X.measureText("0").actualBoundingBoxAscent, c = X.measureText("H").actualBoundingBoxAscent;
  return (n < .8 * c ? (n + c) / 2 : n) / 200;
 })();
 const tx = (s, x, y, z, c, w = 400, al = "center", max) => {
  const jo = "Jost" === FF, m = jo ? 0 : capMid();
  X.fillStyle = c;
  X.font = `${w} ${z}px ${"plx" === FF && z >= 30 ? "plt" : FF},Jost,sans-serif`;
  X.textAlign = al;
  X.textBaseline = jo ? "middle" : "alphabetic";
  s = String(s);
  if (max && X.measureText(s).width > max) {
   while (s.length > 1 && X.measureText(s + "…").width > max) s = s.slice(0, -1);
   s = s.trim() + "…";
  }
  X.fillText(s, x, y + (jo ? .5 : m * z));
 };
 const seg = (a, b, c, d, s, w = 1) => {
  X.strokeStyle = s;
  X.lineWidth = w;
  X.beginPath();
  X.moveTo(a, b);
  X.lineTo(c, d);
  X.stroke();
 }, box = (x, y, w, h, c, r = 0, st) => {
  X.beginPath();
  X.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
  if (c) {
   X.fillStyle = c;
   X.fill();
  }
  if (st) {
   X.strokeStyle = st;
   X.lineWidth = 1.2;
   X.stroke();
  }
 };
 function draw() {
  FF = V.cmp ? "Jost" : (D[V.k] || {}).ff || "Jost";
  const t = clock(), r = Math.min(devicePixelRatio || 1, 3), cw = cv.clientWidth, ch = cv.clientHeight;
  if (!cw || !ch) return;
  H = ch / cw * W;
  cv.width = Math.round(cw * r);
  cv.height = Math.round(ch * r);
  X.setTransform(cw * r / W, 0, 0, cw * r / W, 0, 0);
  const n = V.m ? 63 : 35, c = Math.max(8, cap()), y0 = 66, y1 = H - 70, x0 = 64, hu = 228 / c;
  A = {
   n,
   c,
   y0,
   y1,
   x0,
   hu,
   u: (y1 - y0) / n,
   bg: "#0b0d10",
   ink: "#d5d8dd",
   dim: "#858b95",
   line: "#23272e",
   old: "#555b65",
   now: "#dd8a70"
  };
  const {bg} = A;
  X.fillStyle = bg;
  X.fillRect(0, 0, W, H);
  hits = [];
  home(t);
 }
 const IC = {
  Phone: "M6.5 3.5h3l1.5 4-2 1.6a12 12 0 0 0 5.9 5.9l1.6-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z",
  Messages: "M4 5.500h16v11h-9l-4.500 3.500v-3.500H4z",
  Camera: "M3.500 7.500h4l1.500-2.500h6l1.500 2.500h4v11.500h-17zM12 9.500a3.500 3.500 0 1 0 .01 0z",
  Browser: "M12 3.500a8.500 8.500 0 1 0 .01 0zM3.500 12h17M12 3.500c3 2.700 3 14.300 0 17M12 3.500c-3 2.700-3 14.300 0 17"
 };
 Object.keys(IC);
 const zone = (x, y, w, h, tap, hold) => hits.push({
  x,
  y,
  w,
  h,
  tap,
  hold
 });
 const D = [ {
  n: "Popup",
  f: "m1",
  ff: "lms",
  o: "m1",
  tr: "outline"
 } ];
 D.map(d => d.n);
 V.k = 0;
 V.f = null;
 const disc = (x, y, r, fill, st, w = 1) => {
  X.beginPath();
  X.arc(x, y, r, 0, TAU);
  if (fill) {
   X.fillStyle = fill;
   X.fill();
  }
  if (st) {
   X.strokeStyle = st;
   X.lineWidth = w;
   X.stroke();
  }
 };
 const qf = x => {
  x = Math.round(4 * x) / 4;
  const w = Math.floor(x), f = {
   0: "",
   .25: "¼",
   .5: "½",
   .75: "¾"
  }[x - w];
  return (w || !f ? w : "") + f;
 }, done = b => (b.qs || []).reduce((a, q) => a + (q || 0), 0) / 4;
 const slots = i => on(i).flatMap(b => Array.from({
  length: Math.max(Math.ceil(b.h), (b.qs || []).length)
 }, (_, j) => ({
  b,
  j,
  q: (b.qs || [])[j] || 0,
  p: P(b.p)
 })));
 let BG = "#070915", NOW = "#f69b64";
 let SC = 1, OX = 0;
 const fixed = b => !!(b.fix || !b.qs && (P(b.p) || {}).dt);
 const qOf = (b, j) => b.qs ? b.qs[j] || 0 : b.ok ? Math.max(0, Math.min(4, Math.round(4 * (+b.h - j)))) : 0;
 const hoursOf = i => slots(i).map(z => ({
  ...z,
  q: fixed(z.b) ? 4 : i > TD ? 0 : qOf(z.b, z.j)
 })).filter(z => z.q > 0).sort((a, b) => fixed(b.b) - fixed(a.b));
 const doneP = p => {
  if (ST.fz && ST.fz[p.id]) return window.TR.dn(p);
  const td = DAYS[TD].id, L = S.bk.filter(b => b.p === p.id), v = b => b.fix ? b.d < td ? +b.h : 0 : b.qs ? done(b) : b.ok ? +b.h : 0, here = L.filter(b => "m" === String(b.id)[0]), old = L.filter(b => "m" !== String(b.id)[0]);
  return Math.max(tasks(p).reduce((a, t) => a + (+t.d || 0), 0), old.reduce((a, b) => a + v(b), 0)) + here.reduce((a, b) => a + v(b), 0);
 }, useP = (p, i, h, r, ps) => {
  const k = ps && (ST.ps = ST.ps || {})[p.id + "-" + i];
  return Math.min("number" === typeof k ? k : h, r);
 };
 const PLIST = () => S.p.filter(p => !p.done && !p.arch && !p.dt && CATS.includes(p.cat)).sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat));
 let ST = {};
 try {
  ST = JSON.parse(SY9.get("own")) || {};
 } catch {}
 ST.push = ST.push || {};
 ST.notes = ST.notes || [];
 const keepS = () => {
  SY9.put("own", JSON.stringify(ST));
  SY9.dirty();
 };
 const F10 = {};
 const wkH = () => {
  const o = {};
  for (let i = MON; i <= TD; i++) hoursOf(i).forEach(z => {
   const p = P(z.b.p);
   if (p) o[p.cat] = (o[p.cat] || 0) + z.q / 4;
  });
  return o;
 }, wkP = id => {
  let s = 0;
  for (let i = MON; i <= TD; i++) hoursOf(i).forEach(z => {
   if (z.b.p === id) s += z.q / 4;
  });
  return s;
 };
 Object.assign(F10, (() => {
  const CH0 = [];
  ST.link = ST.link || {};
  ST.add = ST.add || [];
  ST.use = ST.use || {};
  ST.nm = ST.nm || {};
  ST.hide = ST.hide || {};
  const CH = () => [ ...CH0, ...ST.add ].filter(c => !ST.hide[c.k]).map(c => ({
   ...c,
   ...ST.nm[c.k] || {}
  })).sort((a, b) => "RTANGP".indexOf(a.p) - "RTANGP".indexOf(b.p)).map((c, i) => ({
   ...c,
   no: i + 1
  }));
  const fit = (s, z, w, wt = 400, mn = 9.5) => {
   X.font = `${wt} ${z}px ${FF},Jost`;
   const q = X.measureText(s).width;
   return q > w ? Math.max(mn, z * w / q) : z;
  };
  let sty = {};
  const HB = {
   R: [ 212, 78, 54 ],
   T: [ 27, 88, 54 ],
   A: [ 155, 62, 38 ],
   N: [ 331, 62, 50 ],
   G: [ 46, 80, 42 ],
   P: [ 252, 62, 62 ]
  };
  const hs = (h, d = 0, q = 1) => `hsl(${h[0]} ${h[1] * q}% ${Math.max(4, Math.min(97, h[2] + d))}%)`;
  const CK = {
   Research: "R",
   Teaching: "T",
   "Chair & Admin": "N",
   Personal: "P",
   Chores: "C"
  }, XI = {};
  const PJ = () => S.p.filter(p => !p.done && !p.arch && CATS.includes(p.cat)).sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat)), chatOf = p => CH().find(c => c.h && c.h === p.name);
  ST.dl = ST.dl || {};
  ST.ps = ST.ps || {};
  const pgr = p => {
   let r = doneP(p);
   const dn = r;
   let left_ = 0, cur = -1;
   const st = (p.st && p.st.length ? p.st : [ {
    n: "Ongoing",
    t: []
   } ]).map((s, i) => {
    const h = (s.t || []).reduce((a, t) => a + (+t.h || 0), 0), ps = "passed" === s.g;
    let f = ps ? 1 : 0;
    const u = useP(p, i, h, r, ps);
    r -= u;
    let h_ = h;
    if (!ps) {
     const n5 = n5St(p, i);
     if (n5) {
      f = n5.f;
      left_ += n5.l;
      h_ = n5.h;
     } else {
      f = h ? u / h : 0;
      left_ += h - u;
     }
     if (cur < 0 && f < 1) cur = i;
    }
    return {
     n: s.n,
     h: h_,
     f,
     ps
    };
   });
   return {
    st,
    dn,
    left: left_,
    cur: cur < 0 ? st.length - 1 : cur,
    all: cur < 0,
    pct: Math.round(st.reduce((a, s) => a + s.f, 0) / st.length * 100),
    dl: ST.dl[p.id]
   };
  };
  const pC = p => {
   const L = PJ().filter(q => q.cat === p.cat), i = Math.max(0, L.findIndex(q => q.id === p.id)), b = HB[CK[p.cat]] || [ 222, 14, 50 ];
   return [ b[0] + [ 0, -14, 12, -24, 20, -7, 28, 6 ][i % 8], b[1], b[2] + [ 0, 5, -5, -2, 4, -8, 2, -10 ][i % 8] ];
  };
  const aP = p => {
   const c = chatOf(p);
   return {
    id: "j-" + p.id,
    n: c8P(p.name),
    s: p.name.length <= 4 ? p.name : p.name.slice(0, 2),
    ic: c ? c.ic : XI[p.name],
    h: pC(p),
    go: () => {
     V.pj = p.id;
     draw();
    },
    p
   };
  };
  const busy = () => PJ().sort((a, b) => wkP(b.id) - wkP(a.id) || pgr(b).pct - pgr(a).pct);
  ST.plan = ST.plan || {};
  ST.ord = ST.ord || [];
  const NW = 104, bas = () => new Date(DAYS[MON].id + "T12:00"), wkOf = d => Math.round((new Date(d + "T12:00") - bas()) / 864e5) / 7, dAt = w => new Date(+bas() + 6048e5 * w), dS = w => {
   const d = dAt(w);
   return d.getDate() + " " + MN[d.getMonth()];
  };
  const FB = () => S.bk.filter(b => b.fix && P(b.p)).map(b => ({
   d: b.d,
   h: +b.h,
   p: b.p,
   n: P(b.p).name
  }));
  const ongo = p => (p.st || []).length < 2;
  const sched = act_ => {
   const ok_ = p => !act_ || actI().includes(p.id), par = act_ && !ST.seq;
   const B = FB(), fx = Array(NW).fill(0), o = wkH(), t0 = (TD - MON) / 7, out = {}, load = Array.from({
    length: NW
   }, () => ({}));
   B.forEach(b => {
    const w = Math.floor(wkOf(b.d));
    if (w >= 0 && w < NW) fx[w] += b.h;
   });
   const tot = cats().reduce((a, c) => a + +S.bud[c], 0) || 40;
   cats().forEach(c => {
    const L = PJ().filter(p => p.cat === c && !p.dt && ok_(p)).map(p => {
     const g = pgr(p), q = ST.plan[p.id] || {};
     return {
      p,
      g,
      left: g.left,
      on_: ongo(p),
      s: q.s ? Math.max(0, wkOf(q.s)) : 0,
      r: +q.h || 0,
      seg_: []
     };
    }), st = L.filter(q => q.on_), se = L.filter(q => !q.on_).sort((a, b) => {
     const i = ST.ord.indexOf(a.p.id), j = ST.ord.indexOf(b.p.id);
     return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || b.g.pct - a.g.pct || a.left - b.left;
    });
    for (let w = 0; w < NW; w++) {
     let cap = Math.max(0, +S.bud[c] * (1 - fx[w] / tot) - (w ? 0 : o[c] || 0));
     if (cap < .2) continue;
     const pos = f => w + (w ? f : t0 + f * (1 - t0)), want = st.map(q => q.left > .05 && w + 1 > q.s ? Math.min(q.left, q.r || q.g.left / 26) : 0), sm = want.reduce((a, b) => a + b, 0), k = sm > cap ? cap / sm : 1;
     st.forEach((q, i) => {
      const h = want[i] * k;
      if (h > 0) {
       q.left -= h;
       cap -= h;
       q.seg_.push([ pos(0), pos(1), h ]);
       load[w][c] = (load[w][c] || 0) + h;
      }
     });
     let off = 0;
     const c2 = cap;
     if (par) {
      let A = se.filter(q => q.left >= .05 && w + 1 > q.s), g_ = A.map(() => 0);
      for (let it = 0; it < 6 && cap > .02; it++) {
       const op = A.map((q, i) => i).filter(i => A[i].left - g_[i] > .02 && !(A[i].r && g_[i] >= A[i].r - .01));
       if (!op.length) break;
       const sh = cap / op.length;
       op.forEach(i => {
        const h = Math.min(sh, A[i].left - g_[i], A[i].r ? A[i].r - g_[i] : 1e9);
        g_[i] += h;
        cap -= h;
       });
      }
      A.forEach((q, i) => {
       const h = g_[i];
       if (h < .02) return;
       const f = q.left - h < .05 ? Math.max(.15, Math.min(1, h / (c2 / Math.max(1, A.length)))) : 1;
       q.left -= h;
       q.seg_.push([ Math.max(q.s, pos(0)), pos(f), h ]);
       load[w][c] = (load[w][c] || 0) + h;
      });
     } else se.forEach(q => {
      if (q.left < .05 || cap < .05 || w + 1 <= q.s) return;
      const h = Math.min(q.left, cap, q.r || 1e9);
      q.left -= h;
      cap -= h;
      const e = q.r ? h / c2 : off + h / c2;
      q.seg_.push([ Math.max(q.s, pos(q.r ? 0 : off)), pos(q.r ? 1 : Math.min(1, e)), h ]);
      if (!q.r) off = e;
      load[w][c] = (load[w][c] || 0) + h;
     });
    }
    L.forEach(q => {
     const m = [];
     q.seg_.forEach(s => {
      const l = m[m.length - 1];
      if (l && s[0] - l[1] < .02) l[1] = s[1]; else m.push([ s[0], s[1] ]);
     });
     out[q.p.id] = {
      m,
      sg: q.seg_,
      s: m.length ? m[0][0] : null,
      e: m.length ? m[m.length - 1][1] : null,
      open: q.left > .05,
      g: q.g,
      on_: q.on_,
      late: q.g.dl && m.length && (q.left > .05 || m[m.length - 1][1] > wkOf(q.g.dl) + 1 / 7)
     };
    });
   });
   PJ().filter(p => p.dt && ok_(p)).forEach(p => {
    const D_ = B.filter(b => b.p === p.id).map(b => wkOf(b.d)).sort((a, b) => a - b);
    out[p.id] = {
     fix: D_,
     m: [],
     s: D_[0] ?? null,
     e: D_.length ? D_[D_.length - 1] + 1 / 7 : null,
     g: pgr(p)
    };
   });
   return {
    o: out,
    fx,
    B,
    load
   };
  };
  const gzN = d => V.gz || d;
  const actI = () => {
   if (ST.act) return ST.act.filter(P);
   const N = K9.active, L = PJ().filter(p => N.includes(p.name));
   return (L.length > 2 ? L : busy().slice(0, 7)).map(p => p.id);
  }, isA = p => actI().includes(p.id), AC = () => PJ().filter(isA);
  const mst = q => {
   if (!q || q.on_ || q.fix || !q.sg) return [];
   let c = 0;
   const at_ = v => {
    let r = v;
    for (const [a, b, h] of q.sg) {
     if (r <= h + 1e-6) return a + (b - a) * r / h;
     r -= h;
    }
    return null;
   };
   return q.g.st.flatMap(s => {
    const l = s.ps ? 0 : s.h * (1 - s.f);
    if (l < .05) return [];
    c += l;
    return [ {
     n: s.n,
     h: c,
     w: at_(c)
    } ];
   });
  }, hN = h => h < 10 ? qf(h) : String(Math.round(h));
  const w0_ = () => (TD - MON + Q) / 7;
  const FIG = (f, s) => () => {
   sty = {};
   FF = s.ff;
   const n = gzN(s.n || 26), a = w0_(), Z = sched(1), L = AC().sort((x, y) => CATS.indexOf(x.cat) - CATS.indexOf(y.cat)), bg = s.bg || BG, ink = "#e6e9f0", sub = s.sub, grid = mix(ink, bg, .87), xl = 56, xr = W - 16, y0 = 116, y1 = H - 72, G = {
    L,
    Z,
    n,
    a,
    xl,
    xr,
    y0,
    y1,
    bg,
    ink,
    sub,
    grid,
    s,
    yA: w => y0 + (w - a) / n * (y1 - y0),
    in_: w => null != w && w < a + n,
    cw: (xr - xl) / Math.max(1, L.length),
    cx: i => xl + (xr - xl) / L.length * (i + .5)
   };
   f(G);
  };
  const curve = (G, p) => {
   const q = G.Z.o[p.id];
   let l = q.g.left;
   const P_ = [ [ G.a, l ] ];
   if (q.fix) {
    G.Z.B.filter(b => b.p === p.id).sort((a, b) => a.d < b.d ? -1 : 1).forEach(b => {
     const w = wkOf(b.d);
     P_.push([ w, l ]);
     l = Math.max(0, l - b.h);
     P_.push([ w + 1 / 7, l ]);
    });
    return P_;
   }
   (q.sg || []).forEach(([a, b, h]) => {
    P_.push([ a, l ]);
    l = Math.max(0, l - h);
    P_.push([ b, l ]);
   });
   return P_;
  };
  const MM = (G, p) => {
   const q = G.Z.o[p.id];
   return mst(q).map((m, i) => ({
    ...m,
    i,
    rest: Math.max(0, q.g.left - m.h)
   })).filter(m => G.in_(m.w));
  };
  const AM = G => G.L.flatMap(p => MM(G, p).map(m => ({
   ...m,
   p,
   c: G.col(p),
   y: G.yA(m.w),
   own: m.h - (m.i ? mst(G.Z.o[p.id])[m.i - 1].h : 0)
  }))).sort((a, b) => a.w - b.w), mW = (s, z, w = 400) => {
   X.font = `${w} ${z}px ${FF},Jost`;
   return X.measureText(s).width;
  };
  const stF = (q, i = 0) => {
   const L = q.g.st.filter(s => !s.ps && s.h * (1 - s.f) >= .05);
   return L[i] ? L[i].f : 0;
  }, prF = q => {
   const t = q.g.dn + q.g.left;
   return t ? q.g.dn / t : 0;
  }, later4 = (G, e) => G.L.filter(p => !e || p.id !== e.p.id).map(p => [ p, AM(G).find(m => m.p.id === p.id) ]).sort((a, b) => (a[1] ? a[1].w : 99) - (b[1] ? b[1].w : 99)), say2 = (G, p, m) => {
   const q = G.Z.o[p.id];
   return m ? m.n : q.fix ? dS(q.s) + " to " + dS(q.e - 1 / 7) : q.on_ ? "every week" : "later";
  };
  let z3 = {}, HOT = "#ff7a62", z3Ex = () => !ST.dlo && !Object.keys(ST.dl).length, z3Row = p => ST.dl[p.id] || (z3Ex() && z3.ex ? z3.ex[p.id] : null), z3L = (G, mx = 8) => {
   const end = p => {
    const M = mst(G.Z.o[p.id]), l = M[M.length - 1];
    return l ? l.w : null;
   };
   if (z3Ex()) {
    z3.ex = z3.ex || {};
    const N_ = G.L.filter(p => null != end(p) && null == z3.ex[p.id]).sort((a, b) => end(a) - end(b));
    N_.forEach(p => {
     const k = Object.keys(z3.ex).length, v = [ .6, -1.3, 1.3, null, -2, 1.6 ][k % 6];
     z3.ex[p.id] = null == v ? "" : dAt(Math.max(G.a + .7, end(p) + v)).toLocaleDateString("sv");
    });
   }
   return later4(G).slice(0, mx).map(([p, m]) => {
    const q = G.Z.o[p.id], d = q.fix || q.on_ ? null : z3Row(p), e = end(p), dl = d ? wkOf(d) + 1 / 7 : null, o = {
     p,
     m,
     q,
     c: G.col(p),
     nm: aP(p).n,
     sub: say2(G, p, m),
     f: m ? stF(q) : prF(q),
     s: m ? hN(m.h) : qf(Math.round(q.g.left)),
     F: prF(q),
     S: qf(Math.round(q.g.left)),
     e,
     dl,
     d
    };
    if (null != dl) {
     o.days = null == e ? -200 : Math.round(7 * (dl - e));
     o.late = o.days < 0;
     o.pr = Math.max(.15, Math.min(1.6, ((e ?? dl + 20) - G.a) / Math.max(.2, dl - G.a)));
     if (o.late) {
      const P_ = curve(G, p);
      let v = P_[P_.length - 1][1];
      for (let i = 1; i < P_.length; i++) if (dl <= P_[i][0]) {
       const a = P_[i - 1], b = P_[i];
       v = b[0] > a[0] ? a[1] + (b[1] - a[1]) * Math.max(0, dl - a[0]) / (b[0] - a[0]) : b[1];
       break;
      }
      o.sh = Math.max(1, Math.round(v));
     }
     o.t = o.late ? null == e ? "too late" : -o.days + (-1 === o.days ? " day late" : " days late") : o.days + (1 === o.days ? " day free" : " days free");
    } else o.t = "";
    return o;
   });
  };
  const j1H = p => S.bk.reduce((s, b) => s + (b.p === p.id && b.d === n9D() && !fixed(b) ? n6q(b) : 0), 0), j1Hex = c => {
   const o = X.fillStyle;
   X.fillStyle = "#888888";
   X.fillStyle = c;
   const v = X.fillStyle;
   X.fillStyle = o;
   return "string" === typeof v && "#" === v[0] ? v : "#888888";
  }, j1P = (G, all) => {
   const fx = p => p.dt || (G.Z.o[p.id] || {}).fix, A = G.L.filter(p => !fx(p)), T_ = PLIST().filter(p => !A.some(q => q.id === p.id) && !p.dt && !S.bk.some(b => b.p === p.id && b.fix));
   return (all ? [ ...A, ...T_ ] : [ ...A, ...T_.filter(p => j1H(p) > 0) ]).map(p => ({
    p,
    n: aP(p).n,
    c: G.L.some(q => q.id === p.id) ? G.col(p) : j1Hex(hs(pC(p), 10, .8)),
    h: j1H(p)
   }));
  };
  const satD = d => {
   const t = new Date(d + "T12:00:00Z");
   return t.getUTCDay() ? d : (t.setUTCDate(t.getUTCDate() - 1), t.toISOString().slice(0, 10));
  }, n9D = () => satD(V.td && V.td.d || DAYS[TD].id), k2Td = p => b => b.d === n9D() && b.p === p.id && !fixed(b), k2G = (G, L) => CATS.map(c => {
   const Q = L.filter(l => l.p.cat === c);
   return {
    c,
    Q,
    h: Q.reduce((s, l) => s + l.h, 0)
   };
  }).filter(g => g.Q.length);
  const n1Q = b => (b.qs || []).reduce((s, q) => s + (+q || 0), 0) / 4, n7S = () => [ 1, 2, 4, 8 ].includes(ST.qs) ? ST.qs : 4, n7H = () => n7S() / 4, n7P = (p, id, d, q, n) => {
   let b = S.bk.find(b => b.p === p.id && b.d === d && (b.sk || null) === (id || null) && b.qs && !b.fix && "m" === String(b.id)[0]);
   if (!b) S.bk.push(b = {
    id: "m" + Date.now().toString(36) + S.bk.length,
    d,
    h: 1,
    p: p.id,
    n: n || p.name,
    t: null,
    qs: [],
    ...id ? {
     sk: id
    } : {}
   });
   while (q > 0) {
    const k = b.qs.length - 1;
    if (k < 0 || b.qs[k] >= 4) b.qs.push(0);
    const i = b.qs.length - 1, v = Math.min(4 - b.qs[i], q);
    b.qs[i] += v;
    q -= v;
   }
   b.h = b.qs.length;
  }, n7M = (p, ok, d, q) => {
   [ ...S.bk ].reverse().forEach(b => {
    if (q <= 0 || b.p !== p.id || b.d !== d || fixed(b) || !ok(b)) return;
    if (b.qs) {
     for (let i = b.qs.length - 1; i >= 0 && q > 0; i--) {
      const v = Math.min(q, b.qs[i] || 0);
      b.qs[i] -= v;
      q -= v;
     }
     while (b.qs.length && !b.qs[b.qs.length - 1]) b.qs.pop();
     b.h = b.qs.length;
    } else if (b.ok) {
     const v = Math.min(q, Math.round(4 * b.h));
     b.h -= v / 4;
     q -= v;
    }
   });
   S.bk = S.bk.filter(b => b.p !== p.id || b.h > 0);
  }, n7X = (p, a, b, q = n7H()) => {
   const T = n1T(p), A = T.find(t => t.id === a), B = T.find(t => t.id === b);
   if (!A || !B || a === b || A.fin || B.fin) return 0;
   const m = Math.min(q, Math.max(0, A.h - A.d));
   if (m < .01) return 0;
   const E_ = n5E();
   [ [ A, A.h - m ], [ B, B.h + m ] ].forEach(([t, h]) => {
    h = Math.round(100 * h) / 100;
    h === t.h0 ? delete E_[t.id] : E_[t.id] = h;
   });
   return m;
  }, n5N = () => ST.nd = ST.nd || {}, n5E = () => ST.eh = ST.eh || {}, n6q = b => b.qs ? n1Q(b) : b.ok ? +b.h || 0 : 0, n6Pt = p => S.bk.filter(b => b.p === p.id && !fixed(b) && b.d <= DAYS[TD].id && n6q(b) > 0), n6Dn = p => n6Pt(p).reduce((s, b) => s + n6q(b), 0) + Object.values((ST.be || {})[p.id] || {}).reduce((a, b) => a + b, 0), n1K = (p, b) => {
   if (b.sk) return b.sk;
   const A = (p.st || []).flatMap(s => s.t || []);
   return (A.find(t => t.id === b.t) || A.find(t => t.n === b.n) || {}).id;
  }, n1T = p => {
   const fz = (ST.fz || {})[p.id], A = [], nd = n5N(), eh = n5E(), be = (ST.be || {})[p.id] || {}, hd = S.h10 && S.h10.dn || {};
   (p.st || []).forEach((s, i) => (s.t || []).forEach((t, j) => {
    const h0 = +t.h || 0;
    A.push({
     id: t.id,
     n: t.n,
     h0,
     h: eh[t.id] ?? h0,
     s: s.n,
     i,
     j,
     no: i + 1 + "." + (j + 1),
     old: 0,
     key: 0,
     pool: 0,
     td: 0,
     dl: t.dl,
     own: +t.d || 0,
     ps: "passed" === s.g,
     m: nd[t.id] ?? (hd[t.id] ? 1 : void 0)
    });
   }));
   n6Pt(p).forEach(b => {
    const t = A.find(t => t.id === n1K(p, b));
    if (!t) return;
    const q = n6q(b);
    t.key += q;
    if (b.d === n9D()) t.td += q;
   });
   if (fz) A.forEach(t => t.d = t.key + (be[t.id] || 0)); else {
    let r = doneP(p);
    (p.st || []).forEach((s, i) => {
     if ("passed" !== s.g) return;
     let u = useP(p, i, (s.t || []).reduce((a, t) => a + (+t.h || 0), 0), r, true);
     r -= u;
     A.filter(t => t.i === i).forEach(t => {
      t.pool = Math.min(u, t.h0);
      u -= t.pool;
     });
    });
    A.forEach(t => {
     if (t.ps) return;
     t.old = Math.max(t.key, t.own);
     r -= t.old;
    });
    r = Math.max(0, r);
    A.forEach(t => {
     if (!t.ps) {
      t.pool = Math.min(r, Math.max(0, t.h0 - t.old));
      r -= t.pool;
     }
     t.d = t.ps ? Math.max(t.pool, t.key) : t.old + t.pool;
    });
   }
   A.forEach(t => {
    t.nd = !!t.m;
    t.fin = void 0 !== t.m ? !!t.m : t.ps || !fz && void 0 === eh[t.id] && t.h0 > 0 && t.d >= t.h0 - .01;
    t.left = t.fin ? 0 : Math.max(0, t.h - t.d);
    t.ex = t.d + t.left;
   });
   return A;
  }, n6E = (p, T = n1T(p)) => {
   const fz = (ST.fz || {})[p.id], ok = new Set(T.map(t => t.id)), E = [], F = [];
   n6Pt(p).forEach(b => {
    const q = n6q(b), k = n1K(p, b);
    ok.has(k) ? E.push({
     b,
     d: b.d,
     q,
     t: k,
     g: !!b.gs
    }) : fz || "-" === k ? E.push({
     b,
     d: b.d,
     q,
     t: null
    }) : F.push({
     b,
     d: b.d,
     q
    });
   });
   if (fz) E.be = {
    ...(ST.be || {})[p.id] || {}
   }; else {
    F.sort((a, b) => a.d < b.d ? -1 : 1);
    const c = T.map(t => t.pool), all = F.reduce((a, b) => a + b.q, 0);
    let e = Math.max(0, c.reduce((a, b) => a + b, 0) - all);
    T.forEach((t, i) => {
     const u = Math.min(e, c[i]);
     c[i] -= u;
     e -= u;
    });
    F.forEach(f => {
     let q = f.q;
     c.forEach((v, i) => {
      if (q <= .01 || c[i] <= .01) return;
      const u = Math.min(q, c[i]);
      c[i] -= u;
      q -= u;
      E.push({
       b: f.b,
       d: f.d,
       q: u,
       t: T[i].id,
       g: true
      });
     });
     if (q > .01) E.push({
      b: f.b,
      d: f.d,
      q,
      t: null,
      g: true
     });
    });
    const o = {};
    T.forEach(t => {
     const v = t.d - E.filter(e => e.t === t.id).reduce((a, e) => a + e.q, 0);
     if (v > .01) o[t.id] = v;
    });
    const v = doneP(p) - T.reduce((a, t) => a + t.d, 0) - E.filter(e => !e.t).reduce((a, e) => a + e.q, 0);
    if (v > .01) o["-"] = v;
    E.be = o;
   }
   return E.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
  }, n6Fz = p => {
   if ((ST.fz = ST.fz || {})[p.id]) return;
   const T = n1T(p), E = n6E(p, T), by = new Map;
   T.forEach(t => {
    if (t.fin) n5N()[t.id] = {
     o: 0
    };
   });
   E.forEach(e => by.has(e.b) ? by.get(e.b).push(e) : by.set(e.b, [ e ]));
   by.forEach((L, b) => {
    L.slice(1).forEach((e, i) => S.bk.push({
     ...b,
     id: b.id + "x" + i,
     h: e.q,
     qs: void 0,
     ok: 1,
     sk: e.t || "-",
     gs: e.g ? 1 : void 0
    }));
    if (L.length > 1) {
     delete b.qs;
     b.ok = 1;
     b.h = L[0].q;
    }
    b.sk = L[0].t || "-";
    if (L[0].g) b.gs = 1;
   });
   (ST.be = ST.be || {})[p.id] = E.be;
   ST.fz[p.id] = 1;
   keepS();
   save();
  }, n6Tk = p => (p.st || []).flatMap(s => s.t || []), n6Do = (p, f) => {
   n6Fz(p);
   const sn = () => JSON.stringify([ p.st, S.bk.filter(b => b.p === p.id), ST.nd || {}, ST.eh || {}, ST.be ]), a = sn();
   f();
   S.bk = S.bk.filter(b => b.p !== p.id || b.h > 0);
   if (sn() === a) return;
   (TR.u = TR.u || []).push([ p.id, a ]);
   if (TR.u.length > 60) TR.u.shift();
   save();
   keepS();
   draw();
   TR.go();
  }, n6Id = () => "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), TR = {
   p: null,
   s: null,
   x: null,
   u: [],
   go() {}
  }, n5St = (p, i) => {
   if (S.bk.some(b => b.p === p.id && b.fix)) return null;
   const Q = n1T(p).filter(t => t.i === i);
   if (!Q.length) return null;
   const l = Q.reduce((s, t) => s + t.left, 0), d = Q.reduce((s, t) => s + t.d, 0);
   return {
    l,
    h: l + d,
    f: l < .01 ? 1 : d / (l + d)
   };
  }, n5Lf = p => (p.st || []).reduce((s, q, i) => {
   const n = "passed" === q.g ? null : n5St(p, i);
   return s + (n ? n.l : 0);
  }, 0), n9R = (G, L) => {
   const day = n9D(), dd = d => Math.round((new Date(day + "T12:00") - new Date(d + "T12:00")) / 864e5), I = [];
   L.forEach((l, li) => {
    const p = l.p, T = n1T(p).filter(t => !t.ps), nx = T.find(t => !t.fin), W_ = {}, PL = {};
    S.bk.forEach(b => {
     if (b.p !== p.id || fixed(b) || b.d > day) return;
     const k = T.some(t => t.id === n1K(p, b)) ? n1K(p, b) : nx ? nx.id : "-";
     if (n6q(b)) {
      if (!W_[k] || W_[k] < b.d) W_[k] = b.d;
     } else if (b.d === day) PL[k] = 1;
    });
    const dl = z3Row(p), g = dl ? dd(dl) : null, ds = null != g && g <= 0 && g > -60 ? 8 : 0, lp = Math.max(0, ...Object.values(W_).map(d => 40 - 2 * dd(d)));
    const C_ = T.filter(t => !t.fin && (t === nx || PL[t.id] || W_[t.id] && dd(W_[t.id]) < 15));
    (C_.length ? C_ : [ null ]).forEach(t => {
     const k = t ? t.id : "-";
     I.push([ p.id, t && t.id, (PL[k] ? 100 : 0) + (W_[k] ? Math.max(0, 40 - 2 * dd(W_[k])) : 0) + (t && t === nx ? .8 * lp + 6 : 0) + (t ? ds : 0) - (T.length < 2 && !PL[k] ? 22 : 0) - .01 * li ]);
    });
   });
   I.sort((a, b) => b[2] - a[2]);
   const P_ = [];
   I.forEach(i => P_.includes(i[0]) || P_.push(i[0]));
   return {
    P: P_,
    I: I.map(i => [ i[0], i[1] ])
   };
  }, c1T = {
   Research: "#3d9bff",
   Teaching: "#ffbe1a",
   "Chair & Admin": "#ff4f8b",
   Personal: "#2fd575",
   Chores: "#8B5E3C"
  }, c1R = [ "#78c1b7", "#75c0c3", "#76becd", "#7cbbd6", "#85b8dd", "#91b4e0", "#9db0e2", "#a9ace0", "#b5a8dc", "#c0a4d5", "#c9a1cc", "#d19fc2", "#d79eb6", "#db9eaa", "#dd9e9e", "#dca092", "#daa388", "#d5a780", "#cdab7b" ], c1S = {
   Research: [ "#addfff", "#9fd1f2", "#92c3e4", "#84b5d6", "#77a8c8", "#6a9bba", "#5e8dad", "#51819f" ],
   Teaching: [ "#efd4a3", "#bea475", "#8f7649" ],
   "Chair & Admin": [ "#fcc5de", "#e3adc6", "#ca96ae", "#b27f97", "#9a6980" ],
   Personal: [ "#b7e5bf", "#88b591", "#5c8664" ]
  }, c1I = p => {
   const A = PLIST(), i = A.findIndex(q => q.id === p.id);
   return i < 0 ? 18 : Math.round(18 * i / Math.max(1, A.length - 1));
  }, c1J = p => PLIST().filter(q => q.cat === p.cat).findIndex(q => q.id === p.id), C1P = {
   groups: {
    col: p => c1T[p.cat] || "#a9aeba",
    now: "#f0a878"
   },
   accent: {
    col: () => "#a7adb9",
    sel: "#e8b48a",
    now: "#e8b48a",
    hot: "#e8b48a"
   },
   row: {
    col: p => c1R[c1I(p) % 19],
    now: "#eef1f8"
   },
   shades: {
    col: p => {
     const L = c1S[p.cat] || [ "#a9aeba" ];
     return L[Math.max(0, c1J(p)) % L.length];
    },
    now: "#f0a878"
   },
   navy: {
    col: () => "#93a9d1",
    sel: "#d8b665",
    now: "#d8b665",
    hot: "#d8b665",
    quiet: "#51638a"
   }
  }, c4T = p => {
   const T = n1T(p), D = doneP(p), E = D + n5Lf(p), St = [];
   T.forEach(t => {
    let s = St.find(s => s.i === t.i);
    if (!s) St.push(s = {
     i: t.i,
     s: t.s,
     d: 0,
     e: 0
    });
    s.d += t.d;
    s.e += t.ex;
   });
   return {
    D,
    E,
    St,
    f: E ? D / E : 0
   };
  }, c6M = K9.taskNames, c6S = n => c6S0(n).slice(0, 15), c6S0 = n => {
   if (c6M[n]) return c6M[n];
   if (n.length < 16) return n;
   const w = n.split(/ (?:and|of|for|with|to|in|on) /)[0].replace(/^(The|A|An) /, "").split(" ");
   let o = w[0];
   for (const v of w.slice(1)) {
    if ((o + " " + v).length > 15) break;
    o += " " + v;
   }
   return o;
  }, c6P = p => {
   const v = (ST.pz || {})[p.id];
   return null != v ? !!v : "Research" === p.cat && !K9.open.includes(p.name);
  }, c7D = (G, L, P_) => {
   L.forEach(l => l.c = P_.col(l.p));
   if (!V.td.rk) {
    V.td.rk = n9R(G, L);
    V.td.tch = V.td.p;
    if (V.td.p && !L.some(l => l.p.id === V.td.p)) V.td.p = null;
    const R = V.td.rk.P.filter(id => {
     const l = L.find(l => l.p.id === id);
     return !c6P(l.p) || l.h || id === V.td.p;
    }), p = V.td.p;
    V.td.od = p ? [ p, ...R.filter(x => x !== p) ] : R;
    if (!p) V.td.p = R[0];
   }
   V.scr = V.pgs = null;
   L.forEach(l => {
    const t = c4T(l.p);
    l.lf = Math.max(0, t.E - t.D);
    l.dn = t.D;
   });
   const by = id => L.find(l => l.p.id === id), A = V.td.od.map(by).filter(l => l && !c6P(l.p) || l && l.h || l && l.p.id === V.td.p), o = by(V.td.p) || A[0] || L[0];
   if (!A.includes(o)) A.push(o);
   const g = k2G(G, L.filter(l => A.includes(l)));
   return {
    A,
    o,
    g,
    Q: g.flatMap(q => q.Q),
    mx: Math.max(1, ...A.map(l => l.lf))
   };
  }, c7N = l => {
   const T = n1T(l.p), k = V.td.nx = V.td.nx || {}, ok = t => t && !t.fin;
   let t = T.find(t => t.id === k[l.p.id]);
   if (!ok(t)) {
    const r = V.td.rk.I.filter(i => i[0] === l.p.id).map(i => T.find(t => t.id === i[1])).find(ok);
    t = r || T.find(ok);
    if (t) k[l.p.id] = t.id;
   }
   return {
    t,
    T
   };
  }, c7T = (l, t, T) => t && T.length > 1 ? c6S(t.n) : l.n, c8Nm = K9.names, c8P = n => c8Nm[n] || (n.length < 6 ? n : n.split(" ")[0].slice(0, 5)), c8Dy = n => {
   const q = new Date(DAYS[TD].id + "T12:00");
   q.setDate(q.getDate() + n);
   return {
    id: q.toLocaleDateString("sv"),
    n: q.getDate(),
    w: q.getDay(),
    m: q.getMonth()
   };
  }, c8Cl = (G, p) => {
   const q = P(p);
   return q ? G.P_.col(q) : "#999fac";
  }, c9T = (x, b, k, c, s, t, G) => {
   X.beginPath();
   X.moveTo(x, b - 1.75 * k);
   X.lineTo(x + k, b);
   X.lineTo(x - k, b);
   X.closePath();
   X.lineJoin = "round";
   X.fillStyle = mix(c, G.bg, .6);
   X.fill();
   X.strokeStyle = s ? "#ffffff" : c;
   X.lineWidth = 1.2;
   X.stroke();
   if (t) tx(t, x, b - .48 * k, fit(t, .95 * k, 1.05 * k, 600, 7), "#ffffff", 600);
  }, g0Off = id => Math.round((new Date(id + "T12:00") - new Date(DAYS[TD].id + "T12:00")) / 864e5), l0Seed = (G, D) => {
   ST.lt = [];
  }, l0H = it => S.bk.filter(b => b.lt === it.i && b.d === n9D()).reduce((a, b) => a + n6q(b), 0), l0I = (G, D, L) => {
   if (!ST.lt) l0Seed(G, D);
   return ST.lt.filter(it => !it.f).map(it => {
    const p = P(it.p);
    if (!p) return;
    const l = L.find(l => l.p.id === it.p) || {
     p,
     n: c8P(p.name),
     c: c8Cl(G, it.p)
    };
    if (it.n) return {
     it,
     l,
     a: 1,
     n: it.n,
     h: it.h || .5,
     hd: l0H(it),
     c: l.c
    };
    const T = n1T(p), t = it.t ? T.find(t => t.id === it.t) : null;
    if (it.t && (!t || t.fin)) return;
    return {
     it,
     l,
     t,
     n: t && T.length > 1 ? c6S(t.n) : l.n,
     h: Math.min(it.h || 2, t ? Math.max(.25, t.left) : 2),
     hd: t ? t.td : l.h || 0,
     c: l.c
    };
   }).filter(Boolean).sort((a, b) => a.it.g - b.it.g);
  }, l0Dl = it => {
   const q = [ it.dl, P(it.p) && z3Row(P(it.p)) ].filter(Boolean).sort()[0];
   return q ? g0Off(q) : null;
  }, l0Q = (G, D, L) => {
   const I = l0I(G, D, L);
   I.forEach(q => q.dd = l0Dl(q.it));
   const has = p => I.some(q => q.it.p === p && !q.a), V_ = D.Q.filter(l => {
    const d = z3Row(l.p), k = d ? g0Off(d) : null;
    return null != k && k <= 14 && k >= -14 && !has(l.p.id);
   }).map(l => {
    const {t, T} = c7N(l);
    return t || T.length < 1 ? {
     it: {
      i: "v" + l.p.id,
      p: l.p.id,
      t: t ? t.id : null,
      g: 0,
      v: 1
     },
     l,
     t,
     n: c7T(l, t, T),
     h: 2,
     hd: t ? t.td : l.h || 0,
     c: l.c,
     dd: g0Off(z3Row(l.p))
    } : null;
   }).filter(Boolean), due = q => null != q.dd && q.dd <= 14, E = [ ...I.filter(due), ...V_ ].sort((a, b) => a.dd - b.dd);
   E.forEach(q => q.due = 1);
   return [ ...E, ...I.filter(q => !due(q)) ];
  }, l6Cat = [ "Research", "Teaching", "Chair", "Personal", "Chores" ], l6P = D => D.Q.filter(l => !c6P(l.p)).slice().sort((a, b) => l6Cat.findIndex(c => String(a.p.cat).startsWith(c)) - l6Cat.findIndex(c => String(b.p.cat).startsWith(c))), l6Days = (G, D, a, n) => {
   const M = {}, R = [];
   for (let i = a; i < a + n; i++) {
    const c = c8Dy(i);
    M[c.id] = {
     i,
     c,
     h: [],
     b: null,
     bn: [],
     t: [],
     tn: []
    };
    R.push(M[c.id]);
   }
   const col = id => c8Cl(G, id);
   S.bk.forEach(b => {
    const m = M[b.d];
    if (!m) return;
    if (fixed(b)) {
     m.b = col(b.p);
     m.bn.push(b.n);
    } else if (m.i <= 0) {
     let h = n6q(b);
     while (h > 0) {
      m.h.push({
       c: col(b.p),
       f: Math.min(1, h)
      });
      h -= 1;
     }
    }
   });
   (ST.lt || []).filter(x => !x.f && x.dl).forEach(x => {
    const m = M[x.dl];
    if (m) {
     m.t.push(col(x.p));
     const p = P(x.p);
     m.tn.push(x.n || (p ? c8P(p.name) : ""));
    }
   });
   D.Q.forEach(l => {
    const d = z3Row(l.p), m = d && M[d];
    if (m) {
     m.t.push(l.c);
     m.tn.push(l.n);
    }
   });
   return R;
  }, l6Tri = (x, y, k, c) => c9T(x, y + .8 * k, k, c, 0, "", {
   bg: "#0a0b0e"
  }), l7Br = (id, y0) => id >= y0 + "-12-21" && id <= y0 + 1 + "-01-03", l7Calc = (G, D) => {
   const BUD = 800, td = new Date(DAYS[TD].id + "T12:00"), y0 = td.getMonth() >= 8 ? td.getFullYear() : td.getFullYear() - 1, s = new Date(y0, 8, 1, 12), a = Math.round((s - td) / 864e5), n = Math.round((new Date(y0 + 1, 5, 30, 12) - s) / 864e5) + 1, R = l6Days(G, D, a, n);
   let tot = 0, el = 0, done = 0;
   const wk = {}, mo = [];
   R.forEach((m, i) => {
    m.br = l7Br(m.c.id, y0);
    m.h_ = m.i <= 0 ? m.h.reduce((p, h) => p + h.f, 0) : 0;
    if (!m.br) {
     tot++;
     if (m.i <= 0) el++;
    }
    done += m.h_;
    const w = Math.floor((i + (s.getDay() + 6) % 7) / 7);
    (wk[w] = wk[w] || {
     h: 0,
     d: 0,
     br: 0,
     past: m.i <= 0
    }).h += m.h_;
    wk[w].d += m.br ? 0 : 1;
    const k = (m.c.m + 4) % 12;
    mo[k] = mo[k] || {
     h: 0,
     d: 0,
     el: 0,
     m: m.c.m
    };
    mo[k].h += m.h_;
    if (!m.br) {
     mo[k].d++;
     if (m.i <= 0) mo[k].el++;
    }
   });
   let c = 0;
   R.forEach(m => {
    if (!m.br) c++;
    m.pace = BUD * c / tot;
   });
   const by = BUD * el / tot, left = (tot - el) / 7;
   return {
    BUD,
    R,
    n,
    tot,
    el,
    done,
    by,
    need: left > 0 ? (BUD - done) / left : 0,
    pc: el / tot,
    wk: Object.values(wk),
    mo,
    br: R.some(m => 0 === m.i && m.br),
    ib: R.findIndex(m => m.br),
    ie: R.map(m => m.br).lastIndexOf(true),
    now: R.findIndex(m => 0 === m.i)
   };
  }, l8Data = (G, D) => {
   const P = l7Calc(G, D);
   let c = 0;
   const cum = P.R.map(m => c += m.br ? 0 : 1);
   P.tOf = h => {
    const need = h / P.BUD * P.tot;
    let i = cum.findIndex(v => v >= need);
    return i < 0 ? 1 : (i + (need > 0 ? 1 : 0)) / P.n;
   };
   const col = {};
   P.fx = 0;
   S.bk.forEach(b => {
    if (fixed(b) && P.R.some(m => m.c.id === b.d)) P.fx += +b.h || 0;
   });
   P.R.forEach(m => m.h.forEach(h => {
    if (m.i <= 0) col[h.c] = (col[h.c] || 0) + h.f;
   }));
   P.cols = Object.entries(col).sort((a, b) => b[1] - a[1]);
   return P;
  }, l9C = [ {
   x: "f0",
   mn: "left",
   l: "f0",
   pal: [ "#2E7D4F", "#CB7239", "#4F8AD0", "#85888F" ],
   c: {
    F: 1,
    CH: "p1"
   }
  } ], n22Mine = q => q.a ? b => b.lt === q.it.i : q.t ? b => !b.lt && n1K(q.l.p, b) === q.t.id : b => !b.lt && "-" === (n1K(q.l.p, b) || "-"), n22Day = (q, d) => {
   const m = n22Mine(q);
   return S.bk.reduce((s, b) => s + (b.p === q.l.p.id && b.d === d && !fixed(b) && m(b) ? n6q(b) : 0), 0);
  }, n22U = (lb, f) => {
   f.lb = lb;
   V.td.u = V.td.u || [];
   V.td.u.push(f);
   if (V.td.u.length > 80) V.td.u.shift();
  }, n22Snap = (p, d) => {
   const sel = b => b.d === d && b.p === p.id && !fixed(b), o = JSON.stringify(S.bk.filter(sel));
   return () => change(() => {
    S.bk = S.bk.filter(b => !sel(b)).concat(JSON.parse(o));
   });
  }, n22Add = (q, k, day) => {
   const p = q.l.p, d = day || n9D();
   n6Fz(p);
   const back = n22Snap(p, d);
   change(() => {
    if (!q.a) return n7P(p, q.t && q.t.id, d, k, q.t ? q.t.n : p.name);
    let b = S.bk.find(b => b.lt === q.it.i && b.d === d && b.qs && "m" === String(b.id)[0]);
    if (!b) S.bk.push(b = {
     id: "m" + Date.now().toString(36) + S.bk.length,
     d,
     h: 1,
     p: p.id,
     n: q.n,
     t: null,
     qs: [],
     sk: "x" + q.it.i,
     lt: q.it.i
    });
    for (let r = k; r > 0; ) {
     let i = b.qs.length - 1;
     if (i < 0 || b.qs[i] >= 4) {
      b.qs.push(0);
      i++;
     }
     const v = Math.min(4 - b.qs[i], r);
     b.qs[i] += v;
     r -= v;
    }
    b.h = b.qs.length;
   });
   n22U("+" + qf(k / 4) + " h " + q.n, back);
   V.last = p.id;
   draw();
  }, n22Take = (q, k, day) => {
   const p = q.l.p, d = day || n9D();
   n6Fz(p);
   const had = n22Day(q, d);
   if (had <= 0) return;
   const back = n22Snap(p, d);
   change(() => n7M(p, n22Mine(q), d, k));
   n22U("−" + qf(had - n22Day(q, d)) + " h " + q.n, back);
   draw();
  }, n22Undo = () => {
   const e = (V.td.u || []).pop();
   if (!e) return;
   if ("function" === typeof e) e(); else {
    const [p, o] = e;
    change(() => {
     S.bk = S.bk.filter(b => !k2Td(p)(b)).concat(JSON.parse(o));
    });
   }
   draw();
  }, n22Ico = (k, cx, cy, r, c, lw = 1.7) => {
   X.strokeStyle = c;
   X.fillStyle = c;
   X.lineWidth = lw;
   X.lineCap = X.lineJoin = "round";
   X.beginPath();
   const L = (a, b) => X.lineTo(cx + a * r, cy + b * r), M = (a, b) => X.moveTo(cx + a * r, cy + b * r);
   if ("undo" === k) {
    M(-.35, -.75);
    L(-.8, -.3);
    L(-.35, .15);
    X.stroke();
    X.beginPath();
    M(-.8, -.3);
    L(.2, -.3);
    X.bezierCurveTo(cx + 1.05 * r, cy - .3 * r, cx + 1.05 * r, cy + .75 * r, cx + .15 * r, cy + .75 * r);
    L(-.25, .75);
    X.stroke();
   } else if ("up" === k) {
    M(-.75, .35);
    L(0, -.4);
    L(.75, .35);
    X.stroke();
   } else if ("down" === k) {
    M(-.75, -.35);
    L(0, .4);
    L(.75, -.35);
    X.stroke();
   } else if ("play" === k) {
    M(-.45, -.7);
    L(.7, 0);
    L(-.45, .7);
    X.closePath();
    X.fill();
   } else if ("stop" === k) X.fillRect(cx - .55 * r, cy - .55 * r, 1.1 * r, 1.1 * r); else if ("plus" === k) {
    M(-.6, 0);
    L(.6, 0);
    M(0, -.6);
    L(0, .6);
    X.stroke();
   } else if ("minus" === k) {
    M(-.6, 0);
    L(.6, 0);
    X.stroke();
   }
  }, n22Key = (G, x, y, w, h, o) => {
   box(x, y, w, h, void 0 === o.fill ? mix(G.ink, G.bg, .84) : o.fill, Math.min(9, h / 2.8));
   const ink = o.ink || "#ffffff";
   if (o.ico) n22Ico(o.ico, o.s ? x + 12 : x + w / 2, y + h / 2, o.r || 6, ink);
   if (o.s) tx(o.s, o.ico ? x + 22 : x + w / 2, y + h / 2, fit(o.s, o.size || 12.5, w - (o.ico ? 27 : 4), 600, 8), ink, 600, o.ico ? "left" : "center");
   if (void 0 !== o.fn) {
    zone(x - 2, y - 2, w + 4, h + 4, o.fn || (() => {}));
    hits[hits.length - 1].tk = o.fn ? o.tk || {
     k: "key"
    } : {
     k: "off"
    };
   }
  }, n22Sheet = (label, paint) => {
   let el = document.getElementById("ls9");
   if (el) el.remove();
   el = e6("div", "n22", {
    at: {
     role: "dialog",
     "aria-label": label
    }
   });
   el.id = "ls9";
   const shut = () => {
    el.remove();
    draw();
   }, go = () => {
    const s = el.scrollTop;
    el.replaceChildren(...paint(go, shut).filter(Boolean));
    el.scrollTop = s;
   };
   go();
   el.style.pointerEvents = "none";
   setTimeout(() => el.style.pointerEvents = "", 380);
   document.body.append(el);
  }, n23Quad = (o, bw, th, a, b, col) => {
   if (b <= a) return;
   const ox = o.x - o.nx * bw / 2, oy = o.y - o.ny * bw / 2, pt = (d, e) => {
    const t = e * (1 + (bw / 2 - d) * (o.k || 0));
    return [ ox + o.nx * d + o.tx * t, oy + o.ny * d + o.ty * t ];
   };
   X.beginPath();
   [ pt(a, -th / 2), pt(b, -th / 2), pt(b, th / 2), pt(a, th / 2) ].forEach(([x, y], i) => i ? X.lineTo(x, y) : X.moveTo(x, y));
   X.closePath();
   X.fillStyle = col;
   X.fill();
  }, n23Year = (G, D) => {
   const P = l8Data(G, D), wk = [];
   P.R.forEach((d, x) => {
    if (!wk.length || 1 === d.c.w) wk.push([]);
    wk[wk.length - 1].push({
     d,
     x
    });
   });
   const cats = Object.values(c1T);
   const W_ = wk.filter(a => a.some(o => !o.d.br || o.d.h_ || o.x === P.now)).map(a => {
    const c = {}, w = {
     a,
     h: 0,
     bl: 0,
     t: [],
     now: a.some(o => o.x === P.now),
     past: a[0].x <= P.now,
     d0: a[0].d.c.id
    };
    a.forEach(({d}) => {
     w.h += d.h_;
     if (d.b) w.bl++;
     w.t.push(...d.t);
     if (d.i <= 0) d.h.forEach(h => c[h.c] = (c[h.c] || 0) + h.f);
    });
    w.c = [ ...cats, ...Object.keys(c).filter(k => !cats.includes(k)) ].map(k => [ k, c[k] || 0 ]).filter(o => o[1]);
    const first = a.find(o => 1 === o.d.c.n);
    w.m = (first || a[0]).d.c.m;
    w.start = !!first;
    return w;
   });
   if (W_[0]) W_[0].start = true;
   return {
    P,
    W_
   };
  }, n45In = () => {
   V.in9 = 1;
   V.wide = () => !window.Android && innerWidth >= 1e3 && innerWidth > 1.15 * innerHeight;
   addEventListener("resize", () => draw());
   {
    const o = document.createElement("div");
    o.id = "hv9";
    document.body.append(o);
    const of = () => {
     o.style.opacity = 0;
     cv.style.cursor = "";
    };
    cv.addEventListener("pointermove", e => {
     if (!document.body.classList.contains("pc") || "touch" === e.pointerType) return of();
     const b = cv.getBoundingClientRect(), u = b.width / W, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, h = [ ...hits ].reverse().find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
     if (!h) return of();
     cv.style.cursor = "pointer";
     Object.assign(o.style, {
      opacity: 1,
      left: b.left + h.x * u + "px",
      top: b.top + h.y * u + "px",
      width: h.w * u + "px",
      height: h.h * u + "px"
     });
    });
    cv.addEventListener("pointerleave", of);
   }
   const cl = () => {
    const b = document.querySelector("#ls9 .dn8");
    if (b) {
     b.click();
     return true;
    }
    return false;
   };
   window.tone9 = () => {
    const e = document.getElementById("ls9");
    if (e) e.remove();
    V.l9 = null;
    draw();
   };
   window.back9 = cl;
   try {
    matchMedia("(prefers-color-scheme:dark)").addEventListener("change", () => {
     if (!ST.th) window.tone9();
    });
   } catch (e) {}
   new MutationObserver(() => {
    const e = document.getElementById("ls9"), o = document.getElementById("vl9"), on = e && V.bare && !(V.lv > 1 && e.dataset.l9);
    if (on && !o) {
     const d = document.createElement("div"), t0 = Date.now();
     d.id = "vl9";
     d.onclick = () => {
      if (Date.now() - t0 > 380) cl();
     };
     e.before(d);
    } else if (!on && o) o.remove();
   }).observe(document.body, {
    childList: true
   });
   addEventListener("keydown", e => {
    if ("Escape" === e.key) cl();
   });
   window.TWO = {
    resume() {
     V.eQ = null;
     const e = document.getElementById("ls9");
     if (!e) draw(); else if (/^(Day|Events)$/.test(e.getAttribute("aria-label")) && V.evg) V.evg(); else if ("Screen time" === e.getAttribute("aria-label") && V.ugo) V.ugo();
    },
    use(j) {
     if (V.usF) V.usF(j);
    },
    back() {
     if (!document.getElementById("ls9")) return 0;
     cl();
     return 1;
    }
   };
   setInterval(() => {
    if (!document.hidden && !document.getElementById("ls9") && !V.sr) window.TWO.resume();
   }, 6e4);
   {
    const de = document.documentElement, isF = () => !!(document.fullscreenElement || document.webkitFullscreenElement), ask = de.requestFullscreen || de.webkitRequestFullscreen;
    let was = 0, g = null;
    const mk = (x, y, k, c) => "d" === k ? '<circle cx="' + (x + 9) + '" cy="' + (y + 9) + '" r="9" fill="' + c + '"/>' : "s" === k ? '<rect x="' + x + '" y="' + y + '" width="18" height="18" rx="3.5" fill="' + c + '"/>' : '<path d="M' + (x + 9) + " " + (y + 1) + 'l9 16.500h-18z" fill="' + c + '" stroke="' + c + '" stroke-width="1.500" stroke-linejoin="round"/>', show = () => {
     if (g) return;
     const d = new Date;
     g = document.createElement("button");
     g.id = "gt9";
     g.type = "button";
     g.setAttribute("aria-label", "Start in full screen");
     g.innerHTML = '<svg viewBox="0 0 66 66" aria-hidden="true">' + [ [ "d", "#2E7D4F" ], [ "d", "#2E7D4F" ], [ "d", "#85888F" ], [ "s", "#CB7239" ], [ "s", "#CB7239" ], [ "s", "#7B4FB3" ], [ "d", "#4F8AD0" ], [ "t", "#C4323C" ], [ "d", "#2E7D4F" ] ].map(([k, c], i) => mk(i % 3 * 24, 24 * Math.floor(i / 3), k, c)).join("") + "</svg><b>" + d.toLocaleDateString("en-GB", {
      weekday: "long"
     }) + "</b><span>" + d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long"
     }) + "</span><i>Start</i>";
     g.onclick = () => {
      const x = g;
      g = null;
      x.remove();
      if (ask && !isF()) try {
       const r = ask.call(de, {
        navigationUI: "hide"
       });
       if (r && r.catch) r.catch(() => {});
      } catch (e) {}
     };
     document.body.append(g);
    }, ch = () => {
     if (isF()) {
      was = 1;
      return;
     }
     if (was && matchMedia("(pointer:coarse)").matches) show();
    };
    document.addEventListener("fullscreenchange", ch);
    document.addEventListener("webkitfullscreenchange", ch);
    addEventListener("keydown", e => {
     if (g && ("Enter" === e.key || " " === e.key)) {
      e.preventDefault();
      g.click();
     }
    });
    if (!isF() && !window.Android && !V.wide()) show();
   }
   {
    let s = null, raf = 0, on = 0, wt = 0;
    const lim = (o, m = 0) => Math.max(V.g8.a - m, Math.min(V.g8.b + m, o)), at = e => {
     const r = cv.getBoundingClientRect();
     return [ (e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.width * W ];
    }, ok = () => V.g8 && V.tn && V.bare && !document.getElementById("ls9"), to = (o, ms) => {
     cancelAnimationFrame(raf);
     const a = V.sr || 0, b = lim(Math.round(o)), t0 = performance.now();
     if (matchMedia("(prefers-reduced-motion:reduce)").matches || Math.abs(b - a) < .01) {
      on = 0;
      V.sr = b;
      return draw();
     }
     on = 1;
     const st = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      V.sr = a + (b - a) * (1 - (1 - k) ** 3);
      if (k < 1) {
       V.g8.f();
       raf = requestAnimationFrame(st);
      } else {
       on = 0;
       V.sr = b;
       draw();
      }
     };
     raf = requestAnimationFrame(st);
    };
    V.to9 = o => to(o, Math.min(700, 320 + 30 * Math.abs(o - (V.sr || 0))));
    addEventListener("pointerdown", e => {
     s = null;
     if (e.target !== cv || !ok()) return;
     const [x, y] = at(e);
     if (y < V.g8.y || y > V.g8.z) return;
     cancelAnimationFrame(raf);
     s = {
      x,
      y,
      o: V.sr || 0,
      t: [],
      m: 0,
      st: on
     };
     on = 0;
    }, true);
    addEventListener("pointermove", e => {
     if (!s) return;
     const [x, y] = at(e);
     if (!s.m) {
      if (Math.hypot(x - s.x, y - s.y) < 8) return;
      s.m = Math.abs(y - s.y) >= Math.abs(x - s.x) ? 1 : 2;
      s.y = y;
      drag = null;
      clearTimeout(V.ht);
     }
     if (2 === s.m) return;
     s.t.push([ performance.now(), y ]);
     if (s.t.length > 7) s.t.shift();
     const o = s.o - (y - s.y) / V.g8.rh, c = lim(o);
     V.sr = c + .25 * (o - c);
     if (!s.f) {
      s.f = 1;
      requestAnimationFrame(() => {
       if (s) s.f = 0;
       V.g8.f();
      });
     }
    }, true);
    const up = e => {
     if (!s) return;
     const q = s;
     s = null;
     if (!q.m && !q.st) return;
     drag = null;
     clearTimeout(V.ht);
     e.stopImmediatePropagation();
     if (2 === q.m) return;
     const a = q.t[0], z = q.t[q.t.length - 1], v = a && z && z[0] > a[0] && performance.now() - z[0] < 90 ? (z[1] - a[1]) / (z[0] - a[0]) / V.g8.rh : 0;
     to((V.sr || 0) - 230 * v, 430);
    };
    addEventListener("pointerup", up, true);
    addEventListener("pointercancel", up, true);
    cv.addEventListener("wheel", e => {
     if (!ok()) return;
     e.preventDefault();
     cancelAnimationFrame(raf);
     V.sr = lim((V.sr || 0) + e.deltaY / 90);
     V.g8.f();
     clearTimeout(wt);
     wt = setTimeout(() => to(V.sr, 200), 130);
    }, {
     passive: false
    });
   }
   window.dump9 = () => {
    const P = window.PLAN9 && {
     ...window.PLAN9,
     fixed: Object.values((V.sk || {}).FX || {}).map(({c, ...e}) => e)
    };
    return JSON.stringify({
     v: 9,
     ...P ? {
      plan: P
     } : {},
     own: ST,
     hours: S
    });
   };
   window.load9 = s => {
    let o = null;
    try {
     o = JSON.parse(String(s || "").trim());
    } catch (e) {}
    if (!o || 9 !== o.v || !o.own || !o.hours || !Array.isArray(o.hours.p) || !Array.isArray(o.hours.bk)) return "That is not a copy from this app.";
    try {
     localStorage.setItem("two-before", window.dump9());
     localStorage.setItem("two-own", JSON.stringify(o.own));
     localStorage.setItem(KEY, JSON.stringify(o.hours));
    } catch (e) {
     return "This device does not let me save.";
    }
    location.reload();
    return "";
   };
   if (window.Android && Android.keep) {
    const k = () => {
     try {
      Android.keep(window.dump9());
     } catch (e) {}
    };
    document.addEventListener("visibilitychange", () => {
     if (document.hidden) k();
    });
    setInterval(k, 6e4);
   }
  }, CO9 = {
   l: {
    Priority: "#C4323C",
    Research: "#2E7D4F",
    Teaching: "#CB7239",
    "Chair & Admin": "#4F8AD0",
    Chores: "#8B5E3C",
    Personal: "#85888F",
    Abroad: "#7B4FB3"
   },
   d: {
    Priority: "#E0606A",
    Research: "#4FA873",
    Teaching: "#DD8A50",
    "Chair & Admin": "#70A5E2",
    Chores: "#AE8059",
    Personal: "#B4B7C0",
    Abroad: "#AC8BDD"
   }
  }, n45T = {
   p1: {
    id: "paper",
    light: 1,
    bg: "#ece8df",
    ink: "#1d212b",
    wt: "#1d212b",
    day: "#fbf9f4",
    we: "#f3f0e8",
    me: "#343a47",
    mt: "#ffffff",
    sq: .42,
    k1: .72,
    k2: .5,
    nm: [ "#1d212b", .62 ],
    p: {
     g: "#fbf9f4",
     k: "#ebe7dc",
     t: "#1d212b",
     s: "#4d525e",
     o: "#343a47",
     ot: "#ffffff",
     a: .45,
     b: .72,
     sc: "light"
    }
   },
   night: {
    id: "night",
    bg: "#1b1e25",
    ink: "#f4f1ea",
    wt: "#f4f1ea",
    day: "#2b2f3a",
    we: "#23262f",
    me: "#ece8df",
    mt: "#1d212b",
    sq: .42,
    k1: .78,
    k2: .56,
    nm: [ "#ffffff", .42 ],
    p: {
     g: "#262a34",
     k: "#383d4a",
     t: "#f4f1ea",
     s: "#c3c7d0",
     o: "#ece8df",
     ot: "#1d212b",
     a: .42,
     b: .66,
     sc: "dark"
    }
   }
  }, n25Go = (G, D, J, i) => {
   const dk9 = "dark" === ST.th || "light" !== ST.th && matchMedia("(prefers-color-scheme:dark)").matches, u9 = n45T[dk9 ? "night" : "p1"];
   V.tn = u9;
   Object.assign(c1T, u9.light ? CO9.l : CO9.d);
   document.body.dataset.t = u9.id;
   const mt = document.querySelector("meta[name=theme-color]");
   if (mt && mt.content !== u9.bg) mt.content = u9.bg;
   if (!V.in9) n45In();
   G = {
    ...G,
    bg: u9.bg,
    ink: u9.ink,
    sub: mix(u9.ink, u9.bg, .38)
   };
   X.fillStyle = u9.bg;
   X.fillRect(0, 0, W, H);
   if (V.n22k !== i) {
    V.n22k = i;
    V.td.ord = 0;
    V.td.lp = 0;
    V.td.tp = 0;
    V.td.tr = 0;
   }
   V.n22I = J;
   V.side = 1;
   V.n22pg = null;
   clearTimeout(V.tk);
   n30Draw(G, D, J, l9C[0].c);
  }, n27Data = (G, D) => {
   const P_ = l6P(D).map(l => {
    const S_ = [];
    n1T(l.p).forEach(t => {
     const h = Math.max(+t.h || 0, +t.d || 0);
     if (h <= 0) return;
     let s = S_.find(s => s.i === t.i);
     if (!s) S_.push(s = {
      i: t.i,
      n: c6S(String(t.s || "")),
      k: 0,
      d: 0
     });
     const k = Math.max(1, Math.round(h));
     s.k += k;
     s.d += Math.min(+t.d || 0, k);
    });
    if (!S_.length) {
     const c = c4T(l.p), E = Math.round(Math.max(c.E || 0, c.D || 0));
     if (E > 0) S_.push({
      i: 0,
      n: "",
      k: E,
      d: Math.min(E, c.D || 0)
     });
    }
    return {
     l,
     n: l.n,
     c: l.c,
     cat: String(l.p.cat || "Other"),
     S: S_,
     E: S_.reduce((a, s) => a + s.k, 0),
     D: S_.reduce((a, s) => a + s.d, 0)
    };
   }).filter(p => p.E > 0), cats = [];
   P_.forEach(p => {
    let g = cats.find(g => g.n === p.cat);
    if (!g) cats.push(g = {
     n: p.cat,
     c: p.c,
     P: [],
     E: 0,
     D: 0
    });
    g.P.push(p);
    g.E += p.E;
    g.D += p.D;
   });
   return {
    P_,
    cats,
    A: P_.reduce((a, p) => a + p.E, 0)
   };
  }, n27Seq = p => {
   const o = [];
   p.S.forEach((st, si) => {
    for (let j = 0; j < st.k; j++) o.push({
     si,
     f: st.d - j,
     first: 0 === j
    });
   });
   return o;
  }, n28Data = (G, D, U = 4) => {
   const M = n27Data(G, D);
   M.P_.forEach(p => {
    p.hE = p.E;
    p.hD = p.D;
    p.S.forEach(st => {
     st.hk = st.k;
     st.hd = st.d;
     st.k = Math.max(1, Math.round(st.k / U));
     st.d = Math.min(st.k, st.d / U);
    });
    p.E = p.S.reduce((a, s) => a + s.k, 0);
    p.D = p.S.reduce((a, s) => a + s.d, 0);
    p.now = p.S.find(st => st.hd < st.hk - .01) || p.S[p.S.length - 1];
   });
   M.cats.forEach(g => {
    g.hE = g.P.reduce((a, p) => a + p.hE, 0);
    g.hD = g.P.reduce((a, p) => a + p.hD, 0);
    g.E = g.P.reduce((a, p) => a + p.E, 0);
   });
   M.hA = M.A;
   M.A = M.P_.reduce((a, p) => a + p.E, 0);
   return M;
  }, n28DE = p => qf(Math.round(p.hD)) + "/" + p.hE, n28Say = p => () => {
   V.di = p.n + ": " + qf(Math.round(p.hD)) + " of " + p.hE + " h, now " + (p.now.n || "working");
   draw();
  }, n28Seg = (G, p, x, y, w, hh) => {
   const n = p.S.length, tw = w - 2 * (n - 1);
   let a = x;
   p.S.forEach(st => {
    const sw = Math.max(2, tw * st.hk / p.hE);
    box(a, y, sw, hh, mix(p.c, G.bg, .76), Math.min(3, hh / 2));
    const f = Math.min(1, st.hd / st.hk);
    if (f > 0) box(a, y, Math.max(2, sw * f), hh, p.c, Math.min(3, hh / 2));
    st._x = a;
    st._w = sw;
    a += sw + 2;
   });
  }, n28Table = (G, M, x0, y0, w, h, two) => {
   const soft = mix(G.ink, G.bg, .38), n = M.P_.length, per = two ? Math.ceil(n / 2) : n, cw = two ? (w - 14) / 2 : w, rh = Math.min(two ? 26 : 32, h / per);
   M.P_.forEach((p, i) => {
    const x = x0 + (two ? Math.floor(i / per) * (cw + 14) : 0), y = y0 + i % per * rh, m = y + rh / 2;
    if (two) {
     tx(p.n, x, m - 4, 10.5, "#ffffff", 600, "left");
     tx(n28DE(p), x + cw, m - 4, 8.5, soft, 400, "right");
     n28Seg(G, p, x, m + 3, cw, Math.max(2, Math.min(5, rh - 13)));
    } else {
     tx(p.n, x, m, 12, "#ffffff", 600, "left");
     tx(p.now.n || "", x + 44, m, fit(p.now.n || "", 9.5, 74, 400, 7), p.c, 400, "left", 76);
     n28Seg(G, p, x + 124, m - 3.5, w - 124 - 62, 7);
     tx(n28DE(p), x + w, m, 10, soft, 400, "right");
    }
    zone(x, y, cw, rh, n28Say(p));
   });
  }, n29Mk = (G, D, P, M, W_) => {
   const bg = G.bg, ink = a => mix(G.ink, bg, a), soft = ink(.38), Wt = "#ffffff", lo = (c, a) => mix(c, bg, a ? .64 : .77), pi = Math.PI, L = M.P_, tf = Math.min(1, P.by / P.BUD), hf = Math.min(1, P.done / P.BUD), fr = p => p.hE ? Math.min(1, p.hD / p.hE) : 0, all = [];
   L.forEach((p, k) => n27Seq(p).forEach((d, i) => all.push({
    p,
    k,
    i,
    si: d.si,
    f: Math.max(0, Math.min(1, d.f)),
    c: p.c,
    alt: (d.si + k) % 2,
    first: 0 === i,
    sf: d.first
   })));
   const t = (s, x, y, z = 10, c = Wt, b = 400, al = "left", m) => tx(String(s), x, y, z, c, b, al, m), B = (x, y, w, h, f, c, a, r = 2) => {
    box(x, y, w, h, lo(c, a), Math.min(r, w / 2, h / 2));
    if (f > 0) box(x, y, Math.max(1, w * Math.min(1, f)), h, c, Math.min(r, w / 2, h / 2));
   }, sec = (cx, cy, r0, r1, a0, a1, col) => {
    X.beginPath();
    X.arc(cx, cy, r1, a0, a1);
    X.arc(cx, cy, Math.max(0, r0), a1, a0, true);
    X.closePath();
    X.fillStyle = col;
    X.fill();
   }, poly = (pts, col) => {
    X.beginPath();
    pts.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b));
    X.closePath();
    X.fillStyle = col;
    X.fill();
   }, line = (pts, col, lw) => {
    X.beginPath();
    pts.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b));
    X.strokeStyle = col;
    X.lineWidth = lw;
    X.lineCap = X.lineJoin = "round";
    X.stroke();
   }, bez = (x0, y0, x1, y1, col, lw) => {
    const m = (x0 + x1) / 2;
    X.beginPath();
    X.moveTo(x0, y0);
    X.bezierCurveTo(m, y0, m, y1, x1, y1);
    X.strokeStyle = col;
    X.lineWidth = lw;
    X.stroke();
   }, rot = (s, x, y, z, c, b = 600, a = -Math.PI / 2, al = "left") => {
    X.save();
    X.translate(x, y);
    X.rotate(a);
    tx(s, 0, 0, z, c, b, al);
    X.restore();
   }, Z = (x, y, w, h, p) => zone(x, y, w, h, n28Say(p)), de = n28DE, by = [ ...L ].sort((a, b) => b.hE - a.hE), moon = (cx, cy, r, f, c) => {
    disc(cx, cy, r, lo(c, 0));
    if (f <= .004) return;
    const k = 1 - 2 * Math.min(1, Math.max(.03, f));
    X.beginPath();
    X.arc(cx, cy, r, -pi / 2, pi / 2);
    X.ellipse(cx, cy, Math.abs(k) * r, r, 0, pi / 2, k > 0 ? -pi / 2 : 1.5 * pi, k > 0);
    X.closePath();
    X.fillStyle = c;
    X.fill();
   }, spread = (A, min, top, bot) => {
    A.sort((a, b) => a.y - b.y);
    for (let i = 1; i < A.length; i++) A[i].y = Math.max(A[i].y, A[i - 1].y + min);
    const o = A.length ? A[A.length - 1].y - bot : 0;
    if (o > 0) {
     A[A.length - 1].y = bot;
     for (let i = A.length - 2; i >= 0; i--) A[i].y = Math.min(A[i].y, A[i + 1].y - min);
    }
    return A;
   }, rest = (x, y, w, h) => {
    if (h > 118) n28Table(G, M, x, y, w, Math.min(h, 190), 1);
   }, year = (cx, cy, k = 1) => {
    t(qf(Math.round(P.done)) + " h", cx, cy - 6 * k, 26 * k, Wt, 600, "center");
    t("of " + P.BUD, cx, cy + 14 * k, 11 * k, soft, 400, "center");
   }, qb = (o, bw, th, f, c, a) => {
    n23Quad(o, bw, th, 0, bw, lo(c, a));
    if (f > 0) n23Quad(o, bw, th, 0, bw * f, c);
   };
   return {
    G,
    D,
    P,
    M,
    W_,
    L,
    all,
    tf,
    hf,
    fr,
    ink,
    soft,
    Wt,
    lo,
    pi,
    t,
    B,
    sec,
    poly,
    line,
    bez,
    rot,
    Z,
    de,
    by,
    moon,
    spread,
    rest,
    year,
    qb
   };
  }, n32Q = K9.ask, n32P = K9.plan, n32Sp = K9.split, n32Al = K9.was, n32Mv = {}, n32Mw = {}, n32E = K9.weekly, n32B = K9.budget, n32Dn = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5), n32Dt = s => +s.slice(8) + " " + MN[+s.slice(5, 7) - 1], n39C = (id, s) => (ST.hc || {})[id + "|" + s[2]], n39Ai = (id, s) => n39C(id, s) ? "the whole step, starting with " + s[3] : s[3], n39Me = (id, s) => n39C(id, s) ? "only the check" : s[4], n45Ap = () => {
   const B = V.b45 = V.b45 || JSON.parse(JSON.stringify(n32P)), k = JSON.stringify(ST.te || {});
   if (V.k45 === k) return;
   V.k45 = k;
   n32P.forEach((o, i) => {
    const e = (ST.te || {})[o.id], g = JSON.parse(JSON.stringify(B[i].g));
    if (e) {
     (e.ad || []).forEach(a => {
      const L = (g[a.gi] || g[g.length - 1])[1], j = L.findIndex(s => s[2] === a.af), b = L[j] || L[L.length - 1] || [ 0, 1, "", "", "", null ];
      L.splice(j < 0 ? L.length : j + 1, 0, [ b[0], a.h, a.g, "a first version of this", "finish it and check it", b[5], 0 ]);
     });
     g.forEach(s => s[1] = s[1].filter(t => !(e.rm || []).includes(t[2])));
     (e.fr || []).forEach(t => {
      for (const s of g) {
       const j = s[1].findIndex(r => r[2] === t);
       if (j >= 0) {
        const [r] = s[1].splice(j, 1);
        g[0][1].unshift(r);
        break;
       }
      }
     });
     g.forEach(s => s[1].forEach(r => {
      const v = (e.du || {})[r[2]];
      if (void 0 !== v) {
       while (r.length < 7) r.push(0);
       r[7] = v || void 0;
      }
     }));
    }
    o.g = g;
   });
  }, n46T = {}, n46Mg = () => {}, n47Mg = () => {
   if (ST.mv31) return;
   ST.mv31 = 1;
   const p = S.p.find(p => "Home" === p.name && "Personal" === p.cat);
   if (p) {
    p.cat = "Chores";
    if (S.bud && null == S.bud.Chores) S.bud.Chores = 1;
   }
   keepS();
   save();
  }, n30Data = (G, D, P) => {
   n46Mg();
   n47Mg();
   n45Ap();
   const now = n9D(), hrs = (p, s) => n6E(p).reduce((a, e) => a + (e.d >= s && e.q > 0 ? e.q : 0), 0);
   ST.win = ST.win || [];
   ST.cx = ST.cx || {};
   let nw = 0;
   if (!ST.mv28) {
    ST.mv28 = 1;
    nw = 1;
    for (const k in n32Mv) {
     const d = (ST.cx[k] || {}).d;
     if (d) for (const o in n32Mv[k]) if (d[o]) n32Mv[k][o].forEach(n => d[n] = 1);
    }
   }
   if (!ST.mv29) {
    ST.mv29 = 1;
    nw = 1;
    for (const k in n32Mw) {
     const d = (ST.cx[k] || {}).d;
     if (d) for (const o in n32Mw[k]) if (d[o]) n32Mw[k][o].forEach(n => d[n] = 1);
    }
   }
   if (!ST.z0) {
    ST.z0 = now;
    nw = 1;
   }
   const wz = ST.win.filter(w => w.h), fac = wz.length > 2 ? Math.max(.6, Math.min(2, wz.reduce((a, w) => a + Math.max(.25, w.u), 0) / wz.reduce((a, w) => a + w.h, 0))) : 1, cat = p => "Chores" === p.cat && V.k > 2 ? "Personal" : String(p.cat || "Other"), nm = p => K9.nm[p.name] || c8P(p.name), sc = h => Math.max(.25, Math.min(3, h)), A = n32P.map(o => {
    const p = S.p.find(p => p.id === o.id) || S.p.find(p => p.name === o.nm);
    if (!p) return null;
    let z = ST.cx[o.id];
    if (!z) {
     z = ST.cx[o.id] = {
      d: {},
      s: now,
      o: hrs(p, now),
      q: []
     };
     nw = 1;
    }
    const a = {
     o,
     p,
     z,
     n: nm(p),
     c: c8Cl(G, p.id),
     cat: cat(p),
     k: "z" + o.id
    };
    a.S = [];
    o.g.forEach(([sn, L], gi) => L.forEach((s, j) => a.S.push({
     a,
     gi,
     sn,
     r: j + 1,
     N: L.length,
     w: s[0],
     h: (ST.hh || {})[o.id + "|" + s[2]] ?? s[1],
     h1: s[1],
     g: s[2],
     ai: n39Ai(o.id, s),
     me: n39Me(o.id, s),
     t: s[5],
     q: s[6] || n32Q[o.k || "R"],
     due: s[7],
     n: a.n,
     c: a.c,
     cat: a.cat,
     k: a.k,
     done: !!z.d[s[2]]
    })));
    a.cur = a.S.find(s => !s.done) || null;
    if (a.cur) a.cur.cur = 1;
    a.h = a.S.reduce((v, s) => v + s.h, 0);
    a.left = a.S.reduce((v, s) => v + (s.done ? 0 : s.h), 0);
    return a;
   }).filter(Boolean), St = A.flatMap(a => a.S);
   const C = A.filter(a => a.cur).map(a => {
    const {o, p, z, cur: s} = a, b = z.b ?? sc(s.h), u = Math.max(0, hrs(p, z.s) - (z.o || 0)), T = n1T(p).filter(t => !t.fin), t = T.find(t => t.id === s.t) || T[0] || null;
    return {
     k: a.k,
     id: o.id,
     p,
     n: a.n,
     c: a.c,
     cat: a.cat,
     st: s.sn,
     g: z.g || s.g,
     g0: s.g,
     u,
     b,
     left: b - u,
     r: s.r,
     N: s.N,
     q: z.q || [],
     ch: z,
     h: s.h,
     w: s.w,
     ai: s.ai,
     me: s.me,
     src: o.src,
     due: s.due,
     qs: s.q,
     fac,
     y: o.y,
     row: {
      a: 0,
      t,
      l: {
       p
      },
      n: a.n,
      c: a.c,
      it: {
       i: a.k,
       g: 9
      }
     }
    };
   });
   if (nw) keepS();
   const ord = [ ...C ].sort((a, b) => a.w - b.w || (a.due ? 0 : 1) - (b.due ? 0 : 1)), byq = [ ...C ].sort((a, b) => a.left - b.left || a.w - b.w), lv = (ST.lv || []).filter(k => C.some(c => c.k === k));
   for (const c of ord) {
    if (lv.length > 2) break;
    if (!lv.includes(c.k) && !(ST.no || []).includes(c.k)) lv.push(c.k);
   }
   C.forEach(c => c.live = lv.includes(c.k));
   const wks = Math.max(1, P.R.filter(d => d.i > 0 && !d.br && !d.b && d.c.w % 6).length / 5), a0 = K9.year.work, k0 = Math.floor(n32Dn(now, a0) / 14), mon = now < a0 ? null : new Date(Date.parse(a0) + 14 * k0 * 864e5).toISOString().slice(0, 10), s0 = mon || ST.z0, s1 = mon && n32Dn(now, mon) > 6 ? new Date(Date.parse(mon) + 7 * 864e5).toISOString().slice(0, 10) : s0, E = n32E.map(nm_ => {
    const p = S.p.find(p => p.name === nm_);
    if (!p) return null;
    const id = p.id, c = c4T(p), b = K9.one.includes(p.name) ? 1 : Math.max(.5, Math.round(Math.max(0, c.E - c.D) / wks * 2) / 2), T = n1T(p).filter(t => !t.fin);
    return {
     n: c8P(p.name),
     c: c8Cl(G, id),
     cat: cat(p),
     b,
     u: hrs(p, s1),
     row: {
      a: 0,
      t: T[0] || null,
      l: {
       p
      },
      n: c8P(p.name),
      c: c8Cl(G, id),
      it: {
       i: "e" + id,
       g: 9
      }
     }
    };
   }).filter(Boolean), K = (L => V.k > 2 ? L : [ ...new Set([ ...L, "Personal", "Chores" ]) ].sort((a, b) => (CATS.indexOf(a) + 9) % 9 - (CATS.indexOf(b) + 9) % 9))([ ...new Set([ ...A.map(a => a.cat), ...E.map(e => e.cat) ]) ]).map(g => {
    const ps = S.p.filter(p => cat(p) === g && (A.some(a => a.p === p) || E.some(e => e.row.l.p === p)));
    return {
     n: "Chair & Admin" === g ? "Admin" : g.split(" ")[0],
     cat: g,
     c: ps[0] ? c8Cl(G, ps[0].id) : c1T[g] || "#8B5E3C",
     b: n32B[g] || 8,
     u: ps.reduce((a, p) => a + hrs(p, s0), 0) - (s0 === ST.z0 ? (ST.zv || {})[g] || 0 : 0),
     C: C.filter(c => c.cat === g)
    };
   });
   if (!ST.zv) {
    ST.zv = Object.fromEntries(K.map(g => [ g.cat, g.u ]));
    K.forEach(g => g.u = 0);
    keepS();
   }
   K.forEach(g => {
    g.u = Math.max(0, g.u);
    g.left = Math.max(0, g.b - g.u);
   });
   return {
    A,
    C,
    K,
    E,
    St,
    fac,
    V3: C.filter(c => c.live).sort((a, b) => a.w - b.w || a.left - b.left),
    R3: ord.filter(c => !c.live),
    byq,
    ord,
    wks,
    s0,
    day: mon ? n32Dn(now, mon) : -1,
    W: ST.win,
    cn: lv
   };
  }, n30Snap = lb => {
   const o = JSON.stringify([ ST.cx, ST.win, ST.lv || null, ST.no || null ]);
   n22U(lb, () => {
    [ST.cx, ST.win, ST.lv, ST.no] = JSON.parse(o);
    keepS();
   });
  }, n32Nx = (id, p, d) => {
   const now = n9D();
   ST.cx[id] = {
    d,
    s: now,
    o: n6E(p).reduce((a, e) => a + (e.d >= now && e.q > 0 ? e.q : 0), 0),
    q: []
   };
   const pu = ((ST.te || {})[id] || {}).pu || {}, nx = n34S(id);
   if (nx && pu[nx.g]) ST.cx[id].o -= pu[nx.g];
  }, n30Sub = c => {
   n30Snap("hand in " + c.n);
   ST.win.push({
    n: c.n,
    g: c.g,
    c: c.c,
    b: c.b,
    u: c.u,
    h: c.h,
    d: n9D(),
    id: c.id,
    t: String(c.ch.note || "").trim().slice(0, 1500)
   });
   n32Nx(c.id, c.p, {
    ...c.ch.d,
    [c.g0]: 1
   });
   keepS();
   draw();
   const o = n34S(c.id);
   if (o && 0 !== ST.auto && n34Can() && !n34K(n34Run(o.id, o.g))) n34Go(o);
  }, n32Tk = (a, s) => {
   n30Snap((s.done ? "untick " : "tick ") + a.n);
   const d = {
    ...a.z.d
   };
   if (s.done) delete d[s.g]; else d[s.g] = 1;
   if (s.cur || s.done) n32Nx(a.o.id, a.p, d); else a.z.d = d;
   keepS();
   draw();
  }, n32Pr = c => "Project " + (c.p.name || c.n) + ", stage " + c.st + ". Where it stands: " + c.y + '\n\nI want to hand in: "' + c.g + '", with at most ' + qf(c.b) + " h of my own time.\n\nDo this first: " + c.ai + ".\nLeave to me: " + c.me + ".\nUse: " + c.src + ".\n\nBefore I accept it I check: " + c.qs.join("; ") + ".\nKeep it to one page, mark what you are not sure of, and do not send or commit anything.", n32Cp = (c, done) => {
   const s = n32Pr(c), ok = () => {
    V.di = "Copied for " + c.n + ". Paste it into Claude.";
    if (window.Android && Android.claude) Android.claude(s);
    draw();
    done && done(1);
   }, old = () => {
    const a = e6("textarea", "", {
     value: s
    });
    a.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    (document.getElementById("ls9") || document.body).append(a);
    a.select();
    let r = 0;
    try {
     r = document.execCommand("copy");
    } catch (e) {}
    a.remove();
    r ? ok() : (V.di = "Copying is blocked here", draw(), done && done(0));
   };
   try {
    navigator.clipboard.writeText(s).then(ok, old);
   } catch (e) {
    old();
   }
  }, n34R = () => ST.run || (ST.run = {}), n34Id = (id, g) => id + "-" + g.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) + (/[^ -~]/.test(g) ? "-" + [ ...g ].reduce((h, c) => 31 * h + c.codePointAt(0) >>> 0, 7).toString(36) : ""), n34Can = () => "", n34Tm = s => {
   const d = new Date(s);
   return isNaN(d) ? "" : d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
   });
  }, n34Ok = u => /^https:\/\/claude\.ai\/[\w\-./?=&#%]*$/.test(u || "") ? u : "", n34Ls = a => (Array.isArray(a) ? a : []).filter(x => "string" === typeof x && x.trim()).slice(0, 5), n34S = (id, g) => {
   const o = n32P.find(o => o.id === id), p = o && (S.p.find(p => p.id === id) || S.p.find(p => p.name === o.nm));
   if (!p) return null;
   const z = (ST.cx || {})[id] || {
    d: {}
   }, L = o.g.flatMap(([st, A]) => A.map(s => ({
    st,
    s
   }))), e = void 0 === g ? L.find(e => !z.d[e.s[2]]) : L.find(e => e.s[2] === g);
   if (!e) return null;
   const s = e.s, w = (ST.win || []).filter(w => w.id === id);
   return {
    rid: n34Id(id, s[2]),
    id,
    p,
    pn: p.name || o.nm,
    st: e.st,
    y: o.y,
    g: s[2],
    h: (ST.hh || {})[id + "|" + s[2]] ?? s[1],
    ai: n39Ai(id, s),
    me: n39Me(id, s),
    q: s[6] || n32Q[o.k || "R"],
    src: o.src,
    note: (w.filter(w => w.t).slice(-1)[0] || {}).t || "",
    was: w.slice(-6).map(w => w.g)
   };
  }, n34Run = (id, g) => n34R()[n34Id(id, g)] || n32Al[id + "|" + g] && n34R()[n34Id(id, n32Al[id + "|" + g])] || (id === n46T.to ? n34Run(n46T.from, g) || n32Al[id + "|" + g] && n34R()[n34Id(n46T.from, n32Al[id + "|" + g])] : null) || null, n34K = r => !r || "fail" === r.status ? "" : "done" === r.status ? "done" : "stuck" === r.status ? "stuck" : "busy", n34Go = async () => 0, n34Init = () => {}, n34Tap = (id, g) => {
   const o = n34S(id, g), r = o && n34Run(id, o.g);
   if (!o) return;
   if (n34K(r)) return n34Open(id, g);
   if (!n34Can()) return n34Cp(o);
   n34Go(o);
  }, n34Open = (id, g) => {
   const c = V.n30 && V.n30.C.find(c => c.id === id);
   c && c.g0 === g ? n30Card(c.k) : n34Sh(id, g);
  }, n34Cp = o => n32Cp({
   n: o.pn,
   p: o.p,
   st: o.st,
   y: o.y,
   g: o.g,
   b: o.h,
   ai: o.ai,
   me: o.me,
   src: o.src,
   qs: o.q
  }), n34Lb = (id, g, s) => {
   const r = n34Run(id, g), k = n34K(r);
   return "done" === k ? "Read it" : "stuck" === k ? "Stuck" : "busy" === k ? "Working" : r ? "Try again" : n34Can() ? s ? "Start" : "Start Claude" : s ? "Copy" : "Copy for Claude";
  }, n34Key = (q, c, id, g, x, y, w, h, s) => {
   const r = n34Run(id, g), k = n34K(r);
   n22Key(q.G, x, y, w, h, {
    s: n34Lb(id, g, s),
    size: Math.min(11.5, .62 * h),
    fill: "done" === k ? "#e6e9f0" : "stuck" === k ? mix("#d98a6a", q.G.bg, .45) : "busy" === k ? mix(c, q.G.bg, .72) : V.kf || q.ink(.8),
    ink: "done" === k ? "#0a0b0e" : "busy" === k ? q.ink(.2) : "#ffffff",
    fn: () => n34Tap(id, g),
    tk: {
     k: k ? "read" : n34Can() ? "claude" : "copy",
     i: id
    }
   });
  }, n34Box = (o, go) => {
   const r = n34Run(o.id, o.g), k = n34K(r), can = n34Can(), P_ = (t, c) => e6("p", c || "ms9", {
    textContent: t
   }), A_ = (t, u) => e6("a", "lk34", {
    href: u,
    target: "_blank",
    rel: "noopener",
    textContent: t
   }), old = "busy" === k && Date.now() - Date.parse(r.asked) > 5 * 6e5 && "asked" === r.status, L = [ e6("h3", "", {
    textContent: "Claude first"
   }), P_(o.ai.charAt(0).toUpperCase() + o.ai.slice(1) + ".") ], cp = b6("Copy", "k22", () => n34Cp(o));
   cp.style.flex = "0 0 74px";
   const st = t => {
    const b = b6(t, "k22 on", () => {
     if (b.disabled) return;
     b.disabled = true;
     n34Go(o).then(go);
    });
    return b;
   };
   if ("busy" === k) {
    L.push(P_("here" === r.by ? "Opus is thinking since " + n34Tm(r.asked) + ". Keep this page open." : old ? "No sign of life since " + n34Tm(r.asked) + ". Open the run to see why." : ("working" === r.status ? "Claude is working since " : "Claude is starting since ") + n34Tm(r.asked) + ". You can close this page.", "st34"));
    if (r.err) L.push(P_(r.err));
    if (n34Ok(r.session)) L.push(A_("Open the run", n34Ok(r.session)));
    if ("here" === r.by && Date.now() - Date.parse(r.asked) > 15 * 6e4 || old) L.push(e6("div", "row22", {}, b6("Start again", "k22", () => {
     r.status = "fail";
     n34Go(o).then(go);
    })));
   } else if (k) {
    if (r.text) L.push(e6("div", "res34", {
     textContent: String(r.text)
    }));
    if (n34Ok(r.link)) L.push(A_("Open the full version", n34Ok(r.link)));
    const li = (h, a) => {
     a = n34Ls(a);
     if (a.length) L.push(e6("h4", "h34", {
      textContent: h
     }), e6("ul", "ul34", {}, a.map(t => e6("li", "", {
      textContent: t
     }))));
    };
    li("You decide", r.ask);
    li("Not sure", r.unsure);
    const f = [ n34Tm(r.finished) && ("here" === r.by ? "Without your repo, " : "Ready at ") + n34Tm(r.finished) ].filter(Boolean);
    if (f.length) L.push(P_(f[0]));
    if (n34Ok(r.session)) L.push(A_("Open the run", n34Ok(r.session)));
    if (can) L.push(e6("div", "row22", {}, b6("Do it again", "k22", () => {
     n34Go(o).then(go);
    }), cp));
   } else {
    if (r && r.err) L.push(P_(r.err));
    L.push(e6("div", "row22", {}, can ? st("run" === can ? "Start Claude" : "Ask Opus here") : null, can ? cp : b6("Copy this for Claude", "k22", e => {
     n34Cp(o);
    })));
    if (!can) L.push(P_("Paste it in a new chat with Claude.")); else if ("here" === can) L.push(P_("This answers without your repo."));
   }
   return L;
  }, n34Sh = (id, g) => n22Sheet("Step", (go, shut) => {
   V.card34 = go;
   const o = n34S(id, g);
   if (!o) return [ b6("Close", "dn8", shut) ];
   return [ e6("div", "hd8", {}, e6("b", "", {
    textContent: o.pn + ", " + o.st
   }), b6("Close", "dn8", shut)), e6("p", "big22", {}, e6("b", "", {
    textContent: qf(o.h) + " h"
   }), " " + o.g), ...n34Box(o, go), e6("h3", "", {
    textContent: "Yours"
   }), e6("p", "ms9", {
    textContent: o.me.charAt(0).toUpperCase() + o.me.slice(1) + "."
   }), e6("p", "ms9", {
    textContent: "This step comes later. Claude can prepare it now, but without your decisions from the steps before."
   }), ...n35When(o.rid, go), V.bare && V.delT && e6("div", "row22", {}, b6("Delete this task", "k22", () => {
    shut();
    V.delT(id, o.g);
   })) ];
  }), n35Dd = (d, k) => {
   const t = new Date(d + "T12:00:00Z");
   t.setUTCDate(t.getUTCDate() + k);
   return t.toISOString().slice(0, 10);
  }, n35Wd = d => (new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7, n35Wn = [ "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" ], n35Mn = [ "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December" ], n35Bu = K9.week, n35Pc = () => ({
   l: .6,
   f: 1.4
  }[ST.pc] || 1), n35Fx = K9.fixed.filter(e => e.fly || e.t).map(e => [ e.d, e.id, e.t || e.f ]), n35Af = K9.after, n35Nm = d => {
   const k = n32Dn(d, n9D());
   return 0 === k ? "Today" : 1 === k ? "Tomorrow" : n35Wn[n35Wd(d)] + " " + n32Dt(d);
  }, n35So = d => {
   const k = +d.slice(8);
   return (k <= 10 ? "early " : k <= 20 ? "mid " : "late ") + n35Mn[+d.slice(5, 7) - 1].slice(0, 3);
  }, n35Plan = q => {
   const now = n9D(), fz = {}, pc = n35Pc(), pl = ST.pl || {};
   K9.fixed.forEach(e => {
    if (e.fly || e.t) return;
    const a = q.A.find(a => a.o.id === e.id);
    fz[e.d] = {
     n: e.n,
     c: a ? a.c : "#c4a46a",
     t: e.f
    };
   });
   n35Fx.forEach(([d, id, t]) => {
    const a = q.A.find(a => a.o.id === id);
    if (a) fz[d] = {
     n: a.n,
     c: a.c,
     t
    };
   });
   const Q = q.A.map(a => {
    const c = q.C.find(c => c.k === a.k);
    return {
     a,
     av: now,
     L: a.S.filter(s => !s.done).map(s => {
      const rid = n34Id(a.o.id, s.g);
      return {
       s,
       a,
       rid,
       k: n34K(n34Run(a.o.id, s.g)),
       left: s.cur && c ? Math.max(.5, c.left) : s.h
      };
     })
    };
   }), D = [], on = {}, land = {};
   let wb = {};
   for (let i = 0; i < 260 && (i < 35 || Q.some(p => p.L.length)); i++) {
    const d = n35Dd(now, i), wd = n35Wd(d), brk = d < K9.year.work, bl = fz[d] || null, off = wd > 4, day = {
     d,
     wd,
     brk,
     bl,
     off,
     it: [],
     h: 0
    };
    D.push(day);
    if (!i || !wd) {
     let f = 0;
     for (let j = 0; j < 5 - wd; j++) {
      const e = n35Dd(d, j);
      if (e >= K9.year.work && !fz[e]) f++;
     }
     wb = {};
     for (const c in n35Bu) wb[c] = f ? Math.max(.5, Math.round(n35Bu[c] * pc * f / 5 * 2) / 2) : 0;
    }
    for (let g = 0; g < 12; g++) {
     let best = null;
     for (const p of Q) {
      const it = p.L[0];
      if (!it || p.av > d || day.it.some(x => x.rid === it.rid)) continue;
      const pin = pl[it.rid];
      if (pin ? pin > d : (n35Af[it.rid] || "") > d) continue;
      const rs = "Research" === it.a.cat;
      if (!pin && (day.it.length > 2 && !n35Af[it.rid] || rs && it.left > .5 && day.it.some(x => "Research" === x.a.cat && x.h > .5))) continue;
      const dl = it.s.due ? n32Dn(it.s.due, d) : 999, ur = dl <= 16 || !!n35Af[it.rid];
      let h;
      if (pin) h = it.left; else if (off || bl) h = 0; else if (brk) h = ur ? Math.min(it.left, 1 - day.h) : 0; else h = Math.min(it.left, 3 * pc - day.h, ur ? 9 : wb[it.a.cat] ?? 2, rs ? 2 : 3);
      h = Math.floor(2 * h) / 2;
      if (!pin && !off && !bl && !brk && !n32Sp[it.s.g] && it.left > 1) h = day.h + it.left <= 4 && (wb[it.a.cat] ?? 2) >= 1 ? it.left : 0;
      if (h < .5 || rs && !pin && !ur && h < Math.min(1, it.left)) continue;
      const sc = (pin ? -1e4 : 0) + (ur ? -1e3 + dl : 0) + 10 * it.s.w - ("done" === it.k ? 6 : 0) + .01 * it.a.S.indexOf(it.s);
      if (!best || sc < best.sc) best = {
       sc,
       p,
       it,
       h
      };
     }
     if (!best) break;
     const {p, it, h} = best;
     it.left -= h;
     day.h += h;
     wb[it.a.cat] -= h;
     const x = {
      ...it,
      h,
      c: it.a.c,
      n: it.a.n,
      id: it.a.o.id,
      end: it.left <= 0
     };
     day.it.push(x);
     (on[it.rid] = on[it.rid] || {
      a: d
     }).b = d;
     if (it.left <= 0) {
      p.L.shift();
      p.av = n35Dd(d, 1);
      land[it.a.o.id] = d;
     }
    }
   }
   const W_ = [];
   D.forEach(x => {
    if (!W_.length || !x.wd) W_.push({
     d: x.d,
     D: [],
     h: 0
    });
    const w = W_[W_.length - 1];
    w.D.push(x);
    w.h += x.h;
   });
   const last = Object.values(land).sort().pop() || now, R = q.C.filter(c => /done|stuck/.test(n34K(n34Run(c.id, c.g0)))).sort((a, b) => ((on[n34Id(a.id, a.g0)] || {}).a || "z").localeCompare((on[n34Id(b.id, b.g0)] || {}).a || "z")), fst = D.find(x => x.it.length) || D[0];
   return V.pl = {
    D,
    W: W_,
    on,
    land,
    last,
    R,
    fst,
    fz,
    by: Object.fromEntries(D.map(x => [ x.d, x ]))
   };
  }, n35Snap = lb => {
   const o = JSON.stringify([ ST.pl || {}, ST.pc || "n" ]);
   n22U(lb, () => {
    [ST.pl, ST.pc] = JSON.parse(o);
    keepS();
   });
  }, n35Put = (rid, d, lb) => {
   n35Snap(lb || "move");
   ST.pl = {
    ...ST.pl || {}
   };
   if (d) ST.pl[rid] = d; else delete ST.pl[rid];
   keepS();
   draw();
  }, n35Step = (rid, dir) => {
   const P_ = V.n30 && n35Plan(V.n30), o = P_ && P_.on[rid];
   if (!o) return;
   let d = o.a;
   for (let i = 0; i < 40; i++) {
    d = n35Dd(d, dir);
    if (d < n9D()) return;
    if (n35Wd(d) < 5 && !P_.fz[d]) break;
   }
   n35Put(rid, d);
  }, n35When = (rid, go) => {
   const P_ = V.n30 && n35Plan(V.n30), o = P_ && P_.on[rid];
   if (!o) return [];
   const key = (s, fn) => b6(s, "k22", () => {
    fn();
    go();
   });
   return [ e6("h3", "", {
    textContent: "When"
   }), e6("div", "row22 est22", {}, key("Earlier", () => n35Step(rid, -1)), e6("b", "", {
    textContent: n35Nm(o.a)
   }), key("Later", () => n35Step(rid, 1))), (ST.pl || {})[rid] && e6("div", "row22", {}, key("Let the plan choose", () => n35Put(rid, null, "plan"))) ];
  }, n30Card = k => n22Sheet("Hand-in", (go, shut) => {
   V.card34 = go;
   const S_ = V.n30, c = S_ && S_.C.find(c => c.k === k);
   if (!c) return [ b6("Close", "dn8", shut) ];
   const over = c.left <= 0, all = c.qs.every((_, i) => c.q[i]), key = (s, fn, cl) => b6(s, "k22" + (cl ? " " + cl : ""), () => {
    fn();
    go();
   }), inp = e6("input", "", {
    value: c.g,
    maxLength: 40,
    at: {
     "aria-label": "What you hand in",
     style: "width:100%;box-sizing:border-box;background:#23262f;border:0;border-radius:10px;color:#fff;font:inherit;font-size:18px;padding:12px;margin:8px 0"
    }
   });
   inp.onchange = () => {
    const v = inp.value.trim();
    if (v) {
     n30Snap("goal " + c.n);
     c.ch.g = v;
     keepS();
     draw();
    }
   };
   const o_ = n34S(c.id, c.g0), nx = (() => {
    const o = n32P.find(o => o.id === c.id), L = o.g.flatMap(([, A]) => A), e = L.find(s => s[2] !== c.g0 && !c.ch.d[s[2]]);
    return e ? n34S(c.id, e[2]) : null;
   })(), au = 0 !== ST.auto, can = n34Can(), nt = e6("textarea", "nt34", {
    value: c.ch.note || "",
    maxLength: 1500,
    rows: 3,
    placeholder: "Your decision, in a line or two",
    at: {
     "aria-label": "Your decision"
    }
   });
   nt.oninput = () => {
    c.ch.note = nt.value;
    keepS();
   };
   return [ e6("div", "hd8", {}, e6("b", "", {
    textContent: c.n + ", " + c.st + (c.N > 1 ? ", " + c.r + " of " + c.N : "")
   }), b6("Close", "dn8", shut)), inp, e6("p", "big22", {}, "Finish it in ", e6("b", "", {
    textContent: qf(c.b) + " h"
   }), over ? ". That is reached: hand it in, or take 1 h more." : c.u > 0 ? ", " + qf(c.u) + " h so far" : c.b > 1.01 ? n32Sp[c.g0] ? ", stop after any " + n32Sp[c.g0] : ", in one go" : ""), e6("div", "row22", {}, key("−½ h", () => n22Take(c.row, 2)), key("+½ h done", () => n22Add(c.row, 2), "add")), ...o_ ? n34Box(o_, go) : [], e6("h3", "", {
    textContent: "Yours"
   }), e6("p", "ms9", {
    textContent: c.me.charAt(0).toUpperCase() + c.me.slice(1) + "." + (c.b > 1.01 && !n32Sp[c.g0] ? " If you have to stop halfway, write down below where you were." : "")
   }), nt, e6("p", "ms9", {
    textContent: nx ? "Claude reads this before the next step." : "This is the last step of this project."
   }), e6("h3", "", {
    textContent: "Good enough to hand in?"
   }), e6("div", "tg22", {
    at: {
     style: "grid-template-columns:1fr"
    }
   }, c.qs.map((s, i) => {
    const b = b6((c.q[i] ? "✓  " : "") + s, "t22" + (c.q[i] ? " on" : ""), () => {
     n30Snap("check " + c.n);
     c.ch.q = c.qs.map((_, j) => j === i ? !c.q[j] : !!c.q[j]);
     keepS();
     draw();
     go();
    });
    b.setAttribute("aria-pressed", !!c.q[i]);
    return b;
   })), e6("div", "row22", {}, (() => {
    const b = b6(all ? nx && au && can ? "Hand it in, Claude goes on" : "Hand it in" : "Check all three first", "k22 on", () => {
     n30Sub(c);
     shut();
    });
    b.disabled = !all;
    if (!all) b.style.opacity = .4;
    return b;
   })()), nx && can && e6("p", "ms9", {
    textContent: (au ? "Claude then starts on: " : "Next for Claude: ") + nx.ai + "."
   }), can && e6("div", "row22", {}, key("Claude starts by itself: " + (au ? "on" : "off"), () => {
    ST.auto = au ? 0 : 1;
    keepS();
    draw();
   })), ...n35When(n34Id(c.id, c.g0), go), e6("h3", "", {
    textContent: "The box"
   }), e6("div", "row22 est22", {}, key("−½ h", () => {
    n30Snap("box " + c.n);
    c.ch.b = Math.max(.5, c.b - .5);
    keepS();
    draw();
   }), e6("b", "", {
    textContent: qf(c.b) + " h"
   }), key("+" + (over ? "1" : "½") + " h", () => {
    n30Snap("box " + c.n);
    c.ch.b = c.b + (over ? 1 : .5);
    keepS();
    draw();
   })), 1 !== c.fac && e6("p", "ms9", {
    textContent: "New boxes are " + Math.round(100 * c.fac) + "% of the first guess, from what you handed in so far."
   }), e6("div", "row22", {}, key(c.live ? "Not now" : "Do this now", () => {
    n30Snap((c.live ? "pause " : "start ") + c.n);
    ST.no = (ST.no || []).filter(k => k !== c.k);
    if (c.live) {
     ST.no.push(c.k);
     ST.lv = S_.cn.filter(k => k !== c.k);
    } else ST.lv = [ ...S_.cn, c.k ].slice(-3);
    keepS();
    draw();
   })), V.bare && V.delT && e6("div", "row22", {}, b6("Delete this task", "k22", () => {
    shut();
    V.delT(c.id, c.g0);
   })) ];
  }), n36H = {}, n32 = (() => {
   const wr = (s, z, w, b = 400) => {
    const o = [];
    let l = "";
    s.split(" ").forEach(v => {
     const n = l ? l + " " + v : v;
     if (mW(n, z, b) > w && l) {
      o.push(l);
      l = v;
     } else l = n;
    });
    if (l) o.push(l);
    return o;
   };
   return {
    ...(() => {
     const H = n36H, tag = t => {
      hits[hits.length - 1].tk = t;
     }, hv = v => qf(Math.max(0, v)) + " h", cats = (q, P_) => q.K.map(g => {
      const A = q.A.filter(a => a.cat === g.cat), E = q.E.filter(e => e.cat === g.cat), L = A.filter(a => a.cur).map(a => ({
       a,
       d: (P_.on[n34Id(a.o.id, a.cur.g)] || {}).a || "z"
      })).sort((a, b) => a.d.localeCompare(b.d) || q.A.indexOf(a.a) - q.A.indexOf(b.a)), land = A.map(a => P_.land[a.o.id] || "").sort().pop() || "";
      return {
       n: g.n,
       cat: g.cat,
       c: g.c,
       A,
       E,
       left: A.reduce((v, a) => v + a.left, 0),
       h: A.reduce((v, a) => v + a.h, 0),
       wb: E.reduce((v, e) => v + e.b, 0),
       wu: E.reduce((v, e) => v + e.u, 0),
       nx: L[0] || null,
       land,
       own: E.find(e => "Admin" === e.n) || null,
       ch: E.filter(e => "Admin" !== e.n)
      };
     }), nm = (e, l) => "Admin" === e.n ? l ? "Own admin" : "Own" : l ? e.row.l.p.name : e.n, go = (g, k) => {
      V.td.ov = [ g.cat, k || g.nx && g.nx.a.k || (g.A[0] || {}).k || "" ];
      V.td.sg = null;
      draw();
     }, all = () => {
      V.td.ov = null;
      draw();
     }, door = (g, k, x, y, w, h) => {
      zone(x, y, w, h, () => go(g, k));
      tag({
       k: k ? "proj" : "cat",
       i: k || g.n
      });
     }, sum = g => g.A.length ? g.left > 0 ? hv(g.left) + " left" : "all handed in" : qf(g.wu) + " of " + hv(g.wb), when = g => g.A.length ? g.land && g.left > 0 ? "done " + n35So(g.land) : "" : "this week", plus = (q, e, x, y, w, h) => n22Key(q.G, x, y, w, h, {
      s: "+½ h",
      size: Math.min(12, .48 * h),
      fill: mix(e.c, q.G.bg, .5),
      fn: () => n22Add(e.row, 2),
      tk: {
       k: "add",
       i: e.n,
       q: 2
      }
     }), week = (q, E, x, y, w, h = 30) => {
      const n = E.length, cw = (w + 5) / n;
      E.forEach((e, i) => {
       const X0 = x + i * cw, bw = cw - 5, m = y + h / 2, wd = bw > 205, s = nm(e, wd), r = wd ? qf(e.u) + " of " + hv(e.b) + " this week" : qf(e.u) + "/" + (bw < 88 ? qf(e.b) : hv(e.b));
       box(X0, y, bw, h, mix(e.c, q.G.bg, .72), 8);
       if (e.u > 0) box(X0, y, Math.max(8, bw * Math.min(1, e.u / e.b)), h, mix(e.c, q.G.bg, .45), 8);
       q.t(s, X0 + 7, m, bw < 88 ? 11 : 12, q.Wt, 600);
       q.t("+", X0 + bw - 7, m, 12.5, q.Wt, 600, "right");
       q.t(r, X0 + bw - (bw < 88 ? 19 : 22), m, bw < 88 ? 9.5 : 10.5, q.ink(.12), 400, "right");
       zone(X0 - 2, y - 3, cw, h + 6, () => n22Add(e.row, 2));
       tag({
        k: "add",
        i: e.n,
        q: 2
       });
      });
     }, bar = (q, G_, g, x, y, w) => {
      const aw = 40, cw = (w - aw) / G_.length;
      box(x, y, aw - 4, 40, q.ink(.86), 9);
      q.t("All", x + (aw - 4) / 2, y + 20, 12.5, q.Wt, 600, "center");
      zone(x - 6, y - 6, aw + 4, 50, all);
      tag({
       k: "all"
      });
      G_.forEach((e, i) => {
       const X0 = x + aw + i * cw, me = e === g;
       box(X0, y, cw - (i < 3 ? 4 : 0), 40, mix(e.c, q.G.bg, me ? .3 : .84), 9);
       q.t(e.n, X0 + (cw - 4) / 2, y + 14, 12, me ? q.Wt : e.c, 600, "center", cw - 8);
       q.t(e.A.length ? hv(e.left) : hv(e.wb), X0 + (cw - 4) / 2, y + 28.5, 10.5, me ? q.Wt : q.soft, 400, "center");
       door(e, "", X0 - 2, y - 6, cw, 50);
      });
     }, page = (q, P_, G_, x, y, w, h) => {
      const g = G_.find(g => g.cat === V.td.ov[0]) || G_[0], ow = !!g.own && "own" === V.td.ov[1], a = g.A.find(a => a.k === V.td.ov[1]) || g.A[0], big = h > 520;
      bar(q, G_, g, x, y, w);
      let Y = y + 48, b = y + h;
      V.swp = d => {
       const L = G_.flatMap(g => g.A.length ? [ ...g.A.map(a => [ g.cat, a.k ]), ...g.own ? [ [ g.cat, "own" ] ] : [] ] : [ [ g.cat, "" ] ]), i = L.findIndex(e => e[0] === g.cat && e[1] === (ow ? "own" : a ? a.k : ""));
       V.td.ov = L[(i + d + L.length) % L.length];
       draw();
      };
      const cards = (E, t) => {
       const u = E.reduce((v, e) => v + e.u, 0), b_ = E.reduce((v, e) => v + e.b, 0);
       Y += 4;
       q.t(t, x, Y + 10, 20, q.Wt, 600);
       q.t(qf(u) + " of " + hv(b_) + " this week", x + w, Y + 10, 12.5, q.Wt, 600, "right");
       Y += 30;
       const rh = Math.min(84, (b - Y) / E.length);
       E.forEach(e => {
        const bh = rh - 8;
        box(x, Y, w, bh, mix(e.c, q.G.bg, .8), 11);
        q.t(nm(e, 1), x + 14, Y + .32 * bh, 16, q.Wt, 600);
        const n = Math.max(Math.round(2 * e.b), Math.ceil(2 * e.u));
        for (let i = 0; i < n; i++) box(x + 14 + 21 * i, Y + .62 * bh, 18, 10, i < 2 * e.u ? e.c : mix(e.c, q.G.bg, .55), 3);
        q.t(qf(e.u) + " of " + hv(e.b), x + w - 88, Y + bh / 2, 12.5, q.ink(.12), 400, "right");
        plus(q, e, x + w - 76, Y + bh / 2 - 16, 64, 32);
        Y += rh;
       });
      };
      if (!a) return cards(g.E, "Every week");
      const pre = g.own ? 42 : 0, oww = g.own ? 60 : 0, cw = Math.min(w / 3, (w - pre - oww + (g.own ? 0 : 4)) / g.A.length), chip = (s, X0, cw_, me, c) => {
       box(X0, Y, cw_ - 4, 26, mix(c, q.G.bg, me ? .35 : .86), 8);
       q.t(s, X0 + (cw_ - 4) / 2, Y + 13, 12.5, me ? q.Wt : c, 600, "center", cw_ - 12);
      };
      if (g.own) q.t("Chair", x, Y + 13, 12, ow ? q.soft : q.Wt, 600);
      g.A.forEach((e, i) => {
       const X0 = x + pre + i * cw;
       chip(e.n, X0, cw, !ow && e === a, e.c);
       H.mark(q, e, X0 + cw - 11, Y + 6, 1.6);
       door(g, e.k, X0 - 2, Y - 4, cw, 34);
      });
      if (g.own) {
       chip("Own", x + w - oww + 6, oww - 2, ow, g.c);
       door(g, "own", x + w - oww + 2, Y - 4, oww + 4, 34);
      }
      Y += 34;
      if (ow) return cards([ g.own ], "Own admin");
      Y = H.head(q, P_, a, x, Y, w);
      if (big) Y = H.lines(q, a.o.y, x, Y, w, 2);
      if (g.ch.length && (big || a.S.length < 9)) {
       b -= 38;
       week(q, g.ch, x, b + 6, w);
      }
      H.list(q, P_, a, x, Y + 4, w, b, {
       date: 1,
       hg: big ? 20 : 16,
       ex: big ? 18 : 14
      });
     }, ev = f => (q, x, y, w, h) => {
      const P_ = n35Plan(q), G_ = cats(q, P_);
      if (V.td.ok !== V.k) {
       V.td.ok = V.k;
       V.td.ov = null;
      }
      if (V.td.ov) return page(q, P_, G_, x, y, w, h);
      f(q, P_, G_, x, y, w, h, h > 520);
     }, key = (q, a, x, y, w, h) => {
      V.kf = mix(a.c, q.G.bg, .42);
      n34Key(q, a.c, a.o.id, a.cur.g, x, y, w, h, 1);
      V.kf = null;
     };
     Object.assign(H, {
      all,
      cats,
      go,
      door,
      sum,
      when,
      nm,
      plus,
      week,
      key,
      ev
     });
     return {};
    })(),
    ...(() => {
     const tag = t => {
      hits[hits.length - 1].tk = t;
     }, ofC = (q, a) => q.C.find(c => c.k === a.k), rk = a => a.cur ? n34K(n34Run(a.o.id, a.cur.g)) : "", on = (P_, a, s) => P_.on[n34Id(a.o.id, s.g)], dy = (P_, a, s) => {
      const o = on(P_, a, s);
      return o ? n32Dt(o.b) : "";
     }, hv = v => qf(Math.max(0, v)) + " h", sts = a => a.o.g.map(([n], gi) => {
      const S_ = a.S.filter(s => s.gi === gi);
      return {
       n,
       gi,
       S: S_,
       h: S_.reduce((v, s) => v + s.h, 0),
       left: S_.reduce((v, s) => v + (s.done ? 0 : s.h), 0),
       dn: S_.every(s => s.done),
       on: S_.some(s => s.cur)
      };
     }), ck = (a, s) => !s.done && !!(s.cur || n34Run(a.o.id, s.g) || a.cur && a.S.indexOf(s) === a.S.indexOf(a.cur) + 1), sz = (s, z, w, b = 400) => {
      while (z > 9 && mW(s, z, b) > w) z -= .25;
      return z;
     }, txt = (q, s, x, y, z, c, b, w, al = "left") => q.t(s, x, y, sz(s, z, w, b), c, b, al, w + 1), ring = (q, a, s, cx, cy, r) => {
      disc(cx, cy, r, s.done ? a.c : null, s.done ? null : s.cur ? q.Wt : mix(a.c, q.G.bg, .35), 1.4);
      if (s.done) {
       seg(cx - .42 * r, cy, cx - .08 * r, cy + .36 * r, "#0a0b0e", 1.5);
       seg(cx - .08 * r, cy + .36 * r, cx + .46 * r, cy - .36 * r, "#0a0b0e", 1.5);
      }
     }, open = (q, a, s, x, y, w, h) => {
      if (s.done) return;
      const c = ofC(q, a);
      zone(x, y, w, h, s.cur && c ? () => n30Card(c.k) : () => n34Sh(a.o.id, s.g));
      tag(s.cur ? {
       k: "card",
       i: a.k
      } : {
       k: "step",
       i: s.g
      });
     }, tick = (a, s, x, y, w, h) => {
      zone(x, y, w, h, () => n32Tk(a, s));
      tag({
       k: "tick",
       i: s.g
      });
     }, key = (q, a, s, x, y, w, h, zy, zh) => {
      V.kf = s.cur ? mix(a.c, q.G.bg, .4) : null;
      n34Key(q, a.c, a.o.id, s.g, x, y, w, h, 1);
      V.kf = null;
      const z = hits[hits.length - 1];
      z.x -= 3;
      z.w += 6;
      z.y = zy;
      z.h = zh;
     }, say = (a, s) => {
      const k = n34K(n34Run(a.o.id, s.g));
      return "done" === k ? "Claude is done, your turn" : "stuck" === k ? "Claude needs a file from you" : "busy" === k ? "Claude is working on it" : "Claude first: " + s.ai;
     }, mark = (q, a, cx, cy, r = 2.3) => {
      const k = rk(a);
      if ("done" === k || "stuck" === k) disc(cx, cy, r, "done" === k ? q.ink(.12) : "#d98a6a");
     }, when = (P_, a) => {
      const d = P_.land[a.o.id];
      return d ? "done " + n35So(d) : "";
     }, head = (q, P_, a, x, Y, w, o = {}) => {
      q.t(a.n, x, Y + 10, o.z || 21, q.Wt, 600);
      if (!a.cur) {
       q.t("Everything is handed in", x + w, Y + 10, 12, a.c, 600, "right");
       return Y + 28;
      }
      q.t(hv(a.left) + " left", x + w, Y + 4, 12.5, q.Wt, 600, "right");
      q.t(when(P_, a), x + w, Y + 19, 11, q.soft, 400, "right");
      return Y + 28;
     }, lines = (q, s, x, Y, w, n, z = 11.5) => {
      const L = wr(s, z, w);
      L.slice(0, n).forEach((l, i) => q.t(l + (i === n - 1 && L.length > n ? "…" : ""), x, Y + 6 + 15 * i, z, q.ink(.25)));
      return Y + 15 * Math.min(n, L.length) + 4;
     }, list = (q, P_, a, x, Y, w, b, o = {}) => {
      const G_ = sts(a), n = a.S.length, hg = o.hg || 20, ex = o.ex ?? 18, rh = Math.max(13, Math.min(o.mx || 38, (b - Y - G_.length * hg - (a.cur ? ex : 0)) / n)), two = rh >= 33, dc = o.date ? 42 : 0;
      G_.forEach(g => {
       q.t(g.n, x, Y + .5 * hg, 12, g.dn ? q.soft : a.c, 600);
       const r = g.dn ? "done" : hv(g.left);
       q.t(r, x + w, Y + .5 * hg, 10.5, q.soft, 400, "right");
       seg(x + mW(g.n, 12, 600) + 8, Y + .5 * hg, x + w - mW(r, 10.5) - 8, Y + .5 * hg, q.ink(.86), 1);
       Y += hg;
       g.S.forEach(s => {
        const H_ = rh + (s.cur ? ex : 0), m = Y + (s.cur && ex ? rh / 2 + 2 : rh / 2), k = ck(a, s), kw = k ? 64 : 0, mt = m - (two && !s.cur && !s.done ? 6 : 0), sub = s.cur ? say(a, s) : "Yours: " + s.me;
        if (s.cur) box(x - 5, Y, w + 10, H_ - 2, mix(a.c, q.G.bg, o.bg || .7), 9);
        ring(q, a, s, x + 8, m, Math.min(6.5, .36 * rh));
        txt(q, s.g, x + 23, mt, Math.min(13.5, .74 * rh), s.done ? q.soft : q.Wt, s.cur ? 600 : 400, w - 23 - 32 - kw - (s.cur ? 0 : dc));
        if (s.cur && ex > 8) txt(q, (o.date && dy(P_, a, s) ? dy(P_, a, s) + ". " : "") + sub, x + 23, Y + rh + ex / 2 - 3, 10.5, q.ink(.16), 400, w - 28); else if (two && !s.done) txt(q, sub, x + 23, m + 9, 10, q.soft, 400, w - 23 - 34 - kw - dc);
        if (dc && !s.done && !s.cur) {
         const dt = s.due ? n32Dt(s.due) : dy(P_, a, s);
         if (s.due) l6Tri(x + w - 33 - mW(dt, 10.5) - 8, m, 3.5, a.c);
         q.t(dt, x + w - 33, m, 10.5, q.ink(.35), 400, "right");
        }
        q.t(hv(s.h), x + w, m, Math.min(11.5, .7 * rh), s.done ? q.soft : s.cur ? q.Wt : q.ink(.2), s.cur ? 600 : 400, "right");
        open(q, a, s, x + 22, Y, w - 22, H_);
        if (k) {
         const kh = Math.min(23, rh - 2), kx = x + w - 34 - 60 - (s.cur ? 0 : dc);
         key(q, a, s, kx, m - kh / 2, 58, kh, Y, H_);
        }
        tick(a, s, x - 8, Y, 30, H_);
        Y += H_;
       });
      });
      return Y;
     };
     Object.assign(n36H, {
      mark,
      head,
      lines,
      list,
      txt,
      sz,
      wr,
      fit: (t, w) => t
     });
     return {};
    })(),
    ...(() => {
     const H = n36H, pi = Math.PI, hv = v => qf(Math.max(0, v)) + " h", tag = t => {
      hits[hits.length - 1].tk = t;
     }, mk = E_ => f => E_((q, P_, G_, x, y, w, h, big) => {
      const bg = q.G.bg, m = (c, a) => mix(c, bg, a), Wt = q.Wt, ink = q.ink, soft = q.soft, t = q.t, T = (s, x, y, z, c, b, w, al) => H.txt(q, s, x, y, z, c, b, w, al), pt = o => {
       if (o.f) {
        X.fillStyle = o.f;
        X.fill();
       }
       if (o.s) {
        X.strokeStyle = o.s;
        X.lineWidth = o.l || 1;
        X.lineCap = o.cap || "round";
        X.lineJoin = "round";
        X.stroke();
       }
      }, R = (s, cx, cy, z, c, b = 600, an = -pi / 2, al = "center") => {
       X.save();
       X.translate(cx, cy);
       X.rotate(an);
       q.t(s, 0, 0, z, c, b, al);
       X.restore();
      }, P = (pts, o) => {
       X.beginPath();
       pts.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b));
       if (o.z) X.closePath();
       pt(o);
      }, sm = (p, o) => {
       X.beginPath();
       X.moveTo(p[0][0], p[0][1]);
       for (let i = 1; i < p.length - 1; i++) X.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
       const e = p[p.length - 1];
       X.lineTo(e[0], e[1]);
       if (o.z) X.closePath();
       pt(o);
      }, A = (cx, cy, r, a0, a1, c, l = 1, cap = "butt") => {
       X.beginPath();
       X.arc(cx, cy, r, a0, a1);
       X.strokeStyle = c;
       X.lineWidth = l;
       X.lineCap = cap;
       X.stroke();
      }, E = (cx, cy, rx, ry, o, an = 0) => {
       X.beginPath();
       X.ellipse(cx, cy, rx, ry, an, 0, 2 * pi);
       pt(o);
      }, wk = (g, e) => ({
       n: H.nm(e),
       L: H.nm(e, 1),
       c: e.c,
       e,
       g,
       wk: 1,
       own: e === g.own,
       v: e.b,
       u: e.u,
       f: Math.min(1, e.u / e.b),
       k: e === g.own ? "own" : "",
       goal: qf(e.u) + " of " + hv(e.b) + " this week",
       S: [],
       N: 0
      }), LV = g => g.lv || (g.lv = [ ...g.A.map(a => ({
       n: a.n,
       c: a.c,
       a,
       g,
       v: Math.max(0, a.left),
       h: a.h,
       f: a.h ? 1 - a.left / a.h : 1,
       k: a.k,
       goal: a.cur ? a.cur.g : "Everything is handed in",
       end: P_.land[a.o.id] || "",
       S: a.S,
       N: a.S.filter(s => !s.done).length
      })), ...g.ch.map(e => wk(g, e)), ...g.own ? [ wk(g, g.own) ] : [] ]), pj = g => LV(g).filter(l => !l.wk), wl = g => LV(g).filter(l => l.wk), all = G_.flatMap(LV), ap = G_.flatMap(pj), tp = (l, x, y, w, h) => H.door(l.g, l.k, x, y, w, h), ct = (g, x, y, w, h) => H.door(g, "", x, y, w, h), rd = (l, cx, cy, r = 2) => {
       if (l.a) H.mark(q, l.a, cx, cy, r);
      }, hr = l => l.wk ? qf(l.u) + "/" + hv(l.v) : hv(l.v), now = n9D(), dn = d => n32Dn(d, now), day = i => n35Dd(now, i), hd = f => P_.D.map(d => d.it.filter(f).reduce((v, i) => v + i.h, 0)), tot = G_.reduce((v, g) => v + g.left, 0), lastd = Math.max(14, P_.last ? dn(P_.last) : 14), crd = (c, x, y, w, h) => {
       zone(x, y, w, h, () => n34Open(c.o.id, c.cur.g));
       tag({
        k: "card",
        i: c.k
       });
      }, lo = g => [ ...g.E ].sort((a, b) => a.u / a.b - b.u / b.b)[0], nx = (x, y, w, h, o = {}) => {
       const rh = h / G_.length, z = Math.min(13.5, .42 * rh);
       G_.forEach((g, i) => {
        const Y = y + i * rh, c = g.nx && g.nx.a, e = c ? null : lo(g), mm = Y + rh / 2, kw = 60, kh = Math.min(27, rh - 7), two = rh >= 39;
        if (!o.nl) seg(x, Y, x + w, Y, ink(.86), 1);
        t(g.n, x, mm - (two ? 8 : 0), Math.min(13, z), g.c, 600);
        if (two) t(c || g.A.length ? H.sum(g) : qf(g.wu) + "/" + hv(g.wb), x, mm + 9, 10.5, soft);
        const s = c ? c.cur.g : e ? H.nm(e, 1) : "Everything is handed in", X0 = x + 72;
        T(s, X0, mm - (two ? 8 : 0), z, Wt, 600, w - 72 - kw - 8);
        if (two) T(c ? c.n + ", " + hv(c.cur.h) : e ? qf(e.u) + " of " + hv(e.b) + " this week" : "", X0, mm + 9, 10.5, ink(.3), 400, w - 72 - kw - 8);
        ct(g, x - 6, Y, 76, rh);
        if (c) {
         crd(c, X0 - 2, Y, w - 72 - kw - 4, rh);
         H.key(q, c, x + w - kw, mm - kh / 2, kw, kh);
        } else if (e) H.plus(q, e, x + w - kw, mm - kh / 2, kw, kh);
       });
      };
      X.save();
      f({
       q,
       P_,
       G_,
       x,
       y,
       w,
       h,
       big,
       bg,
       m,
       Wt,
       ink,
       soft,
       t,
       T,
       pt,
       R,
       P,
       sm,
       A,
       E,
       LV,
       pj,
       wl,
       all,
       ap,
       tp,
       ct,
       rd,
       hr,
       now,
       dn,
       day,
       hd,
       tot,
       lastd,
       crd,
       lo,
       nx
      });
      X.restore();
     }), CS = K9.stages, WS_ = K9.w1, wst = e => {
      const N_ = WS_[e.n] || [ e.n ], n = Math.max(1, Math.round(e.b - .01)), L = Array(Math.min(4, n)).fill(1);
      let u = e.u;
      for (let i = 0; i < L.length; i++) {
       if (u < L[i] - .01 || i === L.length - 1) return {
        s: N_[i % N_.length],
        h: L[i],
        u: Math.min(L[i], u),
        i,
        n: L.length
       };
       u -= L[i];
      }
     }, cs = a => a.cs || (a.cs = a.o.g.map(([n], gi) => {
      const S_ = a.S.filter(s => s.gi === gi), W_ = (ST.win || []).filter(w => w.id === a.o.id && S_.some(s => s.g === w.g)), c = S_.find(s => s.cur), h0 = S_.reduce((v, s) => v + s.h, 0), h = (ST.bd || {})[a.o.id + "|" + gi] || h0, lg = c ? Math.max(0, ((V.n30 && V.n30.C || []).find(e => e.k === a.k) || {
       u: 0
      }).u) : 0, u = S_.reduce((v, s) => {
       if (!s.done) return v;
       const w = W_.find(w => w.g === s.g);
       return v + (w ? w.u : 0);
      }, 0) + lg;
      return {
       a,
       n,
       gi,
       S: S_,
       h,
       h0,
       id: a.o.id + "|" + gi,
       u,
       s: (CS[a.o.id] || [])[gi] || n + " " + a.n,
       done: S_.every(s => s.done),
       cur: !!c,
       ok: u > 0 && u <= h
      };
     })), cc = a => cs(a).find(c => c.cur) || null, ws = e => {
      const w = wst(e), h = (ST.bd || {})["w|" + e.n] || w.h;
      return {
       s: w.s,
       p: "in",
       h,
       h0: w.h,
       id: "w|" + e.n,
       u: w.u,
       i: w.i,
       e
      };
     }, hb = (q, o, x, y, w, h, c, gp = 4) => {
      const L = o.S && o.h === o.h0 ? o.S.map(s => s.h) : [ o.h ], n = 2 * L.reduce((a, b) => a + b, 0), bw = Math.min(22, (w - gp * (L.length - 1)) / n), k = Math.round(2 * o.u);
      let X0 = x, i = 0;
      L.forEach((v, j) => {
       const dn_ = o.S && o.h === o.h0 && o.S[j].done;
       for (let t = 0; t < 2 * v; t++) {
        box(X0, y, bw - 1.5, h, i < k || dn_ ? c : mix(c, q.G.bg, .62), Math.min(2, h / 3));
        X0 += bw;
        i++;
       }
       X0 += gp;
      });
      return X0 - gp - x;
     }, raw = f => (...z) => f(...z), MO = () => n35Dd(n9D(), -n35Wd(n9D())), lgs = g => g.lgs || (g.lgs = S.p.filter(p => String(p.cat || "Other") === g.cat).flatMap(p => n6E(p).filter(e => e.d && e.q > 0 && e.d <= n9D()).map(e => [ e.d, e.q ]))), lgd = (g, a, b) => lgs(g).reduce((v, e) => v + (e[0] >= a && e[0] < b ? e[1] : 0), 0), twk = g => lgd(g, MO(), n35Dd(MO(), 7)), wkb = g => Math.round(2 * ((n35Bu[g.cat] || 0) * n35Pc() + g.wb)) / 2, RM = (l, P_) => l.rm || (l.rm = l.a ? (() => {
      const e_ = (V.n30.C || []).find(e => e.k === l.a.k), lf0 = e_ ? e_.left : 0;
      return l.a.S.map(s => ({
       s,
       g: s.g,
       gi: s.gi,
       h: s.h,
       r: s.done ? 0 : s.cur ? Math.max(.5, lf0) : s.h,
       done: !!s.done,
       cur: !!s.cur,
       rdy: !s.done && "done" === n34K(n34Run(l.a.o.id, s.g)),
       d: (P_.on[n34Id(l.a.o.id, s.g)] || {}).b || ""
      }));
     })() : [ {
      g: l.L,
      gi: 0,
      h: l.v,
      r: Math.max(0, l.v - l.u),
      done: l.u >= l.v,
      cur: l.u < l.v,
      d: ""
     } ]), lf = (l, P_) => RM(l, P_).reduce((v, s) => v + s.r, 0), wkB = (q, g, x, y, w, h, o = {}) => {
      const n = Math.max(1, Math.round(2 * wkb(g))), bw = Math.min(o.mx || 12, w / n), u = 2 * twk(g), x0 = "center" === o.al ? x + (w - n * bw) / 2 : "right" === o.al ? x + w - n * bw : x;
      for (let i = 0; i < n; i++) box(x0 + i * bw + .5, y, Math.max(1, bw - (bw > 5 ? 1.5 : 1)), h, i < u ? g.c : mix(g.c, q.G.bg, .74), Math.min(1.5, h / 3));
      if (u > n) box(x0, y + h + 1.5, n * bw, 1.5, q.Wt, 0);
     }, c4 = (G_, x, w) => G_.map((g, i) => ({
      g,
      x: x - 4 + i * (w + 12) / 4,
      w: (w + 12) / 4 - 5
     })), MXp = [ "cx", "win", "lv", "no", "hh", "hc", "mx", "pl", "sp", "pr", "prl", "te", "evx", "evp", "fxh", "ofc", "onl" ], act = (lb, fn) => {
      const u = V.td.u = V.td.u || [], n0 = u.length, o = JSON.stringify(MXp.map(k => void 0 === ST[k] ? null : ST[k]));
      fn();
      const L_ = V.td.u = V.td.u || [], ad = L_.splice(n0);
      n22U(lb, () => {
       while (ad.length) {
        const e = ad.pop();
        if ("function" === typeof e) e();
       }
       JSON.parse(o).forEach((v, i) => {
        if (null === v) delete ST[MXp[i]]; else ST[MXp[i]] = v;
       });
       keepS();
      });
      keepS();
      draw();
     }, tnow = () => Date.now() + (V.tsk || 0), say = s => {
      V.di = s;
      draw();
     }, HF = K9.halves, W1 = K9.w1, W4 = K9.w4, G4 = K9.groups, rz = (i, md) => {
      if (1 !== md && 4 !== md) return i;
      if (i.wk) {
       const e = i.l.e, n = Math.max(1, Math.round(e.b - .01));
       if (4 === md) {
        const h = Math.min(4, n);
        return {
         ...i,
         g: W4[e.n] || e.n,
         sh1: W4[e.n] || e.n,
         g0: "w",
         b: h,
         u: Math.min(h, e.u),
         left: Math.max(0, h - e.u)
        };
       }
       const N_ = W1[e.n] || [ e.n ], j = Math.min(n - 1, Math.floor(e.u + .01));
       return {
        ...i,
        g: N_[j % N_.length],
        sh1: N_[j % N_.length],
        g0: "w" + j,
        b: 1,
        u: Math.min(1, e.u - j),
        left: Math.max(0, 1 - (e.u - j))
       };
      }
      if (1 === md) {
       if (i.b < 1.01) return i;
       const n = Math.ceil(i.b - .01), j = Math.min(n - 1, Math.floor(i.u + .01)), N_ = (L => L && L[Math.min(L.length - 1, j)])(HF[i.g0]) || [ i.g, SHT[i.g0] || i.g ];
       return {
        ...i,
        g: N_[0],
        sh1: N_[1],
        g0: i.g0 + "#" + j,
        b: 1,
        u: i.u - j,
        left: Math.max(0, 1 - (i.u - j))
       };
      }
      const a = i.l.a, cur = a.S.find(s => s.cur);
      let g0 = 0;
      const g = (G4[a.o.id] || []).find(e => {
       if (cur.gi < g0 + e[0]) return 1;
       g0 += e[0];
      });
      if (!g) return i;
      const S_ = a.S.filter(s => s.gi >= g0 && s.gi < g0 + g[0]), b = S_.reduce((v, s) => v + (s.cur ? i.b : s.h), 0), dn = S_.reduce((v, s) => v + (s.done ? s.h : 0), 0), rest = S_.reduce((v, s) => v + (s.done || s.cur ? 0 : s.h), 0);
      return {
       ...i,
       sh1: g[1],
       g0: "g" + g0,
       b,
       u: dn + Math.min(i.b, i.u),
       left: rest + i.left,
       stp: i.left
      };
     }, MX = (id, rule, f, md) => C2(K => {
      const {q, P_, G_, x, y, w, h, m, Wt, ink, t, LV, all, ct, rd, big} = K;
      clearTimeout(V.lvT);
      const M = ST.mx = ST.mx || {}, z = M[id] = M[id] || {}, IT = all.map(l => {
       const c = l.a && (V.n30.C || []).find(e => e.k === l.a.k);
       if (l.a && !c) return null;
       const cu = RM(l, P_).find(s => s.cur);
       return l.a ? {
        l,
        k: l.n,
        n: l.n,
        c: l.c,
        cat: l.g.cat,
        g: c.g,
        g0: c.g0,
        id: c.id,
        b: c.b,
        u: c.u,
        left: Math.max(0, c.b - c.u),
        row: c.row,
        C: c,
        cl: n34K(n34Run(c.id, c.g0)),
        d: cu && cu.d || "z",
        p: c.p,
        tot: lf(l, P_)
       } : {
        l,
        k: l.n,
        n: l.own ? "Own" : l.n,
        c: l.c,
        cat: l.g.cat,
        ...(w => ({
         g: w.s,
         g0: "w" + w.i,
         b: w.h,
         u: w.u,
         left: Math.max(0, w.h - w.u)
        }))(wst(l.e)),
        row: l.e.row,
        wk: 1,
        cl: "",
        d: "y",
        p: l.e.row.l.p,
        tot: Math.max(0, l.v - l.u)
       };
      }).filter(Boolean).map(i => rz(i, md)).map(i => ({
       ...i,
       sp: !i.wk && i.b > 1.01 && 4 !== md ? n32Sp[i.g0] || "" : ""
      })).sort((a, b) => a.d.localeCompare(b.d)), by = n => IT.find(i => i.k === n) || null, PJ = IT.filter(i => !i.wk), sel = by(z.pk) || PJ[0] || IT[0] || null, big_ = [ ...PJ ].sort((a, b) => b.left - a.left)[0] || null, lng_ = [ ...PJ ].sort((a, b) => b.tot - a.tot)[0] || null, B = y + h, kh = big ? 44 : 36, tl = PJ.reduce((v, i) => v + i.tot, 0), E = {
       IT,
       PJ,
       by,
       sel,
       sb: by(z.pk) || big_,
       sl: (by(z.pk) && !by(z.pk).wk ? by(z.pk) : null) || lng_,
       B,
       kh,
       yk: B - kh,
       tl,
       zt: big ? 24 : 19,
       tb: (o = {}) => {
        const h1 = big ? 17 : 15, h2 = big ? 15 : 13, rh = big ? 21 : 17.5, y0 = y - 4;
        c4(G_, x, w).forEach(({g, x: a, w: ww}) => {
         const L = LV(g), lv = g.A.length ? L.filter(l => l.a).reduce((v, l) => v + lf(l, P_), 0) : Math.max(0, g.wb - g.wu), z1 = Math.min(big ? 14.5 : 13, (ww - 5) / mW(g.n + qf(lv), 1, 600));
         t(g.n, a, y0 + h1 / 2, z1, g.c, 600);
         t(qf(lv), a + ww - 2, y0 + h1 / 2, z1, Wt, 600, "right");
         wkB(q, g, a, y0 + h1 + h2 / 2 - 3, ww - 36, 5, {
          mx: 7
         });
         t(qf(twk(g)) + "/" + qf(wkb(g)), a + ww - 2, y0 + h1 + h2 / 2, 11, ink(.3), 400, "right");
         ct(g, a - 3, y - 9, ww + 4, h1 + h2 + 6);
         L.forEach((l, i) => {
          const yy = y0 + h1 + h2 + 3 + (i + .5) * rh, r = lf(l, P_), me = o.sel === l.n, lk = o.lock && o.lock(l.n), s = l.own ? "Own" : l.n, zz = big ? 14 : 12.5;
          if (me) box(a - 4, yy - rh / 2 + 1, ww + 4, rh - 2, m(l.c, .4), 6);
          t(s, a, yy, zz, lk ? ink(.76) : me ? Wt : !r ? ink(.6) : l.wk ? ink(.3) : ink(.06), me || !l.wk ? 600 : 400);
          if (!lk && !o.nord) rd(l, a + 4 + mW(s, zz, 600), yy - 4, 1.6);
          if (o.mark) o.mark(l, a, yy, ww, rh, zz);
          t(r ? qf(r) : "✓", a + ww - 2, yy, zz, lk ? ink(.76) : me ? Wt : l.wk ? ink(.4) : g.c, 600, "right");
          zone(a - 4, yy - rh / 2, ww + 5, rh, () => {
           if (lk) return say("string" === typeof lk ? lk : "Locked");
           if (o.tap) return o.tap(l.n, l);
           z.pk = l.n;
           keepS();
           draw();
          });
          tag({
           k: "sel",
           i: l.n
          });
         });
        });
        const Y = y0 + h1 + h2 + 6 * rh + 9;
        seg(x - 6, Y, x + w + 6, Y, ink(.82), 1);
        t(rule, x, Y + (big ? 17 : 14), big ? 14 : 12.5, ink(.3));
        return Y + (big ? 34 : 27);
       },
       ky: (s, a, b, ww, hh, fn, o = {}) => n22Key(q.G, a, b, ww, hh, {
        s,
        size: o.z || Math.min(16, .38 * hh),
        fill: o.off ? ink(.93) : o.main ? "#eceae4" : o.c ? m(o.c, .5) : ink(.8),
        ink: o.off ? ink(.6) : o.main ? "#111318" : Wt,
        fn: o.off ? () => {} : fn,
        tk: {
         k: "mx",
         i: o.i || s
        }
       }),
       kr: (L, yy = B - kh, hh = kh) => {
        L = L.filter(Boolean);
        const f = L.reduce((v, k) => v + (k.f || 1), 0), u = (w + 8 - 6 * (L.length - 1)) / f;
        let a = x - 4;
        L.forEach(k => {
         const ww = u * (k.f || 1);
         E.ky(k.s, a, yy, ww, hh, k.fn, k);
         a += ww + 6;
        });
       },
       kA: (i, o = {}) => ({
        s: "+½ h",
        i: "+½ h",
        c: i.c,
        fn: () => n22Add(i.row, 2),
        ...o
       }),
       kH: (i, o = {}) => i.wk ? null : {
        s: "Hand in",
        main: 1,
        fn: () => n30Card(i.C.k),
        ...o
       },
       one: (i, Y, o = {}) => {
        const a = o.x ?? x, ww = o.w ?? w, zt = o.z || E.zt;
        t(i.n, a, Y + 8, big ? 16 : 14, i.c, 600);
        if ("done" === i.cl) t("Claude is ready", a + mW(i.n, big ? 16 : 14, 600) + 10, Y + 8.5, 12, ink(.25));
        if (o.r) t(o.r, a + ww, Y + 8, big ? 16 : 14, Wt, 600, "right");
        const L = H.wr(i.g, zt, ww, 600).slice(0, 2);
        let yy = Y + (big ? 21 : 18);
        L.forEach(s => {
         t(s, a, yy + .55 * zt, zt, Wt, 600);
         yy += 1.14 * zt;
        });
        zone(a - 4, Y - 3, ww + 8, yy - Y + 3, () => i.wk ? H.go(i.l.g, i.l.k) : n30Card(i.C.k));
        tag({
         k: "card",
         i: i.k
        });
        if (o.nb) return yy;
        yy += big ? 9 : 6;
        hb(q, {
         h: i.b,
         u: i.u
        }, a, yy, ww - 74, big ? 11 : 9, i.c);
        t(qf(i.u) + " of " + hv(i.b), a + ww, yy + (big ? 5.5 : 4.5), 13, ink(.1), 600, "right");
        return yy + (big ? 24 : 18);
       }
      };
      f(z, E, K);
     }, md), SHT = K9.short, SHW = K9.wkShort, DT = f => MX("dots", "", (z, E, K) => {
      const {q, P_, G_, x, y, w, h, m, Wt, ink, t, big, ct} = K, now = n9D(), IT = E.IT, ci = c => [ "Research", "Teaching", "Chair & Admin", "Chores", "Personal" ].indexOf(c), PR = [ ...q.A ].sort((a, b) => ci(a.cat) - ci(b.cat)).map(a => {
       const c = (V.n30.C || []).find(c => c.k === a.k), S_ = a.S.map(s => ({
        s,
        a,
        g: s.cur && c ? c.g : s.g,
        g0: s.g,
        h: Math.max(1, Math.round(s.h)),
        n: a.n,
        c: a.c,
        ci: ci(a.cat),
        cur: !!s.cur,
        done: !!s.done,
        id: n34Id(a.o.id, s.g),
        sp: n32Sp[s.g] || "",
        u: s.done ? s.h : s.cur && c ? Math.min(s.h, Math.max(0, c.u)) : Math.min(s.h, (((ST.te || {})[a.o.id] || {}).pu || {})[s.g] || 0),
        rdy: s.cur && "done" === n34K(n34Run(a.o.id, s.g))
       }));
       return {
        a,
        n: a.n,
        c: a.c,
        cat: a.cat,
        S: S_,
        cur: S_.find(s => s.cur) || null,
        h: S_.reduce((v, s) => v + s.h, 0),
        dn: S_.reduce((v, s) => v + s.u, 0)
       };
      }), PL = ST.pl || {}, st0 = now < K9.year.work ? K9.year.work : now, okD = d => n35Wd(d) < 5 && !(P_.fz || {})[d], nxD = (d, k = 1) => {
       let e = d;
       do {
        e = n35Dd(e, k);
       } while (!okD(e));
       return e;
      }, fsD = d => okD(d) ? d : nxD(d), pdT = s => {
       const p = !s.done && PL[s.id];
       if (!p) return null;
       let d = p < now ? fsD(now) : p;
       const o = [];
       for (let k = 0; k < s.h; k++) {
        o.push(d);
        if (s.sp) d = nxD(d);
       }
       return o;
      }, dyN = d => {
       const k = n32Dn(d, now);
       return 0 === k ? "now" : k < 14 ? n35Wn[n35Wd(d)].slice(0, 2) : +d.slice(8) + "/" + +d.slice(5, 7);
      }, dayT = s => {
       const o = P_.on[s.id];
       if (o) return o.b;
       const w_ = (ST.win || []).find(w => w.id === s.a.o.id && w.g === s.g);
       return w_ && w_.d <= now ? w_.d : now;
      }, ALL = PR.flatMap(p => p.S).map((s, j) => ({
       ...s,
       j,
       pd: pdT(s),
       dt: dayT(s)
      })).sort((a, b) => b.done - a.done || a.s.w - b.s.w || a.ci - b.ci || a.j - b.j), CT = (PR.forEach(p => p.S.forEach(s => {
       s.pd = pdT(s);
      })), G_.map(g => {
       const P = PR.filter(p => p.cat === g.cat);
       return {
        g,
        P,
        h: P.reduce((v, p) => v + p.h, 0),
        dn: P.reduce((v, p) => v + p.dn, 0)
       };
      })), T_ = {
       h: CT.reduce((v, c) => v + c.h, 0),
       dn: CT.reduce((v, c) => v + c.dn, 0),
       pl: PR.reduce((v, p) => v + p.S.reduce((v, s) => v + (s.pd ? s.h - s.u : 0), 0), 0)
      }, B = y + h, EN = P_.last ? "ready " + n32Dt(P_.last) : "", nmT = s => s.g === s.g0 && SHT[s.g] || s.g, CL = K9.fixed.filter(e => !e.fly).map(e => ({
       ...e,
       c: (PR.find(p => p.a.o.id === e.id) || {
        c: "#c4a46a"
       }).c
      })).sort((a, b) => a.d.localeCompare(b.d)), clN = n => CL.filter(e => e.n === n).reduce((v, e) => v + e.h, 0), clD = n => CL.filter(e => e.n === n && e.d < now).reduce((v, e) => v + e.h, 0), csq = (e, a, b, g) => {
       if (e.d < now) disc(a + g / 2, b + g / 2, .42 * g, e.c); else box(a + .08 * g, b + .08 * g, .84 * g, .84 * g, m(e.c, .34), Math.max(.6, .16 * g));
      }, cz = (e, a, b, ww, hh) => {
       zone(a, b, ww, hh, () => say(e.f + ", " + n35Wn[n35Wd(e.d)] + " " + n32Dt(e.d) + ": " + e.h + " h in class, fixed"));
       tag({
        k: "mx",
        i: "c" + e.n + e.d
       });
      }, blk = (L, a, b, g, rows) => {
       let k = 0, X0 = a, w0_ = "";
       L.forEach(e => {
        const w_ = n35Dd(e.d, -n35Wd(e.d));
        if (w0_ && w_ !== w0_) {
         X0 += Math.ceil(k / rows) * g + .7 * g;
         k = 0;
        }
        w0_ = w_;
        const k0 = k;
        for (let i = 0; i < e.h; i++, k++) csq(e, X0 + Math.floor(k / rows) * g, b + k % rows * g, g);
        const c0 = Math.floor(k0 / rows), c1 = Math.floor((k - 1) / rows);
        cz(e, X0 + c0 * g, b, (c1 - c0 + 1) * g, rows * g);
       });
       return X0 + Math.ceil(k / rows) * g - a;
      }, blkW = (L, g, rows) => {
       const W_ = {};
       L.forEach(e => {
        const k = n35Dd(e.d, -n35Wd(e.d));
        W_[k] = (W_[k] || 0) + e.h;
       });
       const v = Object.values(W_);
       return v.reduce((a, h) => a + Math.ceil(h / rows) * g, 0) + (v.length - 1) * g * .7;
      }, day = (e, pt, r, o = {}) => {
       const P = Array.from({
        length: e.h
       }, (_, k) => pt(k)), L = CL.filter(v => v.n === e.n), alt = L.findIndex(v => v.d === e.d) % 2, ps = e.d < now, q_ = .93 * r, cr = Math.max(1.2, .22 * r), c = m(e.c, alt ? .7 : .6), run = !L.some(v => v.d < e.d && n32Dn(e.d, v.d) < 3);
       P.forEach(([a, b]) => {
        if (ps) return disc(a, b, r, e.c);
        X.save();
        X.translate(a, b);
        if (o.rot) X.rotate(Math.atan2(b - o.rot[1], a - o.rot[0]) + pi / 2);
        X.beginPath();
        X.roundRect(-q_, -q_, 2 * q_, 2 * q_, cr);
        X.fillStyle = c;
        X.fill();
        X.restore();
       });
       [ n35Wn[n35Wd(e.d)].slice(0, 2), run && !o.nn ? e.n : "" ].forEach((v, k) => {
        if (!P[k] || !v) return;
        const zz = Math.min(big ? 10.5 : 9, 1.72 * r / mW(v, 1, 600));
        if (zz >= 5.8) t(v, P[k][0], P[k][1] + .5, zz, ps ? "#15171c" : k ? Wt : m(e.c, .12), 600, "center");
       });
       P.forEach(([a, b], k) => {
        zone(a - 1.1 * r, b - 1.1 * r, 2.2 * r, 2.2 * r, () => say(e.f + ", " + n35Wn[n35Wd(e.d)] + " " + n32Dt(e.d) + ": " + e.h + " h in class, fixed"));
        tag({
         k: "mx",
         i: (k ? "q" : "c") + e.n + e.d + (k || "")
        });
       });
      }, cls = (a, b, ww, hh, o = {}) => {
       const N_ = [ ...new Set(CL.map(e => e.n)) ], lh = big ? 16 : 13;
       t(o.lb || "In class", a, b + .45 * lh, big ? 12 : 10.5, ink(.3), 600);
       t(N_.map(n => n + " " + (clD(n) ? clD(n) + "/" : "") + clN(n) + " h").join(", "), a + ww, b + .45 * lh, big ? 12 : 10.5, ink(.45), 400, "right");
       const av = hh - lh, L = N_.map(n => CL.filter(e => e.n === n));
       let bst = null;
       for (let rows = 1; rows < 9; rows++) {
        const un = L.reduce((v, l) => v + blkW(l, 1, rows), 0) + 2 * (L.length - 1), g = Math.min(ww / un, av / rows);
        if (!bst || g > bst.g) bst = {
         g,
         rows
        };
       }
       let X0 = a;
       L.forEach(l => {
        X0 += blk(l, X0, b + lh, bst.g, bst.rows) + 2 * bst.g;
       });
      }, setP = (s, d, lb) => act(lb || s.n + (d ? " planned" : " not planned"), () => {
       ST.pl = {
        ...ST.pl || {}
       };
       if (d) ST.pl[s.id] = d; else delete ST.pl[s.id];
      }), frD = s => {
       const use = {};
       PR.forEach(p => p.S.forEach(e => {
        if (e.pd) e.pd.forEach((d, k) => {
         if (k >= Math.floor(e.u + .01)) use[d] = (use[d] || 0) + 1;
        });
       }));
       let d = fsD(st0);
       for (let k = 0; k < 200; k++) {
        const n = s.sp ? 1 : s.h;
        if ((use[d] || 0) + n <= 4) return d;
        d = nxD(d);
       }
       return d;
      }, plan = s => {
       const d = frD(s);
       z.s = s.id;
       setP(s, d);
       say(s.n + " on " + n35Wn[n35Wd(d)] + " " + n32Dt(d) + ": " + s.g);
      }, hitT = s => {
       const sl = z.s === s.id;
       z.s = s.id;
       if (s.done) return say(s.n + ", done: " + s.g);
       if (!s.cur) {
        if (s.pd) {
         setP(s, null);
         return say(s.n + " is loose again: " + s.g);
        }
        if (sl) return plan(s);
        return say(s.n + ", " + s.h + " h: " + s.g + ". Tap again to plan");
       }
       const i = IT.find(i => i.C && i.C.k === s.a.k);
       if (!i) return;
       if (i.left < .25) return n30Card(i.C.k);
       if (!s.pd && !s.u) return plan(s);
       V.di = s.n + ": " + s.g;
       return n22Add(i.row, 1);
      }, sheet = () => n22Sheet("Planned", (go, shut) => {
       const L = [];
       (V.n30.A || []).forEach(a => a.S.forEach(q_ => {
        const id = n34Id(a.o.id, q_.g), d = (ST.pl || {})[id];
        if (d && !q_.done) L.push({
         id,
         n: a.n,
         g: q_.g,
         h: q_.h,
         d: d < now ? fsD(now) : d
        });
       }));
       L.sort((a, b) => a.d.localeCompare(b.d));
       const kb = (t_, fn) => {
        const b = b6(t_, "k22", () => {
         fn();
         go();
        });
        b.style.flex = "1";
        return b;
       };
       return [ e6("div", "hd8", {}, e6("b", "", {
        textContent: L.length ? "Planned, " + L.reduce((v, e) => v + e.h, 0) + " h" : "Nothing planned yet"
       }), b6("Close", "dn8", shut)), ...L.length ? L.flatMap(e => [ e6("p", "ms9", {
        textContent: n35Wn[n35Wd(e.d)] + " " + n32Dt(e.d) + ". " + e.n + ", " + e.h + " h: " + e.g
       }), e6("div", "row22", {}, kb("Earlier", () => {
        let d = e.d;
        do {
         d = n35Dd(d, -1);
        } while (d >= now && !okD(d));
        if (d >= now) setP(e, d, e.n + " earlier");
       }), kb("Later", () => setP(e, nxD(e.d), e.n + " later")), kb("Not planned", () => setP(e, null))) ]) : [ e6("p", "ms9", {
        textContent: "Tap a dot: it becomes a square on the next free day."
       }) ] ];
      }), dots = (s, pt, r, o = {}) => {
       const cr9 = V.tn && V.tn.light ? "#343a47" : "#e6dcc0";
       const P = Array.from({
        length: s.h
       }, (_, k) => pt(k)), pn = !!s.pd, lo = o.lo ? m(s.c, o.lo) : pn ? m(s.c, .42) : s.cur ? m(s.c, .52) : m(s.c, .7), wh = s.h > 1 && !s.sp, full = s.cur && s.s.h - s.u < .25, hi = s.c, q_ = .93 * r, cr = Math.max(1.2, .22 * r), ac = wh && !o.arc && !o.rot && Math.abs(P[0][1] - P[P.length - 1][1]) < 1 ? [ (P[0][0] + P[P.length - 1][0]) / 2, P[0][1] ] : P[0];
       const an_ = k => {
        const p = P[k];
        const c_ = o.arc || o.rot;
        return c_ ? Math.atan2(p[1] - c_[1], p[0] - c_[0]) + pi / 2 : 0;
       }, sq_ = (k, c, f) => {
        X.save();
        X.translate(P[k][0], P[k][1]);
        X.rotate(an_(k));
        X.beginPath();
        X.roundRect(-q_, -q_, 2 * q_, 2 * q_, cr);
        X.fillStyle = c;
        X.fill();
        if (f > 0) {
         const g = Math.max(.5, .05 * r);
         [ [ -1, -1 ], [ 0, -1 ], [ 0, 0 ], [ -1, 0 ] ].slice(0, Math.round(4 * f)).forEach(([a, b]) => {
          X.beginPath();
          X.roundRect(a < 0 ? -q_ : g, b < 0 ? -q_ : g, q_ - g, q_ - g, .7 * cr);
          X.fillStyle = hi;
          X.fill();
         });
        }
        X.restore();
       };
       if (s.h > 1) {
        X.beginPath();
        if (o.arc) {
         const [cx, cy, R] = o.arc, a0 = Math.atan2(P[0][1] - cy, P[0][0] - cx), e = P[P.length - 1];
         let a1 = Math.atan2(e[1] - cy, e[0] - cx);
         if (a1 < a0) a1 += 2 * pi;
         X.arc(cx, cy, R, a0, a1);
        } else P.forEach(([a, b], k) => k ? X.lineTo(a, b) : X.moveTo(a, b));
        X.strokeStyle = full ? cr9 : s.done ? hi : lo;
        X.lineWidth = wh ? 2 * (pn ? q_ : r) : Math.max(1.5, .34 * r);
        X.lineCap = "butt";
        X.lineJoin = "round";
        X.stroke();
       }
       P.forEach(([a, b], k) => {
        const f = full ? 0 : Math.max(0, Math.min(1, s.u - k));
        if (pn && !full && f < .999) return sq_(k, lo, f);
        disc(a, b, r, full ? cr9 : f >= .999 ? hi : lo);
        if (f > 0 && f < .999) {
         X.beginPath();
         X.moveTo(a, b);
         X.arc(a, b, r, -pi / 2, -pi / 2 + 2 * pi * f);
         X.closePath();
         X.fillStyle = hi;
         X.fill();
        }
        if (0 !== o.dy && 0) return;
       });
       if (pn && !full && !o.nd) {
        const zz = Math.min(big ? 11 : 9.5, r * (o.nm ? .62 : 1.05));
        if (zz >= 6.5) (wh ? [ ac ] : P).forEach(([a, b], k) => {
         if (!wh && s.u - k >= .999) return;
         const yy = o.nm ? b + .52 * r : b + .5;
         t(dyN(s.pd[k]), a, yy, Math.min(zz, 1.7 * r / mW(dyN(s.pd[k]), 1, 600)), Wt, 600, "center");
        });
       }
       if (o.nm) {
        const c = P.reduce((v, p) => [ v[0] + p[0] / s.h, v[1] + p[1] / s.h ], [ 0, 0 ]), z_ = Math.min(big ? 12 : 10, (2 * r - (o.mn ? 2 : 3)) / mW(s.n, 1, 600)), at = s.sp || o.each ? P : [ wh && 2 === P.length || 3 === P.length && Math.hypot(P[1][0] - c[0], P[1][1] - c[1]) < 2 ? c : P[0] ];
        if (z_ >= (o.mn || 6.5)) at.slice(0, 1).forEach(p => t(s.n, pn && !full && !s.sp ? ac[0] : p[0], (pn && !full && !s.sp ? ac[1] : p[1]) + (pn && !full ? .2 * -r : .5), wh && Math.abs(P[0][1] - P[P.length - 1][1]) < 1 ? Math.min(big ? 13 : 11, 1.3 * z_) : z_, full || s.done ? "#15171c" : s.cur || s.pd ? Wt : m(s.c, .05), 600, "center"));
       }
       if (z.s === s.id && !o.nz) {
        X.strokeStyle = "rgba(255,255,255,.75)";
        X.lineWidth = 1.4;
        if (pn && !full && wh && !o.arc && Math.abs(P[0][1] - P[P.length - 1][1]) < 1) {
         X.beginPath();
         X.roundRect(P[0][0] - q_ - .8, P[0][1] - q_ - .8, P[P.length - 1][0] - P[0][0] + 2 * q_ + 1.6, 2 * q_ + 1.6, cr);
         X.stroke();
        } else P.forEach(([a, b]) => {
         X.beginPath();
         if (pn && !full && !o.arc && !o.rot) X.roundRect(a - q_ - .8, b - q_ - .8, 2 * q_ + 1.6, 2 * q_ + 1.6, cr); else X.arc(a, b, r + .8, 0, 2 * pi);
         X.stroke();
        });
       }
       if (!o.nz) P.forEach(([a, b], k) => {
        zone(a - 1.1 * r, b - 1.1 * r, 2.2 * r, 2.2 * r, () => hitT(s));
        tag({
         k: "mx",
         i: "o" + s.id + (k ? "." + k : "")
        });
       });
      }, top = (o = {}) => {
       const y0 = y - 6, tf = Math.max(0, Math.min(1, n32Dn(now, K9.year.from) / n32Dn(K9.year.to, K9.year.from)));
       let Y = y0;
       if (!o.nb) {
        const z1 = big ? 27 : 21;
        t(qf(T_.dn), x - 3, Y + (big ? 13 : 10), z1, Wt, 600);
        t("of " + T_.h + " h done, " + EN, x + 3 + mW(qf(T_.dn), z1, 600), Y + (big ? 15.5 : 12), big ? 14.5 : 12, ink(.25), 400);
        {
         const lb = T_.pl ? qf(T_.pl) + " h planned" : "Plan", kw = (big ? 22 : 18) + mW(lb, big ? 12.5 : 11, 600);
         E.ky(lb, x + w + 6 - kw, Y + (big ? 1 : 0), kw, big ? 23 : 20, sheet, {
          i: "plan",
          z: big ? 12.5 : 11
         });
        }
        Y += big ? 31 : 24;
        const bw = w + 12, bh = big ? 6 : 5;
        box(x - 6, Y, bw, bh, ink(.88), bh / 2);
        let X0 = x - 6;
        CT.forEach(c => {
         const v = bw * c.dn / T_.h;
         if (v > 0) box(X0, Y, Math.max(2, v), bh, c.g.c, Math.min(bh / 2, v / 2));
         X0 += v;
        });
        CT.forEach(c => {
         const v = bw * c.P.reduce((v, p) => v + p.S.reduce((v, s) => v + (s.pd ? s.h - s.u : 0), 0), 0) / T_.h;
         if (v > 0) box(X0, Y, v, bh, m(c.g.c, .55), 0);
         X0 += v;
        });
        box(x - 6 + bw * tf - 1, Y - 3, 2, bh + 6, Wt, 1);
        Y += bh + (big ? 12 : 9);
       } else Y += big ? 7 : 6;
       const V_ = CT.map(c => ({
        c,
        n: c.g.n,
        s: c.h ? qf(c.dn) + "/" + c.h : qf(twk(c.g)) + "/" + qf(wkb(c.g))
       })), nt = z => V_.reduce((v, e) => v + mW(e.n, z, 600) + mW(e.s, z, 600) + 4, 0);
       let zz = big ? 13.5 : 12;
       while (zz > 9 && nt(zz) > w - 14) zz -= .25;
       const gp = (w + 8 - nt(zz)) / 4;
       let Xc = x - 4 + gp / 2;
       V_.forEach(({c, n, s}) => {
        const a = mW(n, zz, 600), b = mW(s, zz, 600);
        t(n, Xc, Y, zz, c.g.c, 600);
        t(s, Xc + a + 4, Y, zz, c.dn > 0 || !c.h ? Wt : ink(.4), 600);
        ct(c.g, Xc - gp / 2, Y - 10, a + b + 4 + gp, 20);
        Xc += a + b + 4 + gp;
       });
       return Y + (big ? 13 : 10);
      }, tiles = (Y0, hh) => {
       const L = PR.filter(p => p.cur), n = 3, rh = hh / Math.ceil(L.length / n), cw = (w + 12) / n, g = big ? 1.8 : 1.3;
       L.forEach((p, j) => {
        const s = p.cur, a = x - 6 + j % n * cw + g, b = Y0 + Math.floor(j / n) * rh + g, ww = cw - 2 * g, h_ = rh - 2 * g, hn = s.s.h - s.u < .25, nm = hn ? "hand in" : nmT(s);
        box(a, b, ww, h_, hn ? "#e6dcc0" : m(p.c, .82), 8);
        X.save();
        X.beginPath();
        X.roundRect(a, b, ww, h_, 8);
        X.clip();
        if (!hn && s.u > 0) box(a, b, ww * Math.min(1, s.u / s.s.h), h_, m(p.c, .45), 0);
        X.restore();
        const z1 = big ? 14 : 12, z2 = Math.min(big ? 12 : 10.5, (ww - (s.pd ? 34 : 14)) / mW(nm, 1, 400));
        t(p.n, a + 7, b + .31 * h_, z1, hn ? "#15171c" : Wt, 600);
        t(nm, a + 7, b + .71 * h_, z2, hn ? "#15171c" : ink(.08), 400);
        const r = big ? 3.6 : 2.9;
        for (let k = 0; k < s.h; k++) (s.pd ? (a_, b_, r_, c_) => box(a_ - r_, b_ - r_, 2 * r_, 2 * r_, c_, 1) : disc)(a + ww - 8 - (s.h - 1 - k) * r * 2.35, b + .31 * h_, r, hn ? "#15171c" : k < s.u - .99 ? m(p.c, .7) : p.c);
        if (s.h > 1 && !s.sp && s.u < 1) box(a + ww - 8 - (s.h - 1) * r * 2.35, b + .31 * h_ - r, (s.h - 1) * r * 2.35, 2 * r, hn ? "#15171c" : p.c, 0);
        if (s.pd && !hn) t(dyN(s.pd[Math.min(s.h - 1, Math.floor(s.u + .01))]), a + ww - 6, b + .71 * h_, big ? 11 : 9.5, Wt, 600, "right");
        zone(a - g, b - g, cw, rh, () => hitT(s));
        tag({
         k: "mx",
         i: "t" + p.n
        });
       });
      }, next = (Y0, n, lh) => {
       ALL.filter(s => s.cur).map(s => ({
        ...s,
        q: s.pd ? "0" + s.pd[0] : "1" + s.dt
       })).sort((a, b) => a.q.localeCompare(b.q)).slice(0, n).forEach((s, j) => {
        const Y = Y0 + j * lh, hn = s.s.h - s.u < .25, z1 = big ? 14 : 12;
        box(x - 6, Y + 1, w + 12, lh - 2, hn ? "#e6dcc0" : m(s.c, .84), 7);
        if (!hn && s.u > 0) box(x - 6, Y + 1, (w + 12) * s.u / s.s.h, lh - 2, m(s.c, .55), 7);
        t(s.n, x + 3, Y + lh / 2, z1, hn ? "#15171c" : Wt, 600);
        const nm = hn ? "hand in" : s.g;
        t(nm, x + (big ? 56 : 50), Y + lh / 2, Math.min(big ? 13.5 : 11.5, (w - (big ? 125 : 110)) / mW(nm, 1, 400)), hn ? "#15171c" : ink(.05), 400);
        if (s.pd) box(x + w - mW(n35Wn[n35Wd(s.pd[0])] + " " + n32Dt(s.pd[0]) + ", " + s.h + " h", big ? 12 : 10.5, 400) - (big ? 16 : 14), Y + lh / 2 - (big ? 4 : 3.5), big ? 8 : 7, big ? 8 : 7, hn ? "#15171c" : s.c, 1.5);
        t((s.pd ? n35Wn[n35Wd(s.pd[0])] + " " + n32Dt(s.pd[0]) : n32Dt(s.dt)) + ", " + s.h + " h", x + w, Y + lh / 2, big ? 12 : 10.5, hn ? "#15171c" : ink(.25), 400, "right");
        zone(x - 6, Y, w + 12, lh, () => hitT(s));
        tag({
         k: "mx",
         i: "t" + s.n
        });
       });
      };
      f({
       z,
       E,
       K,
       q,
       P_,
       now,
       PR,
       ALL,
       CT,
       T_,
       EN,
       B,
       top,
       dots,
       hitT,
       nmT,
       tiles,
       next,
       dayT,
       tag,
       sheet,
       dyN,
       CL,
       clN,
       clD,
       csq,
       cz,
       blk,
       blkW,
       cls,
       day,
       wk0: MO()
      });
     }), P90 = {
      g: "#1d1f25",
      k: "#2b2e38",
      t: "#ffffff",
      s: "#d2d5dc",
      o: "#e6e9f0",
      ot: "#0a0b0e",
      a: .45,
      b: .74,
      sc: "dark"
     }, TGL = K9.goals, SP = f => DT(o => {
      const {E, K, q, now, PR, CT, T_, CL, dots} = o, {x, y, w, G_, m, Wt, ink, t, big} = K, P9 = V.tn ? V.tn.p : P90, L = x - 6, W = w + 12, Y0 = y - 6, S0 = (V.lst = null, 
      V.lv = 0, K9.year.from), NS = K9.year.sprints, sA = k => n35Dd(S0, 14 * k), sZ = k => n35Dd(S0, 14 * k + 13), sI = d => Math.max(0, Math.min(NS - 1, Math.floor(n32Dn(d, S0) / 14))), ci = sI(now), D14 = k => Array.from({
       length: 14
      }, (_, i) => n35Dd(S0, 14 * k + i)), wd = d => n35Wn[n35Wd(d)], md = d => +d.slice(8), dl = d => (6 === n35Wd(d) ? "" : wd(d) + " ") + n32Dt(d), brk = d => d < K9.year.work, we = d => n35Wd(d) > 4, ABR = /frankfurt|berlin|munich|cologne|turin|torino|milan|paris|lyon|london|brussels|antwerp|zurich|geneva|vienna|madrid|barcelona|lisbon|copenhagen|stockholm|oslo|tehran|isfahan|istanbul/i, abC = (e, c) => ABR.test(e.f || "") ? {
       ab: 1,
       c: c1T.Abroad
      } : {
       c
      }, abP = (() => {
       const s = new Set(CL.filter(e => ABR.test(e.f || "")).map(e => e.id));
       PR.forEach(p => {
        if (s.has(p.a.o.id)) p.c = c1T.Abroad;
       });
       return s;
      })(), pC = (id, c) => abP.has(id) ? c1T.Abroad : c, oW9 = [ "Research", "Teaching", "Admin" ], ofK = (k, v) => {
       const o = (ST.onl || {})[k];
       return void 0 === o ? !!v : "0" === o[0];
      }, ofV = (k, v) => ofK(k, 0 === v.on && oW9.includes(v.sr)), FX = (() => {
       const o = {};
       K9.fixed.forEach(e => {
        const p = PR.find(p => p.a.o.id === e.id), v = {
         a: 9,
         b: 9 + e.h,
         ...e,
         ...abC(e, p ? p.c : "#c4a46a")
        };
        if (o[e.d] && !e.fly !== !o[e.d].fly) return;
        o[e.d] = v;
       });
       return o;
      })(), FXR = {}, fxS = ((() => {
       for (const d in FX) FXR[d] = {
        ...FX[d]
       };
       for (const d in ST.fxh || {}) if (FX[d]) if (ST.fxh[d] > 0) FX[d] = {
        ...FX[d],
        h: ST.fxh[d]
       }; else delete FX[d];
       for (const d in FX) if (!FX[d].ab && ofK("cl" + d, true)) FX[d] = {
        ...FX[d],
        of: 1
       };
      })(), e => e.f + ", " + dl(e.d) + ": " + (e.fly ? "a full day, fixed" : e.h + " h in class, fixed")), BH = k => D14(k).reduce((v, d) => v + (FX[d] ? FX[d].h : 0), 0), who = (() => {
       const o = {};
       E.IT.filter(i => i.wk && i.p).forEach(i => o[i.p.id] = {
        n: i.n,
        c: i.c,
        cat: i.cat
       });
       q.A.forEach(a => o[a.p.id] = {
        n: a.n,
        c: a.c,
        cat: a.cat,
        id: a.o.id
       });
       S.p.forEach(p => {
        if (!o[p.id]) o[p.id] = {
         n: p.name.length < 9 ? p.name : c8P(p.name),
         c: (G_.find(g => g.cat === p.cat) || {
          c: "#8b909c"
         }).c,
         cat: p.cat
        };
       });
       PR.forEach(p => {
        for (const k of [ p.a.o.id, p.a.p.id ]) if (o[k]) o[k] = {
         ...o[k],
         c: pC(p.a.o.id, o[k].c)
        };
       });
       return o;
      })(), LG = (() => {
       const o = {};
       S.bk.forEach(b => {
        if ("m" !== String(b.id)[0] || !b.qs || b.d > now) return;
        const v = who[b.p] || {
         n: c8P(b.n || ""),
         c: "#8b909c",
         cat: ""
        }, q = b.qs.reduce((a, b) => a + b, 0) / 4;
        if (q > 0) (o[b.d] = o[b.d] || []).push({
         ...v,
         p: b.p,
         qs: b.qs.filter(v => v > 0),
         q,
         at: b.at || parseInt(String(b.id).slice(1, 9), 36) || 0
        });
       });
       for (const d in ST.prl || {}) if (d <= now) ST.prl[d].forEach(l => {
        const q = l.qs.reduce((a, b) => a + b, 0) / 4;
        if (q > 0) (o[d] = o[d] || []).push({
         ...(e => ({
          n: e.cat ? e.pn || "" : "Prio",
          c: e.cat ? pC(e.pid, (G_.find(g => g.cat === e.cat) || {
           c: c1T.Priority
          }).c) : c1T.Priority,
          cat: e.cat || "Priority"
         }))((ST.pr || []).find(e => e.id === l.id) || {}),
         p: "a" + l.id,
         qs: l.qs.filter(v => v > 0),
         q,
         at: l.at || 0
        });
       });
       for (const d in o) o[d].sort((a, b) => a.at - b.at);
       return o;
      })(), aU = id => Object.values(ST.prl || {}).reduce((v, L) => v + L.filter(l => l.id === id).reduce((s, l) => s + l.qs.reduce((a, b) => a + b, 0) / 4, 0), 0), AD = (ST.pr || []).filter(e => !e.dn).map(e => ({
       ...e,
       u: aU(e.id)
      })).map(e => ({
       ...e,
       left: Math.max(0, e.h - e.u),
       d: e.due ? satD(e.due < now ? now : e.due) : null,
       late: e.due && e.due < now
      })), lim = n35Dd(now, 7), DU = (() => {
       const o = [];
       PR.forEach(p => p.S.forEach(s => {
        const d0 = s.s.due;
        if (!d0 || s.done) return;
        const d = satD(d0 < now ? now : d0);
        let e = o.find(e => e.p === p && e.d === d);
        if (!e) o.push(e = {
         p,
         n: p.n,
         c: p.c,
         d,
         S: [],
         h: 0,
         late: d0 < now
        });
        e.S.push(s);
        e.h += Math.max(0, s.h - s.u);
       }));
       o.forEach(e => {
        const j = Math.max(...e.S.map(s => e.p.S.indexOf(s)));
        e.nd = e.p.S.slice(0, j + 1).reduce((v, s) => v + (s.done ? 0 : Math.max(0, s.h - s.u)), 0);
       });
       return o.sort((a, b) => a.d.localeCompare(b.d));
      })(), PL_ = [ ...AD.map(e => ({
       ad: e,
       c: c1T.Priority,
       d: e.d,
       h: e.left
      })), ...DU.filter(e => e.d <= lim).map(e => ({
       du: e,
       c: e.c,
       d: e.d,
       h: e.h
      })) ].sort((a, b) => (a.d || now).localeCompare(b.d || now) || (b.ad ? 1 : 0) - (a.ad ? 1 : 0)), PH = PL_.reduce((v, e) => v + e.h, 0), AH = AD.filter(e => "Personal" !== e.cat && "Chores" !== e.cat).reduce((v, e) => v + e.left, 0), dws = d => {
       const k = n32Dn(satD(d), now);
       return 0 === k ? "today" : 1 === k ? "tomorrow" : dl(d);
      }, addA = (id, s = 1) => {
       const d = dOn(), e = (ST.pr || []).find(e => e.id === id);
       act((s > 0 ? "¼ h " : "−¼ h ") + (e ? e.g.slice(0, 16) : "Priority"), () => {
        const o = {
         ...ST.prl || {}
        }, L_ = (o[d] || []).map(l => ({
         ...l,
         qs: [ ...l.qs ]
        }));
        let l = L_.find(l => l.id === id);
        if (s > 0) {
         if (!l) L_.push(l = {
          id,
          qs: [],
          at: 0
         });
         if (!l.qs.length || l.qs[l.qs.length - 1] >= 4) l.qs.push(0);
         l.qs[l.qs.length - 1]++;
         if (d === now) l.at = tnow();
        } else if (l) {
         l.qs[l.qs.length - 1]--;
         if (l.qs[l.qs.length - 1] <= 0) l.qs.pop();
        }
        o[d] = L_.filter(l => l.qs.length);
        if (!o[d].length) delete o[d];
        ST.prl = o;
       });
      }, spent = (cat, a, b) => Object.keys(LG).reduce((v, d) => v + (d >= a && d <= b ? LG[d].reduce((s, l) => s + (!cat || l.cat === cat ? l.q : 0), 0) : 0), 0), mo_ = n35Dd(now, -n35Wd(now)), CN = G_.map(g => {
       const c = CT.find(c => c.g === g), pj = c && c.h > 0, wb = Math.round(2 * wkb(g)) / 2, tot = pj ? c.h : wb, left = pj ? Math.max(0, c.h - c.dn) : Math.max(0, wb - spent(g.cat, mo_, now)), ss = spent(g.cat, sA(ci), now);
       return {
        g,
        n: g.n,
        c: g.c,
        cat: g.cat,
        tot,
        left,
        wk: !pj,
        w2: 2 * wkb(g),
        ss
       };
      }), LT = Math.max(0, T_.h - T_.dn), DL = Math.max(0, n32Dn(sZ(ci), now) + 1), FD = (() => {
       let n = 0;
       for (let d = brk(now) ? K9.year.work : now; d <= K9.year.to; d = n35Dd(d, 1)) if (!we(d) && !FX[d]) n++;
       return n;
      })(), RP = PR.filter(p => "Research" === p.cat), mkT = (p, k = ci) => {
       const a = sA(k), dn = p.S.filter(s => s.done && (ST.win || []).some(w => w.id === p.a.o.id && w.g === s.g0 && w.d >= a)), L_ = [ ...dn ];
       let n = dn.reduce((v, s) => v + s.h, 0);
       for (const s of p.S.filter(s => !s.done)) {
        if (L_.length && n + s.h > 10) break;
        L_.push(s);
        n += s.h;
       }
       const l = L_[L_.length - 1];
       return {
        p,
        id: p.a.o.id,
        n: p.n,
        c: p.c,
        S: L_.map(s => ({
         ...s,
         pd: null
        })),
        h: n,
        dn: L_.reduce((v, s) => v + (s.done ? s.h : s.u), 0),
        left: p.h - p.dn,
        goal: l ? TGL[l.g0] || l.g : "All handed in"
       };
      }, thI = k => {
       const id = (ST.sp || {})[k];
       if (id) return id;
       if (k > ci) return null;
       if (k < ci) {
        const v = {};
        D14(k).forEach(d => (LG[d] || []).forEach(l => {
         if ("Research" === l.cat) v[l.id] = (v[l.id] || 0) + l.q;
        }));
        return Object.keys(v).sort((a, b) => v[b] - v[a])[0] || null;
       }
       if (BH(k) >= 40) return null;
       const o = RP.filter(p => p.cur).sort((a, b) => a.h - a.dn - (b.h - b.dn))[0];
       return o ? o.a.o.id : null;
      }, th = (() => {
       const p = RP.find(p => p.a.o.id === thI(ci));
       if (p) return mkT(p);
       if (BH(ci) >= 40) return {
        n: "Class",
        c: CN[1].c,
        S: [],
        h: 0,
        dn: 0,
        left: 0,
        goal: BH(ci) + " h in class, no research"
       };
       return {
        n: "Free",
        c: CN[0].c,
        S: [],
        h: 0,
        dn: 0,
        left: 0,
        goal: "All research is handed in"
       };
      })(), Zn = (a, b, ww, hh, fn, i) => {
       zone(a, b, ww, hh, fn);
       tag({
        k: "mx",
        i
       });
      }, fT = (s, a, b, zz, c, wt, ww, al) => t(s, a, b, Math.min(zz, ww / Math.max(.1, mW(s, 1, wt || 400))), c, wt || 400, al), tkG = G => {
       const B = new Map, add = (k, h, o) => {
        const e = B.get(k);
        if (e) e.h += h; else B.set(k, {
         ...o,
         h
        });
       };
       G.forEach(d => {
        const f = FX[d];
        if (f) add((d < now ? "p" : "s") + (f.of || f.ab ? "o" : "") + (f.ab ? f.c : (PR.find(p => p.a.o.id === f.id) || {}).cat || f.c), f.h, {
         sq: 1,
         c: f.c,
         ps: d < now,
         of: f.of || f.ab
        });
        (PB[d] || []).forEach(x => add("s" + (x.of || x.c === c1T.Abroad ? "o" : "") + (x.c === c1T.Abroad ? x.c : x.cat || x.c), x.left, {
         sq: 1,
         c: x.c,
         of: x.of || x.c === c1T.Abroad
        }));
       });
       G.forEach(d => (LG[d] || []).forEach(l => add("d" + (l.c === c1T.Abroad ? l.c : l.cat || l.c), l.q, {
        c: l.c,
        n: l.n
       })));
       return [ ...B.values() ].flatMap(e => {
        if (e.sq) return Array.from({
         length: Math.max(1, Math.round(e.h + 1e-6))
        }, () => ({
         sq: 1,
         c: e.c,
         ps: e.ps,
         of: e.of
        }));
        const n = Math.round(4 * e.h);
        return [ ...Array(n >> 2).fill(4), ...3 & n ? [ 3 & n ] : [] ].map(v => ({
         c: e.c,
         f: v / 4,
         n: e.n
        }));
       });
      }, toks = d => tkG([ d ]), unit = (k0, a, b, r) => {
       const T9 = V.tn, k = T9 && T9.cf ? {
        ...k0,
        c: T9.cf(k0.c)
       } : k0;
       if (k.sq && !k.ps) {
        box(a - .93 * r, b - .93 * r, 1.86 * r, 1.86 * r, m(k.c, T9 ? T9.sq : .5), Math.max(1.2, .24 * r));
        return;
       }
       if (k.sq || k.f >= .999) return disc(a, b, r, k.c);
       disc(a, b, r, m(k.c, .68));
       if (k.f > 0) {
        X.beginPath();
        X.moveTo(a, b);
        X.arc(a, b, r, -pi / 2, -pi / 2 + 2 * pi * k.f);
        X.closePath();
        X.fillStyle = k.c;
        X.fill();
       }
      }, dOn = () => V.td.cd && V.td.cd <= now ? V.td.cd : now, dS = d => d === now ? "today" : "on " + dl(d), add = (i, s = 1, pre) => {
       const d = dOn(), a = i.id && q.A.find(a => a.o.id === i.id), b_ = () => S.bk.filter(b => b.p === i.p.id && b.d === d && b.qs && "m" === String(b.id)[0]);
       act((s > 0 ? "¼ h " : "−¼ h ") + i.n, () => {
        if (!(ST.sp || {})[ci] && th.id) ST.sp = {
         ...ST.sp || {},
         [ci]: th.id
        };
        if (pre) pre();
        const n0 = b_().reduce((v, b) => v + b.qs.reduce((a, b) => a + b, 0), 0);
        if (s > 0) n22Add(i.row, 1, d); else n22Take(i.row, 1, d);
        const n1 = b_().reduce((v, b) => v + b.qs.reduce((a, b) => a + b, 0), 0);
        if (a && d < a.z.s) {
         const z_ = ST.cx[i.id];
         z_.o = (z_.o || 0) - (n1 - n0) / 4;
        }
        if (s > 0 && d === now) {
         const b = b_().pop();
         if (b) {
          b.at = tnow();
          save();
         }
        }
       });
      }, setT = id => act("theme", () => {
       ST.sp = {
        ...ST.sp || {}
       };
       if (id) ST.sp[ci] = id; else delete ST.sp[ci];
      }), bt = (c, on, kids, fn, lab, st = "") => {
       if (kids[3] && !kids[3].textContent) {
        const [, , s, q] = kids;
        s.style.gridColumn = "1/-1";
        q.style.marginLeft = "6px";
        s.append(q);
        kids = kids.slice(0, 3);
       }
       return e6("button", "", {
        type: "button",
        css: "flex:1;min-width:0;height:auto;white-space:normal;line-height:1.3;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;text-align:left;padding:6px 12px;border-radius:10px;min-height:36px;color:" + P9.t + ";background:" + mix(c, P9.g, on ? P9.a : P9.b) + ";" + st,
        at: {
         "aria-label": lab
        },
        on: {
         click: fn
        }
       }, ...kids);
      }, sp_ = (s, css) => e6("span", "", {
       textContent: s,
       css
      }), pie = (c, f) => e6("i", "", {
       css: "display:inline-block;width:14px;height:14px;border-radius:50%;margin-left:3px;vertical-align:-2px;background:conic-gradient(" + c + " " + 360 * f + "deg," + mix(c, P9.g, .6) + " 0)"
      }), pop = cat => n22Sheet(cat, (go, shut) => {
       const k = V.sk, c = k.CN.find(c => c.cat === cat), d = dOn(), R_ = k.PR.filter(p => p.cat === cat && p.cur).map(p => ({
        p,
        i: k.IT.find(i => i.id === p.a.o.id && !i.wk)
       })).filter(r => r.i).sort((a, b) => (b.i.id === k.th.id) - (a.i.id === k.th.id)), Wk = k.IT.filter(i => i.wk && i.cat === cat), tdy = p => (k.LG[d] || []).filter(l => l.p === p).flatMap(l => l.qs), sm = (s, fn, l) => e6("button", "", {
        type: "button",
        textContent: s,
        css: "flex:none;height:auto;min-width:48px;padding:0 9px;border-radius:12px;color:" + P9.t + ";background:" + P9.k + ";font-weight:600;font-size:15px",
        at: {
         "aria-label": l
        },
        on: {
         click: fn
        }
       }), ln = (...a) => e6("div", "", {
        css: "display:flex;gap:7px;margin:7px 0"
       }, ...a);
       return [ e6("div", "hd8", {}, e6("b", "", {
        textContent: c.n
       }), b6("Close", "dn8", shut)), e6("p", "big22", {}, e6("b", "", {
        textContent: qf(c.left) + " h"
       }), c.wk ? " left this week" : " left, " + qf(c.sl) + " h of it in this sprint"), d !== now ? ln(e6("p", "ms9", {
        textContent: "These hours go to " + dl(d) + ".",
        css: "flex:1"
       }), sm("Today", () => {
        V.td.cd = null;
        draw();
        go();
       }, "Back to today")) : null, ...R_.map(({p, i}) => {
        const T = tdy(i.p.id), hin = i.left < .25, me = i.id === k.th.id, u = T.reduce((a, b) => a + b, 0);
        return ln(bt(i.c, me, [ sp_(i.n, "font-weight:600;font-size:17px"), sp_(qf(p.h - p.dn) + " h left", "font-weight:600;font-size:15px;justify-self:end"), sp_(hin ? "Hand in: " + i.g : i.g, "font-size:14.5px;color:" + P9.s), e6("span", "", {
         css: "white-space:nowrap;justify-self:end"
        }, ...T.map(v => pie(i.c, v / 4))) ], () => {
         if (hin) {
          shut();
          return n30Card(i.C.k);
         }
         add(i);
         go();
        }, i.n + ": a quarter of an hour " + dS(d)), u ? sm("−¼", () => {
         add(i, -1);
         go();
        }, i.n + ": a quarter less") : null, i.u > 0 ? sm("Done", () => {
         shut();
         n30Card(i.C.k);
        }, i.n + ": hand in") : null);
       }), ...Wk.map(i => {
        const T = tdy(i.p.id), u = T.reduce((a, b) => a + b, 0), n = i.l && i.l.e ? i.l.e.b : i.b;
        return ln(bt(i.c, 0, [ sp_(i.l && i.l.L || i.n, "font-weight:600;font-size:17px"), sp_(qf(n) + " h a week", "font-size:14.5px;color:" + P9.s), sp_((v => v === i.l.L ? "" : v)(SHW[i.n] || i.g), "font-size:14.5px;color:" + P9.s), e6("span", "", {
         css: "white-space:nowrap;justify-self:end"
        }, ...T.map(v => pie(i.c, v / 4))) ], () => {
         add(i);
         go();
        }, i.n + ": a quarter of an hour " + dS(d)), u ? sm("−¼", () => {
         add(i, -1);
         go();
        }, i.n + ": a quarter less") : null);
       }), ...k.pri ? k.PR.filter(p => p.cat === cat && !p.cur).map(p => ln(e6("p", "ms9", {
        textContent: p.n + ": everything is done",
        css: "flex:1;align-self:center;margin:0"
       }), sm("Add a task", () => {
        shut();
        edT(p.a.o.id);
       }, p.n + ": add a task"))) : [], "Research" === cat && k.RP.length ? e6("h3", "", {
        textContent: "Theme until " + n32Dt(sZ(ci))
       }) : null, "Research" === cat && k.RP.length ? e6("div", "row22", {}, ...k.RP.filter(p => p.cur).map(p => b6(p.n, "k22" + (p.a.o.id === k.th.id ? " on" : ""), () => {
        setT(p.a.o.id);
        go();
       }))) : null ];
      }), popT = () => n22Sheet("Theme", (go, shut) => {
       const k = V.sk;
       return [ e6("div", "hd8", {}, e6("b", "", {
        textContent: "Theme until " + n32Dt(sZ(ci))
       }), b6("Close", "dn8", shut)), ...k.RP.filter(p => p.cur).map(p => {
        const v = mkT(p), me = k.th.id === v.id;
        return e6("div", "", {
         css: "display:flex;margin:5px 0"
        }, bt(p.c, me, [ sp_(p.n, "font-weight:600;font-size:16.5px"), sp_(v.h + " h", "font-weight:600;font-size:15px;justify-self:end"), sp_(v.goal, "font-size:14.5px;color:" + P9.s), sp_("of " + qf(v.left) + " h left", "font-size:14px;color:" + P9.s) ], () => {
         setT(v.id);
         shut();
        }, p.n + " as the theme"));
       }), e6("p", "ms9", {
        textContent: "The next theme is chosen on " + n32Dt(n35Dd(sZ(ci), 1)) + ", not now."
       }) ];
      }), popD = d => eT9(d), popP = () => {
       const np = {
        g: "",
        w: "Today",
        h: .5,
        d: ""
       };
       n22Sheet("Priority", (go, shut) => {
        const k = V.sk, d = dOn(), inp = e6("input", "", {
         value: np.g,
         maxLength: 60,
         placeholder: "What came up?",
         at: {
          "aria-label": "What came up?",
          style: "flex:1;min-width:0;box-sizing:border-box;background:" + P9.k + ";border:0;border-radius:12px;color:" + P9.t + ";font:inherit;font-size:17px;height:46px;padding:0 13px"
         }
        });
        inp.oninput = () => np.g = inp.value;
        const chip = (s, on, fn, l) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "flex:1;height:38px;min-height:38px;min-width:0;padding:0 4px;border-radius:10px;font-size:14.5px;font-weight:600;white-space:nowrap;color:" + (on ? P9.ot : P9.s) + ";background:" + (on ? P9.o : P9.k),
         at: {
          "aria-label": l || s,
          "aria-pressed": on ? "true" : "false"
         },
         on: {
          click: fn
         }
        }), row = (...a) => e6("div", "", {
         css: "display:flex;gap:6px;margin:7px 0"
        }, ...a), fr = (() => {
         const w = n35Wd(now);
         return w < 4 ? n35Dd(now, 4 - w) : n35Dd(now, 11 - w);
        })(), W_ = [ [ "Today", now ], 5 === n35Wd(now) ? [ "Monday", n35Dd(now, 2) ] : [ "Tomorrow", n35Dd(now, 1) ], [ n32Dn(fr, now) > 1 ? "Fri " + md(fr) : "Next Fri", n32Dn(fr, now) > 1 ? fr : n35Dd(fr, 7) ], [ "Date", np.d || n35Dd(now, 7) ] ], ok = () => {
         const g = np.g.trim();
         if (!g) {
          inp.focus();
          return;
         }
         const w = W_.find(w => w[0] === np.w) || W_[0], due = "Date" === w[0] && np.d || w[1], id = Date.now().toString(36);
         act(g.slice(0, 16) + " added", () => {
          ST.pr = [ ...ST.pr || [], {
           id,
           g,
           h: np.h,
           due
          } ];
         });
         np.g = "";
         go();
        };
        inp.addEventListener("keydown", e => {
         if ("Enter" === e.key) ok();
        });
        const din = "Date" === np.w ? e6("input", "", {
         type: "date",
         value: np.d || W_[3][1],
         min: now,
         at: {
          "aria-label": "Due date",
          style: "flex:1;box-sizing:border-box;background:" + P9.k + ";border:0;border-radius:10px;color:" + P9.t + ";color-scheme:" + P9.sc + ";font:inherit;font-size:16px;height:42px;padding:0 12px"
         }
        }) : null;
        if (din) din.onchange = () => np.d = din.value;
        const sm = (s, fn, l) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "flex:none;height:auto;min-width:46px;padding:0 9px;border-radius:12px;color:" + P9.t + ";background:" + P9.k + ";font-weight:600;font-size:15px",
         at: {
          "aria-label": l
         },
         on: {
          click: fn
         }
        }), pies = (T, c) => e6("span", "", {
         css: "white-space:nowrap;justify-self:end"
        }, ...T.map(v => pie(c, v / 4))), tq = p => (k.LG[d] || []).filter(l => l.p === p).flatMap(l => l.qs), one = e => {
         if (e.ad) {
          const a = e.ad, T = tq("a" + a.id);
          return row(bt(c1T.Priority, 0, [ sp_(a.g, "font-weight:600;font-size:16.5px"), sp_(a.d ? a.late ? "late" : dws(a.d) : "now", "font-weight:600;font-size:14.5px;justify-self:end"), sp_(a.left > 0 ? qf(a.left) + " h left" : "Time is up", "font-size:14.5px;color:" + P9.s), pies(T, c1T.Priority) ], () => {
           addA(a.id);
           go();
          }, a.g + ": a quarter of an hour " + dS(d)), T.length ? sm("−¼", () => {
           addA(a.id, -1);
           go();
          }, a.g + ": a quarter less") : null, sm("Done", () => {
           act(a.g.slice(0, 16) + " done", () => {
            ST.pr = ST.pr.map(v => v.id === a.id ? {
             ...v,
             dn: now
            } : v);
           });
           go();
          }, a.g + ": done"));
         }
         const u = e.du, i = k.IT.find(i => i.id === u.p.a.o.id && !i.wk), T = i ? tq(i.p.id) : [], s = u.S[0], hin = i && s.cur && i.left < .25;
         return row(bt(u.c, 0, [ sp_(u.n, "font-weight:600;font-size:16.5px"), sp_(u.late ? "late" : dws(u.d), "font-weight:600;font-size:14.5px;justify-self:end"), sp_((hin ? "Hand in: " : "") + s.g + (u.S.length > 1 ? ", and " + (u.S.length - 1) + " more" : "") + ", " + qf(u.h) + " h", "font-size:14.5px;color:" + P9.s), pies(T, u.c) ], () => {
          if (!i) return;
          if (hin) {
           shut();
           return n30Card(i.C.k);
          }
          add(i);
          go();
         }, u.n + ": a quarter of an hour " + dS(d)), T.length ? sm("−¼", () => {
          add(i, -1);
          go();
         }, u.n + ": a quarter less") : null, i && i.u > 0 ? sm("Done", () => {
          shut();
          n30Card(i.C.k);
         }, u.n + ": hand in") : null);
        };
        return [ e6("div", "hd8", {}, e6("b", "", {
         textContent: "Priority"
        }), b6("Close", "dn8", shut)), row(inp, e6("button", "", {
         type: "button",
         textContent: "Add",
         css: "flex:none;height:46px;padding:0 17px;border-radius:12px;background:" + P9.o + ";color:" + P9.ot + ";font-weight:600;font-size:16px",
         on: {
          click: ok
         }
        })), row(...W_.map(w => chip(w[0], np.w === w[0], () => {
         np.w = w[0];
         go();
        }, "Due " + w[0]))), din ? row(din) : null, row(...[ [ .25, "¼ h" ], [ .5, "½ h" ], [ 1, "1 h" ], [ 2, "2 h" ] ].map(([v, s]) => chip(s, np.h === v, () => {
         np.h = v;
         go();
        }, "Takes " + s))), e6("p", "ms9", {
         textContent: k.PL_.length ? qf(k.PH) + " h, due first on top" : "Nothing is due before " + n32Dt(n35Dd(lim, 1)) + ".",
         css: "margin-top:14px"
        }), ...k.PL_.map(one) ];
       });
      }, teS = (id, f) => {
       const T_ = JSON.parse(JSON.stringify(ST.te || {})), e = T_[id] = T_[id] || {
        ad: [],
        rm: []
       };
       f(e);
       ST.te = T_;
       n45Ap();
      }, delT = (id, g) => {
       const p = V.sk.PR.find(p => p.a.o.id === id), s = p && p.S.find(s => s.g0 === g);
       if (!s) return;
       act("delete " + g.slice(0, 18), () => {
        teS(id, e => e.rm.push(g));
        if (s.cur) n32Nx(id, p.a.p, {
         ...((ST.cx || {})[id] || {
          d: {}
         }).d
        });
       });
      }, edT = id => {
       const np = {
        g: "",
        h: 1,
        w: "Next",
        af: null
       };
       n22Sheet("Tasks", (go, shut) => {
        const k = V.sk, p = k.PR.find(p => p.a.o.id === id), O_ = p.S.filter(s => !s.done), cu = O_[0], la = O_[O_.length - 1] || p.S[p.S.length - 1], inp = e6("input", "", {
         value: np.g,
         maxLength: 44,
         placeholder: "New task",
         at: {
          "aria-label": "New task",
          enterkeyhint: "done",
          style: "flex:1;min-width:0;box-sizing:border-box;background:" + P9.k + ";border:0;border-radius:12px;color:" + P9.t + ";font:inherit;font-size:17px;height:46px;padding:0 13px"
         }
        });
        inp.oninput = () => np.g = inp.value;
        const chip = (s, on, fn, l) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "flex:1;height:38px;min-height:38px;min-width:0;padding:0 4px;border-radius:10px;font-size:14.5px;font-weight:600;white-space:nowrap;color:" + (on ? P9.ot : P9.s) + ";background:" + (on ? P9.o : P9.k),
         at: {
          "aria-label": l,
          "aria-pressed": on ? "true" : "false"
         },
         on: {
          click: fn
         }
        }), row = (...a) => e6("div", "", {
         css: "display:flex;gap:6px;margin:7px 0"
        }, ...a), ok = () => {
         let g = np.g.trim().replace(/\s+/g, " ");
         if (!g) {
          inp.focus();
          return;
         }
         const all = new Set([ ...p.S.map(s => s.g0), ...((ST.te || {})[id] || {}).rm || [], ...(((ST.te || {})[id] || {}).ad || []).map(e => e.g) ]), g1 = g;
         for (let n = 2; all.has(g); n++) g = g1 + " " + n;
         const at_ = "Next" === np.w ? O_.find(s => s.g0 === np.af) || cu || la : la;
         act("add " + g.slice(0, 18), () => {
          teS(id, e => e.ad.push({
           g,
           h: np.h,
           gi: at_ ? at_.s.gi : 0,
           af: at_ ? at_.g0 : null
          }));
          if (!cu) n32Nx(id, p.a.p, {
           ...((ST.cx || {})[id] || {
            d: {}
           }).d
          });
         });
         if ("Next" === np.w) np.af = g;
         np.g = "";
         go();
         const i = document.querySelector("#ls9 input");
         if (i) i.focus();
        };
        inp.addEventListener("keydown", e => {
         if ("Enter" === e.key) ok();
        });
        return [ e6("div", "hd8", {}, e6("b", "", {
         textContent: p.n
        }), b6("Close", "dn8", shut)), row(inp, e6("button", "", {
         type: "button",
         textContent: "Add",
         css: "flex:none;height:46px;padding:0 17px;border-radius:12px;background:" + P9.o + ";color:" + P9.ot + ";font-weight:600;font-size:16px",
         on: {
          click: ok
         }
        })), row(...[ 1, 2, 3 ].map(v => chip(v + " h", np.h === v, () => {
         np.h = v;
         go();
        }, "Takes " + v + " h")), e6("span", "", {
         css: "width:6px"
        }), ...[ "Next", "Last" ].map(v => chip(v, np.w === v, () => {
         np.w = v;
         np.af = null;
         go();
        }, "Next" === v ? "After the current task" : "At the end"))), e6("p", "ms9", {
         textContent: O_.length ? O_.length + (1 === O_.length ? " task" : " tasks") + " to do, " + qf(p.h - p.dn) + " h" : "Everything is done. A new task opens the project again.",
         css: "margin-top:14px"
        }), ...O_.map((s, j) => e6("div", "", {
         css: "display:flex;align-items:center;gap:10px;margin:6px 0;padding:0 2px 0 13px;min-height:46px;border-radius:12px;background:" + mix(s.c, P9.g, j ? P9.b + .12 : P9.b - .06)
        }, e6("span", "", {
         textContent: s.g,
         css: "flex:1;min-width:0;padding:8px 0;line-height:1.25;font-size:15.5px;overflow-wrap:anywhere;font-weight:" + (j ? 400 : 600) + ";color:" + P9.t
        }), e6("span", "", {
         textContent: s.h + " h",
         css: "font-size:14.5px;color:" + P9.s
        }), e6("button", "", {
         type: "button",
         textContent: "×",
         css: "flex:none;width:46px;height:46px;font-size:24px;line-height:1;color:" + P9.t,
         at: {
          "aria-label": "Delete " + s.g
         },
         on: {
          click: () => {
           delT(id, s.g0);
           go();
          }
         }
        }))) ];
       });
      }, T9e = id => (ST.te || {})[id] || {}, gC = cat => (G_.find(g => g.cat === cat) || {
       c: c1T.Priority
      }).c, X9 = [ ...PR.flatMap(p => p.S.filter(s => !s.done).map((s, i, A_) => {
       const id = p.a.o.id, due = s.s.due || null, dz = A_.slice(i).map(s => s.s.due).filter(Boolean).sort()[0] || null;
       return {
        dz,
        k: "plan",
        key: id + "|" + s.g0,
        cat: p.cat,
        pid: id,
        pn: p.n,
        c: p.c,
        g: s.g,
        g0: s.g0,
        h: s.h,
        u: s.u,
        left: Math.max(0, s.h - s.u),
        due,
        ug: false,
        pd: (T9e(id).pd || {})[s.g0] || null,
        cur: s.cur,
        own: (T9e(id).ad || []).some(a => a.g === s.g0),
        lk: "p" + p.a.p.id
       };
      })), ...AD.map(e => ({
       k: "own",
       key: e.id,
       cat: e.cat || "Priority",
       pid: e.pid || "",
       pn: e.pn || "",
       c: e.cat ? pC(e.pid, gC(e.cat)) : c1T.Priority,
       g: e.g,
       h: e.h,
       u: e.u,
       left: e.left,
       due: e.due || null,
       dz: e.due || null,
       ug: !e.cat || !!e.up,
       pd: e.pd || null,
       own: 1,
       sr: e.sr || "",
       lk: "a" + e.id
      })) ].map(x => ({
       ...x,
       pd: x.pd && satD(x.pd) >= now ? satD(x.pd) : null,
       hot: x.ug || !!x.dz && x.dz <= lim
      })), SRC = [ [ "Research", "Research" ], [ "Teaching", "Teaching" ], [ "Admin", "Chair & Admin" ], [ "Chores", "Chores" ], [ "Personal", "Personal" ] ], chP = S.p.find(p => "Chair" === p.name), nzC = v => v ? {
       ...v,
       ..."Chair" === v.sr ? {
        sr: "Admin",
        pid: v.lg ? "" : chP ? chP.id : ""
       } : {},
       d: satD(v.d)
      } : v, eNm = id => {
       const p = PR.find(p => p.a.o.id === id), s = S.p.find(p => p.id === id);
       return p ? p.n : s ? s.name.length < 9 ? s.name : c8P(s.name) : "";
      }, eB = t => String(t || "").split(/\s+[—–|-]+\s+|:\s|\/|\s\(/)[0].trim() || "No title", PB = (() => {
       const o = {};
       X9.forEach(x => {
        if (x.pd && x.left > 0) (o[x.pd] = o[x.pd] || []).push(ofK("tk" + x.key, false) ? {
         ...x,
         of: 1
        } : x);
       });
       const T_ = {};
       if (ST.evp && V.eQ) V.eQ.L.forEach(e => T_[e.k] = eB(e.t).split(/\s+/)[0]);
       for (const k in ST.evp || {}) {
        const e = nzC(ST.evp[k]);
        if (e.lg || e.d < now || !SRC.some(s => s[0] === e.sr)) continue;
        const cat = SRC.find(s => s[0] === e.sr)[1];
        (o[e.d] = o[e.d] || []).push({
         k: "ev",
         ev: k,
         cat,
         pid: e.pid || "",
         pn: e.pid ? eNm(e.pid) : T_[k] && T_[k].length < 8 ? T_[k] : e.sr,
         c: pC(e.pid, gC(cat)),
         of: ofV(k, e) ? 1 : 0,
         g: T_[k] || e.sr,
         h: e.h,
         u: 0,
         left: e.h,
         pd: e.d
        });
       }
       return o;
      })(), HOT = X9.filter(x => x.hot).map(x => ({
       ...x,
       due: x.dz
      })).sort((a, b) => (a.dz || now).localeCompare(b.dz || now)), HH = HOT.reduce((v, x) => v + x.left, 0), nq9 = (c, s) => e6("i", "", {
       textContent: s,
       css: "display:grid;place-items:center;min-width:16px;height:16px;padding:0 2px;box-sizing:border-box;border-radius:3.5px;font-style:normal;font-weight:600;font-size:11px;line-height:1;color:" + (c === c1T.Abroad ? "#111318" : P9.t) + ";background:" + mix(c, P9.g, c === c1T.Abroad && "dark" === P9.sc ? .05 : .42)
      }), sq9 = (x, u, fn, l) => {
       const n = Math.max(1, Math.ceil(x.h - .01), Math.ceil(u - .01)), N_ = Math.min(n, 4), lo = mix(x.c, P9.g, .42), hi = mix(x.c, P9.t, .34);
       return e6("button", "sq9", {
        type: "button",
        at: {
         "aria-label": l
        },
        on: {
         click: fn
        },
        css: "flex:none;min-width:51px;align-self:stretch;min-height:29px;height:auto;padding:0 0 0 6px;display:flex;align-items:center;gap:3px"
       }, ...x.pd ? [ nq9(x.c, qf(Math.max(0, x.h - u))) ] : Array.from({
        length: N_
       }, (_, j) => {
        const i = n > 4 && u > 4 ? j + n - 4 : j, w = i < x.h ? Math.min(1, x.h - i) : Math.min(1, u - i), f = Math.max(0, Math.min(1, (u - i) / w)), z = w >= .99 ? 13 : w >= .49 ? 10 : 8;
        return e6("i", "", {
         css: "display:block;width:" + z + "px;height:" + z + "px;border-radius:50%;background:conic-gradient(" + hi + " " + 360 * f + "deg," + lo + " 0)"
        });
       }), n > 4 && u <= 4 && !x.pd ? e6("b", "", {
        textContent: "+",
        css: "font-size:13px;line-height:1;color:" + P9.s
       }) : null);
      }, fx9 = id => {
       const L_ = Object.values(FX).filter(e => e.id === id && e.d >= now).sort((a, b) => a.d.localeCompare(b.d));
       if (!L_.length) return null;
       const D_ = L_.map(e => e.d), h_ = L_.reduce((v, e) => v + e.h, 0), lb = D_.length > 4 ? n32Dt(D_[0]) + " to " + n32Dt(D_[D_.length - 1]) : D_.map((d, i) => i < D_.length - 1 && n32Dt(d).split(" ")[1] === n32Dt(D_[i + 1]).split(" ")[1] ? "" + md(d) : n32Dt(d)).join(", ");
       return e6("div", "", {
        css: "display:flex;gap:3px;align-items:center;min-height:25px;padding:0 3px",
        at: {
         role: "group",
         "aria-label": (L_[0].fly ? L_[0].f : "In class") + ", " + lb + ", " + h_ + " h planned"
        }
       }, e6("span", "", {
        css: "flex:none;width:23px"
       }), e6("span", "", {
        css: "flex:1;min-width:0;font-size:15px;line-height:1.18;color:" + P9.s,
        textContent: (L_[0].fly ? L_[0].f : "In class") + " " + lb
       }), e6("span", "", {
        css: "flex:none;width:51px;padding:0 0 0 6px;box-sizing:border-box;display:flex"
       }, nq9(L_[0].c, "" + h_)));
      }, cnt9 = c => {
       const B_ = Object.values(PB).flat().filter(x => x.cat === c.cat), ev = B_.filter(x => x.ev && !PR.some(p => p.a.o.id === x.pid)).reduce((v, x) => v + x.left, 0), pl = B_.reduce((v, x) => v + x.left, 0) - ev, fx = Object.values(FX).reduce((v, e) => v + (e.d >= now && (PR.find(p => p.a.o.id === e.id) || {
        cat: "Teaching"
       }).cat === c.cat ? e.h : 0), 0);
       return {
        v: Math.max(0, c.left + (c.wk ? 0 : AD.filter(a => a.cat === c.cat).reduce((v, a) => v + a.left, 0)) - (c.wk ? 0 : pl)),
        sq: fx + pl + ev,
        sx: "Teaching" === c.cat ? Object.values(FX).reduce((v, e) => v + (e.d >= now && e.ab ? e.h : 0), 0) + B_.reduce((v, x) => v + (x.c === c1T.Abroad ? x.left : 0), 0) : 0
       };
      }, it_ = x => V.sk.IT.find(i => i.id === x.pid && !i.wk), sw9 = x => {
       const p = V.sk.PR.find(p => p.a.o.id === x.pid), cu = p.cur, z_ = ST.cx[x.pid];
       teS(x.pid, e => {
        e.pu = e.pu || {};
        if (cu) e.pu[cu.g0] = cu.u;
        e.fr = [ ...(e.fr || []).filter(t => t !== x.g0), x.g0 ];
       });
       const pu = T9e(x.pid).pu[x.g0] || 0;
       z_.s = now;
       z_.o = n6E(p.a.p).reduce((a, e) => a + (e.d >= now && e.q > 0 ? e.q : 0), 0) - pu;
       z_.q = [];
       delete z_.g;
       delete z_.b;
       delete z_.note;
      }, qt9 = (x, s = 1) => {
       if (window.Android) try {
        Android.tick();
       } catch (e) {}
       if ("own" === x.k) return addA(x.key, s);
       if ("week" === x.k) return add(x.i, s);
       const i = it_(x);
       if (i) add(i, s, x.cur ? null : () => sw9(x));
      }, dn9 = x => {
       if ("own" === x.k) return act("done " + x.g.slice(0, 16), () => {
        ST.pr = ST.pr.map(v => v.id === x.key ? {
         ...v,
         dn: now
        } : v);
       });
       const p = V.sk.PR.find(p => p.a.o.id === x.pid), s = p.S.find(s => s.g0 === x.g0);
       act("done " + x.g.slice(0, 16), () => {
        ST.win = [ ...ST.win || [], {
         n: p.n,
         g: x.g0,
         c: p.c,
         b: x.h,
         u: s.u,
         h: x.h,
         d: now,
         id: x.pid,
         t: ""
        } ];
        const d = {
         ...(ST.cx[x.pid] || {
          d: {}
         }).d,
         [x.g0]: 1
        };
        if (s.cur) n32Nx(x.pid, p.a.p, d); else ST.cx[x.pid] = {
         ...ST.cx[x.pid],
         d
        };
       });
      }, du9 = (x, d) => act("date " + x.g.slice(0, 16), () => {
       if ("own" === x.k) ST.pr = ST.pr.map(v => v.id === x.key ? {
        ...v,
        due: d || null
       } : v); else teS(x.pid, e => {
        e.du = {
         ...e.du || {},
         [x.g0]: d || ""
        };
       });
      }), pn9 = (x, d) => act("plan " + x.g.slice(0, 16), () => {
       if ("own" === x.k) ST.pr = ST.pr.map(v => v.id === x.key ? {
        ...v,
        pd: d || null
       } : v); else teS(x.pid, e => {
        e.pd = {
         ...e.pd || {}
        };
        if (d) e.pd[x.g0] = d; else delete e.pd[x.g0];
       });
      }), rm9 = x => {
       if ("own" === x.k) act("delete " + x.g.slice(0, 16), () => {
        ST.pr = ST.pr.filter(v => v.id !== x.key);
       }); else delT(x.pid, x.g0);
      }, prj = id => PR.find(p => p.a.o.id === id) || (id && S.p.some(p => p.id === id) ? {
       a: {
        o: {
         id
        }
       },
       n: eNm(id)
      } : void 0), src9 = (n, pj) => {
       const e = SRC.find(e => e[0] === n) || SRC[2];
       return {
        cat: e[1],
        pid: pj ? pj.a.o.id : "",
        pn: pj ? pj.n : e[0],
        sr: e[0],
        up: 1
       };
      }, pl9 = () => {
       const el = document.getElementById("ls9"), G = V.g9;
       if (!el || !el.dataset.l9 || !G || V.lv < 2) return;
       const b = document.getElementById("stage").getBoundingClientRect(), u = b.width / W0_(), a = b.top + u * (2 === V.lv ? G.yd : G.yt), z = b.top + u * G.yk;
       Object.assign(el.style, {
        top: a + "px",
        height: Math.max(160, z - a) + "px",
        maxHeight: "none",
        width: b.width + "px",
        left: b.left + "px",
        transform: "none",
        borderRadius: "18px 18px 0 0",
        borderWidth: "0",
        boxShadow: "0 -6px 24px #0003",
        padding: "8px 14px 14px"
       });
      }, W0_ = () => 360, lst = cat => {
       const L = V.l9 = {
        cat,
        op: null,
        mr: {},
        pj: null,
        np: {
         g: "",
         h: "Priority" === cat ? .5 : 1,
         due: null,
         ug: 0,
         pj: null,
         on: 0,
         sr: SRC.some(s => s[0] === ST.sr9) ? ST.sr9 : "Admin",
         sp: null
        }
       }, pr = "Priority" === cat;
       n22Sheet(cat, (go, shut) => {
        L.go = go;
        const k = V.sk, lv = V.lv, d = dOn(), np = L.np, cn = k.CN.find(c => c.cat === cat), end = () => {
         V.l9 = null;
         shut();
        }, X = pr ? k.HOT : k.X9.filter(x => x.cat === cat), wk = pr ? [] : k.IT.filter(i => i.wk && i.cat === cat).map(i => ({
         k: "week",
         key: "w" + i.p.id,
         i,
         pid: i.p.id,
         pn: i.n,
         c: i.c,
         g: i.l && i.l.L || i.n,
         h: i.l && i.l.e ? i.l.e.b : i.b,
         lk: i.p.id
        })), pjs = pr ? [] : [ ...k.PR.filter(p => p.cat === cat).map(p => ({
         id: p.a.o.id,
         n: p.n,
         c: p.c,
         left: p.h - p.dn,
         plan: p
        })), ...wk.map(w => ({
         id: w.pid,
         n: w.pn,
         c: w.c,
         wk: w
        })) ];
        const td = x => (k.LG[d] || []).filter(l => "own" === x.k ? l.p === "a" + x.key : "week" === x.k ? l.p === x.pid : x.cur && l.p === it_(x)?.p.id).flatMap(l => l.qs), B_ = (s, fn, l, st = "", on) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "flex:none;min-height:32px;height:auto;padding:0 9px;border-radius:9px;font-weight:600;font-size:14px;white-space:nowrap;color:" + (on ? P9.ot : P9.t) + ";background:" + (on ? P9.o : P9.k) + ";" + st,
         at: {
          "aria-label": l || s,
          ...void 0 === on ? {} : {
           "aria-pressed": on ? "true" : "false"
          }
         },
         on: {
          click: fn
         }
        }), row = (...a) => e6("div", "", {
         css: "display:flex;gap:5px;align-items:stretch;margin:3px 0"
        }, ...a), dt = (v, fn, l, st = "", sy = "▲", wd_ = "Deadline") => {
         const i = e6("input", "dt9", {
          type: "date",
          value: v || "",
          at: {
           "aria-label": l
          }
         });
         i.onchange = () => fn(i.value || null);
         return e6("label", "", {
          css: "position:relative;flex:1;display:flex;align-items:center;justify-content:center;min-height:32px;padding:0 7px;border-radius:9px;font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;color:" + (v ? P9.ot : P9.t) + ";background:" + (v ? P9.o : P9.k) + ";" + st
         }, sy + " " + (v ? v <= n35Dd(now, 1) ? dws(v) : n32Dt(v) : wd_), i);
        }, one = (x, tag) => {
         const T = td(x), op = L.op === x.key, wkx = "week" === x.k, done = () => {
          if ("plan" === x.k && x.cur && !x.own) {
           const i = it_(x);
           if (i) {
            V.l9 = null;
            shut();
            return n30Card(i.C.k);
           }
          }
          dn9(x);
          go();
         };
         const ci = e6(wkx ? "span" : "button", "", {
          ...wkx ? {} : {
           type: "button",
           on: {
            click: done
           },
           at: {
            "aria-label": "Done: " + x.g
           }
          },
          css: "flex:none;width:" + (wkx ? 23 : 23) + "px;min-height:29px;height:auto;display:grid;place-items:center"
         }, wkx ? null : e6("i", "", {
          css: "width:15px;height:15px;border-radius:50%;border:1.5px solid " + mix(x.c, P9.t, .12) + ";box-sizing:border-box"
         })), dds = d => d < now ? "late" : d === now ? "today" : n32Dt(d), mn = e6("button", "", {
          type: "button",
          css: "flex:1;min-width:0;height:auto;min-height:29px;text-align:left;padding:2px 0;line-height:1.16;white-space:normal;font-size:15px;overflow-wrap:anywhere;color:" + P9.t + ";font-weight:" + (x.cur || pr ? 600 : 400),
          at: {
           "aria-label": x.g + (wkx ? "" : ": options"),
           "aria-expanded": op ? "true" : "false"
          },
          on: {
           click: () => {
            if (wkx) {
             qt9(x);
             return go();
            }
            L.op = op ? null : x.key;
            go();
           }
          }
         }, tag && x.pn ? e6("span", "", {
          textContent: x.pn + "  ",
          css: "font-size:13px;font-weight:600;color:" + mix(x.c, P9.t, .45)
         }) : null, x.g, x.due ? e6("span", "", {
          textContent: "  ▲ " + dds(x.due).replace(" ", " "),
          css: "font-weight:600;font-size:13px;color:" + mix(c1T.Priority, P9.t, .3)
         }) : null, x.pd ? e6("span", "", {
          textContent: "  ■ " + dds(x.pd).replace(" ", " "),
          css: "font-weight:600;font-size:13px;color:" + mix(x.c, P9.t, .45)
         }) : null), ud = wkx ? Object.keys(k.LG).reduce((v, e) => v + (e >= mo_ && e <= now ? k.LG[e].reduce((s, l) => s + (l.p === x.pid ? l.q : 0), 0) : 0), 0) : x.u || 0, q = sq9(x, ud, () => {
          qt9(x);
          go();
         }, x.g + ": a quarter of an hour " + dS(d) + ", " + qf(ud) + " of " + qf(x.h) + " h");
         return e6("div", "", {
          css: "margin:0;border-radius:11px;padding:" + (op ? "0 3px 4px" : "0 3px") + ";background:" + (op ? mix(x.c, P9.g, .88) : "transparent")
         }, e6("div", "", {
          css: "display:flex;gap:3px;align-items:center;min-height:29px"
         }, ci, mn, wkx && T.length ? B_("−¼", () => {
          qt9(x, -1);
          go();
         }, x.g + ": a quarter less") : null, q), op ? row(dt(x.due, v => {
          du9(x, v);
          go();
         }, "Deadline of " + x.g), dt(x.pd, v => {
          pn9(x, v);
          go();
         }, "Planned day of " + x.g, "", "■", "Plan"), T.length && (x.cur || "own" === x.k) ? B_("−¼", () => {
          qt9(x, -1);
          go();
         }, x.g + ": a quarter less") : null, "plan" === x.k && !x.own ? B_("Card", () => {
          V.l9 = null;
          shut();
          n34Open(x.pid, x.g0);
         }, "Card of " + x.g) : null, B_("Delete", () => {
          rm9(x);
          L.op = null;
          go();
         }, "Delete " + x.g)) : null, op && pr && "own" === x.k ? src(x.sr, x.pid, (n, p) => {
          act("from " + n, () => {
           ST.pr = ST.pr.map(v => v.id === x.key ? {
            ...v,
            ...src9(n, prj(p))
           } : v);
          });
          go();
         }) : null);
        }, more = (key, L_, n, tag, bare) => {
         const a = L.mr[key] ? L_ : L_.slice(0, L_.length === n + 1 ? n + 1 : n);
         return [ ...a.map(x => one(x, tag)), a.length < L_.length && !bare ? mr9(key, L_.length - a.length) : null ];
        }, mr9 = (key, n) => B_(n + " more", () => {
         L.mr[key] = 1;
         go();
        }, n + " more of " + key, "background:none;min-height:25px;padding:0 3px 0 12px;font-size:13.5px;color:" + P9.s), lo9 = x => "own" === x.k && !pjs.some(p => p.id === x.pid), hot1 = L_ => [ ...L_.filter(x => x.hot), ...L_.filter(x => !x.hot) ], hdg = (s, r_, c, m9) => e6("div", "", {
         css: "display:flex;align-items:center;min-height:25px;margin:3px 3px 0;font-weight:600;font-size:14.5px;color:" + mix(c || P9.s, P9.t, c ? .45 : 0)
        }, e6("span", "", {
         textContent: s
        }), e6("span", "", {
         textContent: r_ || "",
         css: "font-weight:400;font-size:13.5px;margin-left:8px;flex:1;white-space:pre-wrap"
        }), m9 || null), src = (v, p, fn) => {
         const q = SRC.find(e => e[0] === v), c_ = n => gC(SRC.find(e => e[0] === n)[1]), P_ = q && /^[TRA]/.test(v) ? [ ...k.PR.filter(p => p.cat === q[1]), ...k.IT.filter(i => i.wk && i.cat === q[1] && i.p).map(i => ({
          a: {
           o: {
            id: i.p.id
           }
          },
          n: eNm(i.p.id),
          c: i.c
         })) ] : [];
         return e6("div", "", {
          at: {
           role: "group",
           "aria-label": "Where it comes from"
          }
         }, row(...SRC.map(([n]) => B_(n, () => fn(n, null), "From " + n, "flex:1 1 auto;min-width:0;padding:0 1px;margin:0 -1.5px;font-size:12.8px;min-height:32px;" + (n === v ? "" : "background:" + mix(c_(n), P9.g, .62) + ";"), n === v))), P_.length ? row(...P_.map(e => B_(e.n, () => fn(v, p === e.a.o.id ? null : e.a.o.id), "For " + e.n, "flex:1;min-width:0;padding:0 2px;font-size:13.5px;min-height:30px;" + (p === e.a.o.id ? "" : "background:" + mix(e.c, P9.g, .8) + ";"), p === e.a.o.id))) : null);
        }, frm = () => {
         const pjx = 2 === lv ? L.pj : np.pj || (pjs[0] || {}).id, inp = e6("input", "", {
          value: np.g,
          maxLength: 60,
          placeholder: pr ? "+ What came up?" : "Chores" === cat ? "+ New chore" : "+ New task",
          at: {
           "aria-label": pr ? "What came up?" : "New task",
           enterkeyhint: "done",
           style: "flex:1;min-width:0;box-sizing:border-box;background:" + P9.k + ";border:0;border-radius:12px;color:" + P9.t + ";font:inherit;font-size:15.5px;height:32px;padding:0 11px"
          }
         }), ok = () => {
          let g = np.g.trim().replace(/\s+/g, " ");
          if (!g) {
           inp.focus();
           return;
          }
          const P_ = pjs.find(e => e.id === pjx), id = Date.now().toString(36) + (ST.pr || []).length;
          if (P_ && P_.plan) {
           const p = P_.plan, te = T9e(pjx), all = new Set([ ...p.S.map(s => s.g0), ...te.rm || [], ...(te.ad || []).map(e => e.g) ]), g1 = g;
           for (let n = 2; all.has(g); n++) g = g1 + " " + n;
           const O_ = p.S.filter(s => !s.done), at_ = O_.find(s => s.g0 === L.af) || O_[0] || p.S[p.S.length - 1];
           act("add " + g.slice(0, 18), () => {
            teS(pjx, e => {
             e.ad.push({
              g,
              h: np.h,
              gi: at_ ? at_.s.gi : 0,
              af: at_ ? at_.g0 : null
             });
             if (np.due) e.du = {
              ...e.du || {},
              [g]: np.due
             };
             if (np.ug) e.ug = {
              ...e.ug || {},
              [g]: 1
             };
             if (np.pd) e.pd = {
              ...e.pd || {},
              [g]: np.pd
             };
            });
            if (!O_.length) n32Nx(pjx, p.a.p, {
             ...((ST.cx || {})[pjx] || {
              d: {}
             }).d
            });
           });
           L.af = g;
          } else act("add " + g.slice(0, 18), () => {
           ST.pr = [ ...ST.pr || [], {
            id,
            g,
            h: np.h,
            due: np.due,
            pd: np.pd || null,
            ...pr ? src9(np.sr, prj(np.sp)) : {
             cat,
             pid: pjx,
             pn: P_ ? P_.n : "",
             ug: !!np.ug
            }
           } ];
          });
          if (pr && ST.sr9 !== np.sr) {
           ST.sr9 = np.sr;
           keepS();
          }
          np.g = "";
          np.due = null;
          np.pd = null;
          np.ug = 0;
          np.sp = null;
          L.mr[pjx] = 1;
          go();
          const i = document.querySelector("#ls9 input");
          if (i) i.focus();
         }, opt = e6("div", "", {
          css: np.on ? "" : "display:none"
         }, pr ? src(np.sr, np.sp, (n, p) => {
          np.sr = n;
          np.sp = p;
          go();
         }) : null, !pr && 2 !== lv && pjs.length > 1 ? row(...pjs.map(e => B_(e.n, () => {
          np.pj = e.id;
          go();
         }, "For " + e.n, "flex:1;min-width:0;padding:0 2px;font-size:13.5px;min-height:30px;", e.id === pjx))) : null, row(...(pr ? [ [ .25, "¼ h" ], [ .5, "½ h" ], [ 1, "1 h" ], [ 2, "2 h" ] ] : [ [ 1, "1 h" ], [ 2, "2" ], [ 3, "3" ] ]).map(([v, s]) => B_(s, () => {
          np.h = v;
          go();
         }, "Takes " + (/h/.test(s) ? s : s + " h"), "padding:0 7px;", np.h === v)), dt(np.due, v => {
          np.due = v;
          go();
         }, "Deadline of the new task", "padding:0 4px;flex:1 1 auto;"), dt(np.pd, v => {
          np.pd = v;
          go();
         }, "Planned day of the new task", "flex:1 1 auto;", "■", "Plan")));
         inp.oninput = () => np.g = inp.value;
         inp.onfocus = () => {
          np.on = 1;
          opt.style.display = "";
         };
         inp.addEventListener("keydown", e => {
          if ("Enter" === e.key) ok();
         });
         return e6("div", "", {
          css: "margin:0"
         }, row(inp, B_("Add", ok, "Add", "padding:0 14px;font-size:15px;color:" + P9.ot + ";background:" + P9.o)), opt);
        }, cq = pr ? null : k.cnt9(cn), left = pr ? HHs(k) : cq.v, head = e6("div", "hd8 hd9", {}, e6("b", "", {
         textContent: cn ? cn.n : "Priority",
         css: "flex:none"
        }), e6("span", "", {
         textContent: pr ? k.HOT.length ? qf(k.HH) + " h" : "nothing now" : qf(left) + (cn.wk ? " h left this week" : " h left"),
         css: (cq && cq.sq ? "" : "flex:1;") + "margin-left:10px;font-size:15px;color:" + P9.s
        }), cq && cq.sq ? e6("span", "", {
         css: "flex:1;margin-left:8px;display:flex",
         at: {
          role: "img",
          "aria-label": cq.sx ? qf(cq.sq - cq.sx) + " h planned, and " + qf(cq.sx) + " h abroad" : qf(cq.sq) + " h planned"
         }
        }, ...[ [ cq.sq - (cq.sx || 0), cn.c ], [ cq.sx || 0, c1T.Abroad ] ].filter(e => e[0] > .01).map((e, i) => {
         const b = nq9(e[1], qf(e[0]));
         if (i) b.style.marginLeft = "4px";
         return b;
        })) : null, (V.td.u || []).length ? e6("button", "", {
         type: "button",
         textContent: "Undo",
         css: "color:" + P9.s + ";font-weight:600;padding:0 12px",
         at: {
          "aria-label": "Undo " + ((V.td.u || []).slice(-1)[0].lb || "")
         },
         on: {
          click: () => {
           n22Undo();
           go();
          }
         }
        }) : null, b6("Close", "dn8", end)), day = d !== now ? row(e6("p", "ms9", {
         textContent: "These hours go to " + dl(d) + ".",
         css: "flex:1;margin:0;align-self:center"
        }), B_("Today", () => {
         V.td.cd = null;
         draw();
         go();
        }, "Back to today")) : null, none = e6("p", "ms9", {
         textContent: pr ? (x => "Nothing is urgent." + (x ? " Next: " + (x.pn ? x.pn + ", " : "") + x.g + ", " + n32Dt(x.due) + "." : ""))(k.X9.filter(x => x.due).sort((a, b) => a.due.localeCompare(b.due))[0]) : "Nothing to do here.",
         css: "margin:5px 4px"
        });
        if (pr) {
         if (3 === lv) {
          const A = [ [ "Late or today", X.filter(x => x.due && x.due <= now) ], [ "Now", X.filter(x => !x.due) ], [ "Coming up", X.filter(x => x.due && x.due > now) ] ].filter(e => e[1].length);
          return [ head, day, frm(), ...A.length ? A.flatMap(([s, L_]) => [ hdg(s, qf(L_.reduce((v, x) => v + x.left, 0)) + " h", c1T.Priority), ...L_.map(x => one(x, 1)) ]) : [ none ] ];
         }
         return [ head, day, frm(), ...X.length ? X.map(x => one(x, 1)) : [ none ] ];
        }
        if (1 === lv) return [ head, day, frm(), ...[ ...new Set(X.filter(lo9).map(x => x.pn)) ].flatMap(n => {
         const L_ = X.filter(x => lo9(x) && x.pn === n);
         return [ hdg(n === cn.n ? "Urgent" : n, qf(L_.reduce((v, x) => v + x.left, 0)) + " h", cn.c), ...L_.map(x => one(x)) ];
        }), ...pjs.sort((a, b) => (b.id === k.th.id) - (a.id === k.th.id)).flatMap(e => {
         const L_ = hot1(X.filter(x => x.pid === e.id));
         const n3 = pjs.filter(e => !e.wk).length > 3 ? 2 : 3, cut = !L.mr[e.id] && L_.length > n3 + 1, gr = v => v.wk && ("Chair & Admin" === cat || X.some(x => x.pid === v.id));
         if (gr(e)) return [ hdg(eNm(e.id), L_.length ? qf(L_.reduce((v, x) => v + x.left, 0)) + " h" : "", cn.c, cut ? mr9(e.id, L_.length - n3) : null), one({
          ...e.wk,
          g: SHW[e.wk.i.n] || "Every week"
         }), ...more(e.id, L_, n3, 0, 1) ];
         if (e.wk) return [ ...e === pjs.find(v => v.wk && !gr(v)) ? [ hdg("Every week") ] : [], one(e.wk) ];
         const fx = fx9(e.id);
         return L_.length || fx ? [ hdg(e.n, L_.length ? qf(e.left + L_.reduce((v, x) => v + ("own" === x.k ? x.left : 0), 0)) + " h" : "", e.c, cut ? mr9(e.id, L_.length - n3) : null), fx, ...more(e.id, L_, n3, 0, 1) ] : [];
        }), "Research" === cat && k.th.id ? B_("Theme until " + n32Dt(sZ(ci)) + ": " + k.th.n + ", " + qf(k.th.dn) + " of " + k.th.h + " h", () => {
         V.l9 = null;
         shut();
         popT();
        }, "Change the theme", "background:none;color:" + P9.s + ";padding:0 4px;min-height:27px;margin-top:2px;font-weight:400") : null ];
        if (2 === lv) {
         if (!pjs.some(e => e.id === L.pj)) {
          const f = X.find(x => x.hot) || "Research" === cat && X.find(x => x.pid === k.th.id) || X[0];
          L.pj = (f || pjs[0] || {}).pid || (pjs[0] || {}).id;
         }
         const e = pjs.find(e => e.id === L.pj), L_ = hot1(X.filter(x => x.pid === L.pj));
         return [ head, day, row(...pjs.map(e => B_(e.n, () => {
          L.pj = e.id;
          L.op = null;
          L.af = null;
          go();
         }, "Tasks of " + e.n, "flex:1;min-width:0;padding:0 2px;font-size:14px;" + (e.id === L.pj ? "" : "background:" + mix(e.c, P9.g, .68) + ";"), e.id === L.pj))), frm(), ...e && e.wk ? [ one(e.wk) ] : [], ...L_.length ? L_.map(x => one(x)) : e && e.wk ? [] : [ none ] ];
        }
        const U = X.filter(x => x.hot), N = X.filter(x => !x.hot && (x.cur || "own" === x.k)), R_ = X.filter(x => !x.hot && !x.cur && "own" !== x.k), sm_ = L_ => qf(L_.reduce((v, x) => v + x.left, 0)) + " h";
        return [ head, day, frm(), ...U.length ? [ hdg("Urgent", sm_(U), c1T.Priority), ...U.map(x => one(x, 1)) ] : [], ...N.length ? [ hdg("Next", sm_(N), cn.c), ...N.map(x => one(x, 1)) ] : [], ...wk.length ? [ hdg("Every week"), ...wk.map(w => one(w)) ] : [], ...R_.length ? [ hdg("Later", sm_(R_), cn.c), ...more("later", R_, 5, 1) ] : [] ];
       });
       const el = document.getElementById("ls9");
       el.dataset.l9 = cat;
       el.style.pointerEvents = "none";
       pl9();
       draw();
      }, HHs = k => k.HH, eH = s => {
       let a = 3735928559, b = 1103547991;
       for (const c of String(s)) {
        const k = c.charCodeAt(0);
        a = Math.imul(a ^ k, 2654435761);
        b = Math.imul(b ^ k, 1597334677);
       }
       a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
       b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
       return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
      }, eC = () => {
       let c = null;
       try {
        c = JSON.parse(localStorage.getItem("two-cal"));
       } catch (e) {}
       return {
        map: {},
        on: null,
        since: 0,
        no: 0,
        ...c || {}
       };
      }, eCs = o => {
       try {
        localStorage.setItem("two-cal", JSON.stringify({
         ...eC(),
         ...o
        }));
       } catch (e) {}
      }, eN = s => String(s || "").toLowerCase().replace(/\d+/g, " ").replace(/[^\p{L}]+/gu, " ").trim(), eJ = f => {
       try {
        const v = JSON.parse(f());
        return Array.isArray(v) ? v : [];
       } catch (e) {
        return [];
       }
      }, eSt = () => {
       try {
        return window.Android && Android.events ? Android.calState() : "";
       } catch (e) {
        return "";
       }
      }, eD = ms => {
       const d = amW(ms), p = n => String(n).padStart(2, "0");
       return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
      }, eT = ms => {
       const d = amW(ms);
       return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
      }, eCal = () => {
       const c = eC();
       return eJ(() => Android.calendars()).map(k => ({
        ...k,
        on: c.on ? c.on.includes(k.i) : !/google|local|osp\.app|samsung(?!.*exchange)/i.test(k.y)
       }));
      }, eOk = (e, on) => on.includes(e.c) && e.b - e.a >= 3e5 && 2 !== e.s && 2 !== e.x && !/^\s*(cancell?ed|geannuleerd|afgezegd)\b/i.test(e.t || ""), eOo = e => {
       if (!/^\W*(ooo|o\.o\.o\.?|out of (the )?office|afwezig|vakantie|verlof|annual leave|on leave|vacation|holidays?)(\W|$)/i.test(e.t || "")) return [];
       const L = [], A = amW(e.a).getTime(), B = amW(e.b).getTime();
       for (let t = e.a, i = 0; t < e.b + 864e5 && i < 120; t += 864e5, i++) {
        const d = e.d ? new Date(t).toISOString().slice(0, 10) : eD(t), n = e.d ? t < e.b ? 8 : 0 : (Math.min(B, new Date(d + "T17:00:00").getTime()) - Math.max(A, new Date(d + "T09:00:00").getTime())) / 36e5;
        if (n >= 4 && !L.includes(d)) L.push(d);
       }
       return L;
      }, eRm = e => String(e.l || "").split(/[;|\n]|, /).map(s => s.trim()).filter(s => /[a-z]{2}|\d/i.test(s) && !/teams|zoom|webex|google meet|meet\.google|skype|online|https?:/i.test(s)).join(", "), eOn = e => {
       const o = (ST.onl || {})[e.k], ti = /\b(online|teams|zoom|webex|remote|on-?line)\b/i.test(e.t || ""), kn = eC().ont || {}, h_ = eH(" " + eN(e.t) + " ");
       if (void 0 !== o) return "1" === o[0];
       if (ti) return true;
       if (void 0 === e.l) return h_ in kn ? !!kn[h_] : void 0;
       if (eRm(e)) return false;
       if (e.w || /teams|zoom|webex|google meet|meet\.google|skype|online|https?:/i.test(e.l)) return true;
       return h_ in kn ? !!kn[h_] : false;
      }, eXt = (e, v) => {
       if (e.wh || e.man || e.gone) return v;
       const w = eOn(e);
       return {
        ...v,
        a: e.a,
        b: e.b,
        ...void 0 === w ? {} : {
         on: w ? 1 : 0
        }
       };
      }, eId = (e, o = {}) => ({
       ...o,
       [e.k]: {
        i: e.c + ":" + e.i,
        a: e.a,
        q: e.q
       }
      }), eFo = L => {
       const c = eC(), ids = c.ids || {}, K_ = new Set(L.map(e => e.k)), one = {}, nm = {
        ...c.nm || {}
       }, id = {};
       L.forEach(e => {
        const i = e.c + ":" + e.i;
        one[i] = one[i] ? 0 : e;
       });
       let p = {
        ...ST.evp || {}
       }, x = {
        ...ST.evx || {}
       }, ch = 0;
       for (const o of [ p, x ]) for (const k in o) if (!K_.has(k) && ids[k] && !o[k].lg) {
        const e = one[ids[k].i];
        if (!e || p[e.k] || x[e.k]) continue;
        const v = o[k];
        delete o[k];
        o[e.k] = o === p ? {
         ...v,
         d: e.day,
         h: Math.abs(v.h - ids[k].q / 4) < .01 ? e.q / 4 : v.h
        } : e.day;
        ch = 1;
       }
       if (ch) {
        ST.evp = p;
        ST.evx = x;
        keepS();
        setTimeout(draw, 0);
       }
       L.forEach(e => {
        if (p[e.k] || x[e.k]) {
         Object.assign(id, eId(e));
         if (p[e.k]) nm[e.k] = String(e.t || "").slice(0, 80);
        }
       });
       for (const k in ids) if (!id[k] && (p[k] || x[k])) id[k] = ids[k];
       for (const k in nm) if (!p[k]) delete nm[k];
       if (JSON.stringify([ id, nm ]) !== JSON.stringify([ ids, c.nm || {} ])) eCs({
        ids: id,
        nm
       });
      }, eAll = () => {
       if ("ok" !== eSt()) return [];
       const t = Date.now();
       if (!eC().since) eCs({
        since: new Date((new Date).setHours(0, 0, 0, 0)).getTime()
       });
       if (!V.eQ || t - V.eQ.t > 45e3) {
        const C_ = eCal(), on = C_.filter(k => k.on).map(k => k.i), wk_ = C_.filter(k => !/google|local|osp\.app|samsung(?!.*exchange)/i.test(k.y)).map(k => k.i), n_ = {};
        V.eQ = {
         t,
         L: on.length ? eJ(() => Android.events(t - 13.9 * 864e5, t + 63 * 864e5)).filter(e => eOk(e, on)).sort((p, q) => p.a - q.a || p.b - q.b || p.i - q.i).filter((e, i, L) => !L.slice(0, i).some(o => o.a === e.a && o.b === e.b && eN(o.t) === eN(e.t))).map(e => {
          const s = e.a + "-" + e.b, n = n_[s] = (n_[s] ?? -1) + 1, wh = !!e.d || e.b - e.a > 432e5;
          return {
           ...e,
           k: eH(s + "-" + n),
           ...(d => ({
            day: satD(d),
            d0: d
           }))(e.d ? new Date(e.a).toISOString().slice(0, 10) : eD(e.a)),
           wh,
           wk: wk_.includes(e.c),
           md: e.b - e.a > 9e7,
           oo: eOo(e),
           q: wh ? 24 : Math.max(1, Math.round((e.b - e.a) / 9e5))
          };
         }) : []
        };
        eFo(V.eQ.L);
        {
         const p = {
          ...ST.evp || {}
         };
         let ch = 0;
         V.eQ.L.forEach(e => {
          const v = p[e.k];
          if (!v) return;
          const o = eXt(e, v);
          if (o.a !== v.a || o.b !== v.b || o.on !== v.on) {
           p[e.k] = o;
           ch = 1;
          }
         });
         if (ch) {
          ST.evp = p;
          keepS();
          setTimeout(draw, 0);
         }
        }
        const P_ = ST.evp || {}, Z = V.eQ.L.filter(e => P_[e.k] && void 0 === P_[e.k].pid).map(e => [ e.k, eG(e.t) ]).filter(([k, g]) => void 0 !== g.pid && g.sr === P_[k].sr);
        if (Z.length) {
         ST.evp = {
          ...P_
         };
         Z.forEach(([k, g]) => ST.evp[k] = {
          ...P_[k],
          pid: g.pid
         });
         keepS();
        }
        const D_ = V.eQ.L.filter(e => {
         const v = (ST.evp || {})[e.k];
         return v && !v.lg && e.b <= t;
        });
        if (D_.length) setTimeout(() => {
         const n0 = (V.td.u = V.td.u || []).length;
         D_.forEach(e => {
          const v = nzC((ST.evp || {})[e.k]);
          if (v && !v.lg) {
           ST.evp = {
            ...ST.evp,
            [e.k]: {
             ...v,
             lg: 1
            }
           };
           eLog(e, v.sr, v.pid || "", Math.round(4 * v.h));
          }
         });
         V.td.u.splice(n0);
         keepS();
         draw();
        }, 0);
       }
       return V.eQ.L;
      }, eZ = ms => {
       const d = amW(ms);
       return d.getHours() + d.getMinutes() / 60;
      }, eF = e => {
       const f = FX[e.d0 || e.day];
       if (!f) return null;
       const s = " " + eN(e.t), p = PR.find(p => p.a.o.id === f.id);
       if ([ f.n, f.f, p && p.n ].some(w => w && eN(w) && s.includes(" " + eN(w)))) return {
        same: 1
       };
       const a = eZ(e.a), b = eZ(e.b);
       return b > a && Math.min(b, f.b) - Math.max(a, f.a) > .4 ? {
        f
       } : null;
      }, eV = (e, c) => {
       const v = nzC((ST.evp || {})[e.k]);
       if (v) return {
        st: "set",
        h: v.h,
        sr: v.sr,
        pid: v.pid || "",
        lg: v.lg,
        ...(w => ({
         on: w,
         of: ofV(e.k, {
          on: void 0 === w ? void 0 : w ? 1 : 0,
          sr: v.sr
         })
        }))(eOn(e) ?? (void 0 === v.on ? void 0 : 1 === v.on))
       };
       const o = (ST.pr || []).find(p => p.ev === e.k);
       if (o) return {
        st: "set",
        h: o.h,
        sr: SRC.some(s => s[0] === o.sr) ? o.sr : "Admin",
        pid: "",
        lg: 1
       };
       if (e.oo && e.oo.length) return {
        st: "oo"
       };
       if ((ST.evx || {})[e.k]) return {
        st: "out"
       };
       if ("-" === c.map[eH(" " + eN(e.t) + " ")]) return {
        st: "out"
       };
       const f = eF(e) || {};
       if (f.same) return {
        st: "plan"
       };
       if (e.md) return {
        st: "days"
       };
       const n = !e.wh && 1 !== e.v && e.b > (c.since || 0), g = n ? eG(e.t) : {};
       if (g.sr && void 0 === g.pid) {
        const B_ = eU(g.sr);
        if (B_.length < 2) g.pid = B_.length ? B_[0].id : "";
       }
       const w = eOn(e);
       return {
        st: "open",
        n,
        g,
        f: f.f,
        on: w,
        of: ofK(e.k, false === w && e.wk && (!g.sr || oW9.includes(g.sr)))
       };
      }, eMn = (k, v, c) => {
       const man = "+" === k[0], a = Date.parse(v.d + "T12:00:00"), e = {
        k,
        day: v.d,
        ...v.a ? {
         a: v.a,
         b: v.b,
         tm: 1
        } : {
         a,
         b: v.d > now ? a : v.d === now && !man ? Date.now() + 6e4 : 0
        },
        t: man ? "Added by you" : (c.nm || {})[k] || "Meeting",
        q: Math.round(4 * v.h),
        man: 1
       }, pid = v.pid || "";
       const w = {
        on: 1 === v.on,
        of: ofV(k, v)
       };
       return v.lg || v.d >= now ? {
        e,
        st: "set",
        h: v.h,
        sr: v.sr,
        pid,
        lg: v.lg,
        ...w
       } : {
        e,
        st: "open",
        n: 1,
        g: {
         sr: v.sr,
         pid
        },
        ...w
       };
      }, eL9 = () => {
       const c = eC(), L = eAll(), K_ = new Set(L.map(e => e.k)), R = L.map(e => ({
        e,
        ...eV(e, c)
       }));
       if (L.length) for (const k in ST.evp || {}) {
        const v = nzC(ST.evp[k]);
        if ("+" !== k[0] && !v.lg && v.d >= now && !K_.has(k)) {
         const a = Date.parse(v.d + "T12:00:00");
         R.push({
          e: {
           k,
           a,
           b: a,
           day: v.d,
           t: (c.nm || {})[k] || "An event",
           q: Math.round(4 * v.h),
           gone: 1
          },
          st: "set",
          h: v.h,
          sr: v.sr,
          pid: v.pid || ""
         });
        }
       }
       for (const k in ST.evp || {}) {
        const v = nzC(ST.evp[k]);
        if ("+" === k[0] && !v.lg && v.d < now && v.d >= n35Dd(now, -14)) R.push(eMn(k, v, c));
       }
       return R.sort((p, q) => p.e.day < q.e.day ? -1 : p.e.day > q.e.day ? 1 : p.e.a - q.e.a);
      }, eOf = p => (SRC.find(s => s[1] === p.cat) || [ "" ])[0], eLf = p => {
       const id = p.id, P_ = PR.find(x => x.a.o.id === id), pl = Object.values(ST.evp || {}).map(nzC).reduce((v, e) => v + (e.pid === id && !e.lg && e.d >= now ? e.h : 0), 0);
       return Math.max(0, (P_ ? P_.h - P_.dn : p.st.reduce((v, s) => v + s.t.reduce((v, t) => v + (+t.h || 0), 0), 0) - Object.values(LG).flat().reduce((v, l) => v + (l.p === id || "a" === String(l.p)[0] && ((ST.pr || []).find(o => "a" + o.id === l.p) || {}).pid === id ? l.q : 0), 0)) - pl);
      }, eU = sr => S.p.filter(p => eOf(p) === sr && !(ST.hide || {})[p.id]).map(p => {
       const P_ = PR.find(x => x.a.o.id === p.id);
       return {
        id: p.id,
        n: eNm(p.id),
        left: eLf(p),
        o: P_ ? 0 : p.st.length >= 5 ? 2 : 1
       };
      }).sort((a, b) => a.o - b.o), eY = {
       thesis: "theses",
       scriptie: "theses",
       scripties: "theses",
       phds: "phd",
       promovendus: "phd",
       promovendi: "phd",
       promotie: "phd"
      }, eK = [ "and", "new", "the", "master", "msc", "bsc", "teaching", "supervision", "research", "meeting", "own", "home", "wp" ], eG = t => {
       const c = eC().map[eH(" " + eN(t) + " ")], [s0, p0] = c && "-" !== c ? c.replace(/^Chair\|?.*$/, "Admin|" + (chP ? chP.id : "")).split("|") : [];
       if (void 0 !== p0 && (!p0 || S.p.some(p => p.id === p0))) return {
        sr: s0,
        pid: p0
       };
       const W_ = eN(t).split(" ").map(w => eY[w] || w), at_ = p => Math.min(...[ ...eN(p.name).split(" "), eN(eNm(p.id)), ...(ST.kw || {})[p.id] || [] ].filter(w => w.length > 1 && !eK.includes(w)).map(w => W_.indexOf(w)).filter(i => i >= 0), 99), p = S.p.filter(p => !s0 || eOf(p) === s0).map(p => [ at_(p), p ]).sort((a, b) => a[0] - b[0])[0];
       if (p && p[0] < 99) return {
        sr: eOf(p[1]),
        pid: p[1].id
       };
       if (s0) return {
        sr: s0
       };
       const s = " " + eN(t) + " ";
       for (const [n, r] of [ [ "Teaching", / (exam|exams|tentamen|student|students|studenten|lecture|class|college|course|vak|teaching|onderwijs|grading|supervision) / ], [ "Research", / (seminar|paper|research|onderzoek|conference|referee|coauthor|coauthors) / ], [ "Chair", / (department|afdeling|vakgroep|dean|decaan|head|chair|recruiting|sollicitatie|interview|functioneringsgesprek|faculty) / ], [ "Admin", / (meeting|overleg|call|vergadering|committee|commissie) / ] ]) if (r.test(s)) return "Chair" === n ? {
        sr: "Admin",
        ...chP ? {
         pid: chP.id
        } : {}
       } : {
        sr: n
       };
       return {};
      }, eM = (t, v) => {
       const m0 = eC().map;
       eCs({
        map: {
         ...m0,
         [eH(" " + eN(t) + " ")]: v
        }
       });
       return () => eCs({
        map: m0
       });
      }, eOld = o => {
       const a = n35Dd(now, -20);
       return Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => (v.d || v) >= a));
      }, eAd = (pid, n, e) => {
       const i = E.IT.find(i => i.wk ? i.p && i.p.id === pid : i.id === pid), d = e.day, mine = () => S.bk.filter(b => b.p === pid && b.d === d && b.qs && "m" === String(b.id)[0]), sum = () => mine().reduce((v, b) => v + b.qs.reduce((a, b) => a + b, 0), 0), n0 = sum(), a = i && i.id && q.A.find(a => a.o.id === i.id);
       if (i && n > 0) n22Add(i.row, n, d); else {
        const bk = JSON.stringify(S.bk), p = S.p.find(p => p.id === pid);
        V.td.u.push(() => change(() => {
         S.bk = JSON.parse(bk);
        }));
        change(() => {
         if (n > 0) {
          const qs = [ ...Array(n >> 2).fill(4), ...3 & n ? [ 3 & n ] : [] ];
          S.bk.push({
           id: "m" + Date.now().toString(36) + S.bk.length,
           d,
           h: qs.length,
           p: pid,
           n: p ? p.name : "",
           t: null,
           qs
          });
          return;
         }
         let r = -n;
         mine().sort((x, y) => (y.at === e.a ? 1 : 0) - (x.at === e.a ? 1 : 0)).forEach(b => {
          while (r > 0 && b.qs.length) {
           const l = b.qs.length - 1, v = Math.min(b.qs[l], r);
           b.qs[l] -= v;
           r -= v;
           if (!b.qs[l]) b.qs.pop();
          }
          b.h = b.qs.length;
         });
        });
       }
       if (a && d < a.z.s) {
        const z_ = ST.cx[i.id];
        z_.o = (z_.o || 0) - (sum() - n0) / 4;
       }
       if (n > 0 && !n0) {
        const b = mine().pop();
        if (b) {
         b.at = e.a;
         save();
        }
       }
      }, eLog = (e, sr, pid, n) => {
       if (pid) return eAd(pid, n, e);
       const id = "c" + e.k;
       ST.pr = [ ...ST.pr || [], {
        id,
        g: "Calendar",
        h: n / 4,
        due: null,
        pd: null,
        ...src9(sr),
        dn: e.day,
        cal: 1,
        ev: e.k
       } ];
       ST.prl = {
        ...ST.prl || {},
        [e.day]: [ ...(ST.prl || {})[e.day] || [], {
         id,
         qs: [ ...Array(n >> 2).fill(4), ...3 & n ? [ 3 & n ] : [] ],
         at: e.a
        } ]
       };
      }, eClr = e => {
       const v = eV(e, eC()), p = {
        ...eOld(ST.evp)
       }, x = {
        ...eOld(ST.evx)
       };
       if ("set" === v.st && v.lg) if (v.pid) eAd(v.pid, -Math.round(4 * v.h), e); else {
        const id = "c" + e.k;
        ST.pr = (ST.pr || []).filter(p => p.id !== id);
        const l = {
         ...ST.prl || {}
        };
        l[e.day] = (l[e.day] || []).filter(v => v.id !== id);
        if (!l[e.day].length) delete l[e.day];
        ST.prl = l;
       }
       delete p[e.k];
       delete x[e.k];
       ST.evp = p;
       ST.evx = x;
      }, eSet = (e, sr, pid, n) => {
       eClr(e);
       if (!e.man) V.td.u.push(eM(e.t, sr + "|" + (pid || "")));
       const lg = e.b <= Date.now(), c = eC(), nm = {};
       for (const k in ST.evp) if ((c.nm || {})[k]) nm[k] = c.nm[k];
       if (!e.man) eCs({
        nm: {
         ...nm,
         [e.k]: String(e.t || "").slice(0, 80)
        },
        ids: eId(e, c.ids)
       });
       ST.evp = {
        ...ST.evp,
        [e.k]: eXt(e, {
         d: e.day,
         h: n / 4,
         sr,
         pid: pid || "",
         ...lg ? {
          lg: 1
         } : {}
        })
       };
       if (lg) eLog(e, sr, pid, n);
      }, eOut = e => {
       eClr(e);
       if (!e.gone && !e.man) {
        eCs({
         ids: eId(e, eC().ids)
        });
        ST.evx = {
         ...ST.evx,
         [e.k]: e.day
        };
        if (e.b > Date.now()) V.td.u.push(eM(e.t, "-"));
       }
      }, eTo = r => "open" === r.st && r.n, eI = L => {
       if (!L.some(k => k.on)) return "Tick a calendar to see its events.";
       const R = eL9(), n = R.filter(eTo).length;
       return (!R.length ? "Your phone holds no events for the past two weeks and the next two months." : R.length + (1 === R.length ? " event" : " events") + (n ? ", " + n + " not allocated yet." : ", nothing left to allocate.")) + (window.Android && Android.ver && Android.ver() > 11 ? "" : " Version 1.2 of the app can also see which events are online.");
      }, eDy = d => {
       const c = eC(), R = eL9().filter(r => r.e.day === d || "days" === r.st && r.e.day <= d && eD(r.e.b - 1) >= d || "oo" === r.st && r.e.oo.includes(d)), K_ = new Set(R.map(r => r.e.k)), ev = {}, f = FXR[d], mk = (kd, k, t, q, o) => ({
        kd,
        e: {
         k: kd + k,
         day: d,
         t,
         q
        },
        st: "set",
        h: q / 4,
        ...o
       });
       for (const k in ST.evp || {}) {
        const v = nzC(ST.evp[k]);
        if (v.d !== d) continue;
        if (v.lg) {
         const i = v.pid ? v.pid : "ac" + k;
         ev[i] = (ev[i] || 0) + v.h;
        }
        if (!K_.has(k)) R.push(eMn(k, v, c));
       }
       if (f) {
        const n = (ST.fxh || {})[d];
        R.unshift(mk("cl", d, f.f, Math.round(4 * f.h), {
         f0: f,
         of: !f.ab && ofK("cl" + d, true),
         h: void 0 === n ? f.h : n,
         nm: f.n,
         c: f.c,
         st: 0 === n ? "out" : "set",
         cls: 1
        }));
       }
       X9.filter(x => x.pd === d).forEach(x => R.push(mk("tk", x.key, x.g, Math.max(1, Math.round(4 * x.left)), {
        x,
        of: ofK("tk" + x.key, false),
        nm: x.pn || x.cat,
        c: x.c
       })));
       X9.filter(x => x.due && (satD(x.due) === d || x.due < now && d === now)).forEach(x => R.push(mk("dl", x.key, "▲ " + x.g, Math.round(4 * x.left), {
        x,
        nm: x.pn || x.cat,
        c: x.c,
        late: x.due < now
       })));
       const S_ = {};
       (LG[d] || []).forEach(l => {
        const s = S_[l.p] = S_[l.p] || {
         ...l,
         q: 0
        };
        s.q += l.q;
       });
       for (const p in S_) {
        const l = S_[p], q = Math.round(4 * (l.q - (ev[p] || 0)));
        if (q > 0) {
         const o = "a" === p[0] && (ST.pr || []).find(o => "a" + o.id === p);
         R.push(mk("lg", p, o ? o.g : "Work on " + l.n, q, {
          p,
          nm: l.n || "Prio",
          c: l.c
         }));
        }
       }
       return R;
      }, eHr = (e, n) => {
       const b = e.q / 4, L = b <= 1 ? [ .25, .5, .75, 1, 1.5, 2 ] : b <= 2 ? [ .25, .5, .75, 1, 1.5, 2, 3 ] : b <= 4 ? [ .5, 1, 1.5, 2, 2.5, 3, 4 ] : [ .5, 1, 1.5, 2, 3, 4, 5, 6 ];
       return [ ...new Set([ ...L, b, n / 4 ]) ].sort((a, b) => a - b);
      }, eN4 = e => (V.evh || {})[e.k] || e.q, eQs = n => [ ...Array(n >> 2).fill(4), ...3 & n ? [ 3 & n ] : [] ], ePn = (s_, go, shut) => {
       const D = s_.day, R = D ? eDy(D) : eL9(), tm9 = r => {
        const e = r.e;
        if ("cl" === r.kd) return r.f0.b > r.f0.a ? [ r.f0.a, r.f0.b ] : null;
        if (r.kd || e.wh || "oo" === r.st || "days" === r.st || e.gone || e.man && !e.tm) return null;
        const a = eZ(e.a);
        return [ a, a + (e.b - e.a) / 36e5 ];
       }, hh9 = v => {
        const m = Math.round(60 * v) + 1440;
        return Math.floor(m / 60) % 24 + ":" + String(m % 60).padStart(2, "0");
       }, nm9 = (sr, pid) => pid ? eNm(pid) : sr, cC = (sr, id) => pC(id, gC((SRC.find(s => s[0] === sr) || SRC[2])[1])), hm = v => Math.floor(v) + ":" + String(Math.round(v % 1 * 60)).padStart(2, "0"), b9 = (s, fn, l, st = "") => e6("button", "", {
        type: "button",
        css: "flex:1;min-width:0;min-height:34px;height:auto;padding:0 2px;border-radius:9px;font-weight:600;font-size:14px;white-space:nowrap;color:" + P9.t + ";background:" + P9.k + ";" + st,
        at: {
         "aria-label": l || (Array.isArray(s) ? s.join(" ") : s)
        },
        on: {
         click: fn
        }
       }, ...Array.isArray(s) ? [ s[0], e6("span", "", {
        textContent: " " + s[1],
        css: "font-weight:400;font-size:12.5px;opacity:.72"
       }) ] : [ s ]), row = (...a) => e6("div", "", {
        css: "display:flex;gap:5px;margin:5px 0"
       }, ...a), on = "color:" + P9.ot + ";background:" + P9.o + ";", G_9 = "display:grid;grid-template-columns:" + (D ? "39px 27px minmax(0,1fr) 38px" : "57px minmax(0,1fr) 27px 34px 74px") + ";column-gap:" + (D ? 7 : 5) + "px;align-items:center;", end = (l, fn) => {
        act(l, fn);
        s_.op = null;
        go();
       }, dk = (s, v, fn, l) => {
        const i = e6("input", "dt9", {
         type: "date",
         value: v || "",
         at: {
          "aria-label": l
         }
        });
        i.onchange = () => {
         fn(i.value || null);
         s_.op = null;
         go();
        };
        return e6("label", "", {
         css: "position:relative;flex:1.4;display:flex;align-items:center;justify-content:center;min-height:34px;border-radius:9px;font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;color:" + P9.t + ";background:" + P9.k
        }, s, i);
       }, opk = x => {
        shut();
        V.td.cd = null;
        (V.lst || pop)(x.cat);
        if (V.l9 && V.l9.go) {
         V.l9.op = x.key;
         V.l9.go();
        }
       }, hr = (r, n) => {
        n = Math.max(1, Math.min(96, n));
        s_.n = n;
        if ("cl" === r.kd) return act(qf(n / 4) + " h " + r.nm, () => {
         ST.fxh = {
          ...ST.fxh || {},
          [D]: n / 4
         };
        });
        if ("lg" === r.kd) return lgH(r, n);
        V.evh = {
         ...V.evh || {},
         [r.e.k]: n
        };
        if ("set" === r.st) act(qf(n / 4) + " h " + nm9(r.sr, r.pid), () => eSet(r.e, r.sr, r.pid, n));
       }, lgH = (r, n) => {
        const d = n - Math.round(4 * r.h);
        if (d) act((n ? qf(n / 4) + " h " : "removed ") + r.nm, () => {
         if (S.p.some(p => p.id === r.p)) return eAd(r.p, d, {
          day: D,
          a: tnow(),
          k: ""
         });
         const id = r.p.slice(1), o = {
          ...ST.prl || {}
         };
         o[D] = (o[D] || []).map(l => l.id === id ? {
          ...l,
          qs: eQs(n)
         } : l).filter(l => l.qs.length);
         if (!o[D].length) delete o[D];
         ST.prl = o;
        });
       }, hs = r => e6("div", "", {
        css: "display:flex;gap:4px;margin:5px 0",
        at: {
         role: "group",
         "aria-label": "Hours of work"
        }
       }, ...("cl" === r.kd ? Array.from({
        length: Math.max(2, Math.round(r.f0.h))
       }, (_, i) => i + 1) : eHr(r.e, s_.n)).map(v => b9(qf(v), () => {
        if ("+" === s_.op) {
         s_.n = 4 * v;
         return go();
        }
        hr(r, 4 * v);
        if (s_.h || r.kd) s_.op = null;
        go();
       }, qf(v) + " hours", "font-size:14px;" + (Math.round(4 * v) === s_.n ? on : "")))), opn = (r, g, hh) => {
        const e = r.e;
        if (s_.op === e.k && s_.h === hh) s_.op = null; else Object.assign(s_, {
         op: e.k,
         h: hh,
         n: "set" === r.st ? Math.round(4 * r.h) : r.kd ? Math.round(4 * (r.f0 || r).h) : eN4(e),
         sr: "set" === r.st ? r.sr : g.sr,
         pid: "set" === r.st ? r.pid : g.pid
        });
        go();
        const x = document.querySelector("#ls9 .ed9");
        if (x) x.scrollIntoView({
         block: "nearest"
        });
       }, box9 = (t, ...a) => e6("div", "ed9", {
        css: "scroll-margin:100px 0 70px;margin:0 -6px 6px;padding:3px 6px 4px;border-radius:" + ("+" === s_.op ? "11px" : "0 0 11px 11px") + ";background:" + mix(P9.k, P9.g, .45)
       }, t ? e6("p", "ms9", {
        textContent: t,
        css: "margin:2px 0 4px;min-height:0;font-size:14px"
       }) : null, ...a.filter(Boolean)), onT = r => {
        const e = r.e, v = r.of ? 1 : 0;
        ST.onl = {
         ...Object.fromEntries(Object.entries(ST.onl || {}).filter(([k, o]) => o.slice(1) >= n35Dd(now, -20))),
         [e.k]: v + (D || e.day)
        };
        if (!e.man && !r.kd) {
         const o0 = eC().ont;
         eCs({
          ont: {
           ...o0 || {},
           [eH(" " + eN(e.t) + " ")]: v
          }
         });
         V.td.u.push(() => eCs({
          ont: o0 || {}
         }));
        }
       }, onl = r => (r.of ? "Not at the office: " : "At the office: ") + (r.e.t || "No title"), mk9 = (c, z, of) => "width:" + z + "px;height:" + z + "px;border-radius:3px;box-sizing:border-box;background:" + mix(c, P9.g, .25) + (of ? ";border:1.4px solid " + P9.t : ""), onS = (r, c) => {
        const b = e6("button", "on9", {
         type: "button",
         css: "position:relative;z-index:1;width:100%;min-height:25px;height:25px;border-radius:8px;display:grid;place-items:center;padding:0;background:" + P9.k,
         at: {
          "aria-label": onl(r) + ", " + dl(r.e.day),
          "aria-pressed": r.of ? "true" : "false"
         },
         on: {
          click: () => {
           act(r.of ? "not at the office" : "at the office", () => onT(r));
           go();
          }
         }
        }, e6("i", "", {
         css: mk9(c, 15, r.of)
        }));
        return b;
       }, bud = (ok, rest) => {
        const sr = s_.sr, B_ = sr ? eU(sr) : [];
        return [ row(...SRC.map(([s, c]) => b9(s, () => {
         const L = eU(s);
         if (L.length < 2) return ok(s, L.length ? L[0].id : "");
         s_.sr = s;
         s_.pid = void 0;
         go();
        }, "Category " + s, "flex:1 1 auto;padding:0 1px;font-size:12.6px;" + (s === sr ? on : "background:" + mix(gC(c), P9.g, .62) + ";")))), B_.length > 1 ? e6("div", "", {
         css: "display:flex;flex-wrap:wrap;gap:5px;margin:5px 0",
         at: {
          role: "group",
          "aria-label": "Budgets of " + sr
         }
        }, ...B_.map(b => b9([ b.n, qf(b.left) ], () => ok(sr, b.id), b.n + ", " + qf(b.left) + " h left", "flex:1 1 22%;padding:0 6px;" + (b.id === s_.pid ? on : "background:" + mix(cC(sr, b.id), P9.g, 2 === b.o ? .9 : .76) + ";")))) : null, B_.length > 1 || rest ? row(...B_.length > 1 ? [ b9("Other", () => ok(sr, ""), "Other " + sr, "font-weight:400;" + ("" === s_.pid ? on : "")) ] : [], ...[].concat(rest)) : null ];
       }, ed = r => {
        const e = r.e, x = r.x;
        if ("cl" === r.kd) return box9(hm(r.f0.a) + " to " + hm(r.f0.b) + ", " + qf(r.f0.h) + " h in your plan. How many hours of work?", hs(r), row("out" !== r.st ? b9("Leave out this day", () => end("left out " + r.nm, () => {
         ST.fxh = {
          ...ST.fxh || {},
          [D]: 0
         };
        }), "", "font-weight:400") : null, void 0 !== (ST.fxh || {})[D] ? b9("Back to " + qf(r.f0.h) + " h", () => end("back to the plan", () => {
         const o = {
          ...ST.fxh
         };
         delete o[D];
         ST.fxh = o;
        }), "", "font-weight:400") : null));
        if ("tk" === r.kd) return box9("Planned on this day.", row(dk("■ Another day", D, v => pn9(x, v), "Planned day of " + x.g), b9("Take off", () => {
         pn9(x, null);
         s_.op = null;
         go();
        }, "Take " + x.g + " off this day", "font-weight:400"), b9("Open", () => opk(x), "Open " + x.g, "font-weight:400")));
        if ("dl" === r.kd) return box9(r.late ? "This deadline has passed." : x.due !== D ? "Deadline on " + n32Dt(x.due) + "." : "Deadline on this day.", row(dk("▲ Another day", x.due, v => du9(x, v), "Deadline of " + x.g), b9("No deadline", () => {
         du9(x, null);
         s_.op = null;
         go();
        }, "No deadline for " + x.g, "font-weight:400"), b9("Open", () => opk(x), "Open " + x.g, "font-weight:400")));
        const pm = row(b9("−¼", () => {
         hr(r, s_.n - 1);
         go();
        }, "a quarter less"), e6("b", "", {
         textContent: qf(s_.n / 4) + " h",
         css: "flex:1;text-align:center;font-size:17px;align-self:center;color:" + P9.t
        }), b9("+¼", () => {
         hr(r, s_.n + 1);
         go();
        }, "a quarter more"));
        if ("lg" === r.kd) return box9("Logged on this day.", hs(r), pm, row(b9("Remove", () => {
         lgH(r, 0);
         s_.op = null;
         go();
        }, "Remove " + e.t, "font-weight:400")));
        const tx = e.gone ? "Not in the calendar any more." : (e.man ? "+" === e.k[0] ? "open" === r.st ? "You planned this. Is it done?" : "" : "From the calendar on your phone." : (e.d0 && e.d0 !== e.day ? n32Dt(e.d0) + ", " : "") + (e.wh ? e.d0 !== e.day ? "whole day" : "Whole day" : eT(e.a) + " to " + eT(e.b) + ", " + qf(e.q / 4) + " h in the calendar") + (r.f ? ", at the same time as " + r.f.n : "") + ".") + (s_.h ? " How many hours of work?" : ""), out = "out" === r.st ? null : b9(e.gone ? "Take it off the plan" : e.man ? "Remove" : "Leave out", () => end("left out", () => eOut(e)), "", "flex:2;font-weight:400");
        return e.gone ? box9(tx, row(out)) : s_.h ? box9(tx, hs(r), pm) : box9(tx, hs(r), ...bud((s, p) => end(qf(s_.n / 4) + " h " + nm9(s, p), () => eSet(e, s, p, s_.n)), out));
       };
       if (D) {
        const o_ = r => "dl" === r.kd ? 3 : tm9(r) ? 1 : 2, L = R.map((r, i) => [ o_(r), (tm9(r) || [ 0 ])[0] + (r.e.d0 && r.e.d0 !== D ? 24 : 0), i, r ]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
        R.splice(0, R.length, ...L.map(e => e[3]));
       }
       let d0 = "";
       const cells = R.flatMap(r => {
        const e = r.e, op = s_.op === e.k, g = r.g || {}, q9 = "plan" === r.st || "days" === r.st || "oo" === r.st, dim = q9 || "out" === r.st || "open" === r.st && !r.n, nw = !D && e.day !== d0;
        d0 = e.day;
        const lb = "set" === r.st ? r.nm || nm9(r.sr, r.pid) : "out" === r.st ? "Left out" : "plan" === r.st ? "In plan" : "days" === r.st ? "Several days" : "oo" === r.st ? "OOO" : void 0 !== g.pid ? nm9(g.sr, g.pid) + " ?" : g.sr ? g.sr + " ?" : "Choose", c = "set" === r.st ? r.c || cC(r.sr, r.pid) : g.sr ? cC(g.sr, g.pid) : null, fixh = q9 || e.gone || "tk" === r.kd || "dl" === r.kd || e.wh && "set" !== r.st, sw_ = () => !q9 && "out" !== r.st && !e.gone && ("cl" === r.kd || !r.kd || "tk" === r.kd) ? c === c1T.Abroad ? e6("i", "", {
         css: "justify-self:center;" + mk9(c, 15, 1)
        }) : onS(r, c || P9.s) : e6("span", "", {}), hr_ = () => fixh ? e6("span", "", {
         textContent: e.gone || r.kd ? qf(r.h) : "",
         css: "text-align:center;font-size:14px;color:" + P9.s
        }) : e6("button", "hr9", {
         type: "button",
         textContent: qf("set" === r.st || r.kd ? r.h : eN4(e) / 4),
         css: "position:relative;z-index:1;width:100%;min-height:25px;height:25px;border-radius:8px;text-align:center;font-size:14px;font-weight:" + (dim ? 400 : 600) + ";color:" + (dim ? P9.s : op && s_.h ? P9.ot : P9.t) + ";background:" + (op && s_.h ? P9.o : dim ? "none" : P9.k),
         at: {
          "aria-label": "Hours of " + (e.t || "No title") + ", " + dl(e.day)
         },
         on: {
          click: () => opn(r, g, 1)
         }
        }), tm = D ? tm9(r) : null, pl_ = D ? [ "dl" === r.kd || q9 ? "" : r.of ? eRm(e).slice(0, 30) : r.on && !r.kd && "+" !== e.k[0] ? "online" : "", e.d0 && e.d0 !== e.day ? n32Dt(e.d0) : "", r.f ? "same time as " + r.f.n : "" ].filter(Boolean).join(", ") : "", kids = D ? [ e6("span", "", {
         textContent: tm ? hh9(tm[0]) : e.wh ? "all day" : "",
         css: "text-align:right;white-space:nowrap;font-size:" + (tm ? 14.5 : 12) + "px;color:" + P9.s
        }), "dl" === r.kd ? e6("i", "", {
         css: "justify-self:center;width:0;height:0;border:6px solid transparent;border-top:0;border-bottom:11px solid " + c
        }) : "lg" === r.kd ? e6("i", "", {
         css: "justify-self:center;width:14px;height:14px;border-radius:50%;background:" + c
        }) : sw_(), e6("span", "", {
         css: "min-width:0;overflow-wrap:anywhere;line-height:1.18;padding:4px 0;font-size:15px;color:" + (dim ? P9.s : P9.t)
        }, e6("span", "", {
         textContent: (e.t || "No title").replace(/^▲ /, ""),
         css: "margin-right:7px;" + (dim ? "" : "font-weight:600")
        }), "open" === r.st && !dim ? e6("span", "", {
         textContent: lb,
         css: "display:inline-block;margin-right:7px;padding:0 7px;border-radius:7px;font-size:13px;font-weight:600;line-height:20px;" + (c ? "box-shadow:inset 0 0 0 1.5px " + mix(c, P9.g, .25) : "background:" + P9.k)
        }) : !eN(e.t).split(" ").includes(eN(lb)) && !("open" === r.st && !g.sr) ? e6("span", "", {
         textContent: lb,
         css: "display:inline-block;margin-right:7px;font-size:13px;font-weight:600;color:" + (c && "set" === r.st ? mix(c, P9.t, .4) : P9.s)
        }) : null, pl_ ? e6("span", "", {
         textContent: pl_,
         css: "display:inline-block;max-width:100%;font-size:13px;color:" + P9.s
        }) : null), hr_() ] : [ e6("span", "", {
         textContent: nw ? e.day === now ? "Today" : wd(e.day).slice(0, 2) + " " + n32Dt(e.day) : "",
         css: "font-size:13px;white-space:nowrap;color:" + (e.day === now ? P9.t : P9.s) + (e.day === now ? ";font-weight:600" : "")
        }), e6("span", "", {
         textContent: e.t || "No title",
         css: "display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;line-height:1.14;padding:3px 0;font-size:14.5px;color:" + (dim ? P9.s : P9.t) + (dim ? "" : ";font-weight:600")
        }), sw_(), hr_(), e6("span", "", {
         textContent: lb,
         css: "display:block;box-sizing:border-box;height:25px;line-height:25px;border-radius:8px;padding:0 3px;text-align:center;overflow:hidden;white-space:nowrap;font-size:" + ("days" === r.st ? 12 : 13) + "px;" + ("set" === r.st ? "font-weight:600;color:" + P9.t + ";background:" + mix(c, P9.g, .42) : dim ? "color:" + P9.s : c ? "font-weight:600;color:" + P9.t + ";box-shadow:inset 0 0 0 1.5px " + mix(c, P9.g, .25) : "font-weight:600;color:" + P9.t + ";background:" + P9.k)
        }) ], css = G_9 + "width:100%;min-height:" + (D ? 35 : 33) + "px;height:auto;text-align:left;border-radius:0;" + (nw ? "border-top:1px solid " + mix(P9.t, P9.g, .87) + ";" : "");
        kids.forEach(k => {
         if ("BUTTON" !== k.tagName) k.style.pointerEvents = "none";
        });
        return [ e6("div", "rw9", {
         css: "position:relative;" + css + (op ? "background:" + mix(P9.k, P9.g, .45) + ";margin:0 -6px;padding:0 6px;width:calc(100% + 12px);border-radius:11px 11px 0 0;" : ""),
         at: {
          "data-d": e.day,
          "data-st": r.st + (r.n ? "" : "-")
         }
        }, ...q9 ? [] : [ e6("button", "", {
         type: "button",
         css: "position:absolute;inset:0;width:100%;height:100%;min-height:0;background:none",
         at: {
          "aria-expanded": op && !s_.h ? "true" : "false",
          "aria-label": (e.t || "No title") + ", " + dl(e.day) + ", " + ("open" === r.st ? "not allocated" : lb)
         },
         on: {
          click: () => opn(r, g, 0)
         }
        }) ], ...kids), op ? ed(r) : null ].filter(Boolean);
       });
       const sg = R.filter(r => eTo(r) && void 0 !== r.g.pid && !r.f), op_ = R.filter(eTo).length, bg_ = "position:sticky;z-index:2;background:" + P9.g + ";margin:0 -2px;padding:0 2px;", pl = R.filter(r => "set" === r.st && !r.lg && (!r.kd || "tk" === r.kd || "cl" === r.kd) && (D >= now || "cl" === r.kd)).reduce((v, r) => v + r.h, 0), dn = (LG[D] || []).reduce((v, l) => v + l.q, 0), mv = n => () => {
        const d = n35Dd(D, n);
        s_.day = 6 === n35Wd(d) ? n35Dd(d, n) : d;
        s_.op = null;
        go();
       }, ar = (s, n, l) => b9(s, mv(n), l, "flex:none;width:34px;font-size:19px;background:none"), tt = D ? [ D === now ? "Today" : dl(D), [ dn ? qf(dn) + " h done" : "", pl ? qf(pl) + " h " + (D < now ? "in class" : "planned") : "" ].filter(Boolean).join(", ") || "Nothing yet" ] : [ "Events", op_ ? op_ + " to allocate" : "All allocated" ];
       const dial = () => {
        const X0 = 180, R2 = 176.3, R1 = 151, Y0 = R2 + 7, A = [], an = h => (h - 12) / 12 * Math.PI - Math.PI / 2, xy = (h, q) => [ X0 + q * Math.cos(an(h)), Y0 + q * Math.sin(an(h)) ], pt = (h, q) => xy(h, q).map(v => v.toFixed(2)).join(" "), es = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";"), tx = (x, y, s, z, o) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + z + '" text-anchor="middle" ' + o + ">" + es(s) + "</text>", nw = D === now ? eZ(Date.now()) : -1, E_ = R.map((r, i) => [ tm9(r), r, i ]).filter(([v, r]) => v && ("set" === r.st || "open" === r.st)), h0 = Math.max(0, Math.min(6, ...E_.map(e => Math.floor(e[0][0] + .01)), nw < 0 ? 6 : Math.floor(nw))), h1 = Math.min(24, Math.max(18, ...E_.map(e => Math.ceil(e[0][1] - .01)), Math.ceil(nw + .01))), cp = v => Math.max(h0, Math.min(h1, v)), arc = (a, b, p, q) => {
         const l = b - a > 12 ? 1 : 0;
         return "M" + pt(a, q) + "A" + q + " " + q + " 0 " + l + " 1 " + pt(b, q) + "L" + pt(b, p) + "A" + p + " " + p + " 0 " + l + " 0 " + pt(a, p) + "Z";
        };
        E_.forEach(([v, r, i]) => {
         if (v[0] < h1) A.push({
          r,
          i,
          a: cp(v[0]),
          b: Math.max(cp(v[1]), cp(v[0]) + .15),
          l: 0,
          n: 1
         });
        });
        let G_ = [], en = -1;
        const fin = () => {
         const n = Math.max(0, ...G_.map(e => e.l)) + 1;
         G_.forEach(e => e.n = n);
         G_ = [];
        };
        A.sort((p, q) => p.a - q.a).forEach(e => {
         if (e.a >= en - .01) fin();
         const L = G_.filter(o => o.b > e.a + .01).map(o => o.l);
         while (L.includes(e.l)) e.l++;
         G_.push(e);
         en = Math.max(en, e.b);
        });
        fin();
        const oo = R.some(r => "oo" === r.st), T_ = dn + pl, cu = E_.find(([v]) => nw >= 0 && v[0] <= nw && v[1] > nw), nx = E_.find(([v]) => v[0] > nw), sh = s => {
         s = String(s || "");
         return s.length > 16 ? s.slice(0, 15).trim() + "…" : s;
        }, dp = (h_, a) => h_ ? Math.sin(Math.min(h_, 6) * Math.PI / 12) * a : 0, low = Math.max(dp(h1 - 18, R2), dp(6 - h0, R2)), H = Y0 + Math.max(low + (low ? 4 : 0), dp(h1 - 18, 137) + 10, dp(6 - h0, 137) + 10);
        let s = (oo ? '<defs><pattern id="k9" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="' + P9.k + '"/><rect width="3" height="7" fill="' + mix(P9.t, P9.g, .8) + '"/></pattern></defs>' : "") + '<path d="' + arc(h0, h1, R1, R2) + '" fill="' + (oo ? "url(#k9)" : P9.k) + '"/>';
        A.forEach(e => {
         const r = e.r, g = r.g || {}, c = "set" === r.st ? r.c || cC(r.sr, r.pid) : g.sr ? cC(g.sr, g.pid) : P9.s, w = (R2 - R1) / e.n, q = R2 - e.l * w - (e.l ? .8 : 0), p = R2 - (e.l + 1) * w, op = "open" === r.st, a = e.a + .03, b = Math.max(a + .08, e.b - .03), nm = "set" === r.st ? r.nm || nm9(r.sr, r.pid) : void 0 !== g.pid ? nm9(g.sr, g.pid) : g.sr || "", z = e.n > 1 ? 10 : 12.5, md_ = (a + b) / 2, up = md_ < 6 || md_ > 18, [x, y] = xy(md_, (p + q) / 2 + (e.n > 1 ? 0 : 2) + (up ? .34 * z : .34 * -z)), ro = 15 * (md_ - 12) + (up ? 180 : 0);
         s += '<path data-i="' + e.i + '" d="' + arc(a, b, p, q) + '" fill="' + mix(c, P9.g, op ? .86 : .2) + '"' + (r.of || op || c === c1T.Abroad ? ' stroke="' + (r.of || c === c1T.Abroad ? P9.t : mix(c, P9.g, .25)) + '" stroke-width="1.3"' : "") + ' style="cursor:pointer"/>';
         if (nm && (b - a) / 12 * Math.PI * (p + q) / 2 > nm.length * z * .52 + 4) s += tx(x, y, nm, z, 'font-weight="600" fill="' + P9.t + '" pointer-events="none" transform="rotate(' + ro.toFixed(1) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')"');
        });
        for (let v = 4 * h0; v <= 4 * h1; v++) {
         const h = v / 4, w = v % 4 === 0;
         s += '<path d="M' + pt(h, R1) + "L" + pt(h, R1 + (w ? 5.5 : 2.6)) + '" stroke="' + P9.t + '" stroke-opacity="' + (w ? .7 : .35) + '" stroke-width="' + (w ? 1.4 : .9) + '" pointer-events="none"/>';
         if (w) {
          const b = h % 6 === 0, [x, y] = xy(h, 136);
          s += tx(x, y + (b ? 6.8 : 5), h, b ? 19 : 14, 'fill="' + (b ? P9.t : P9.s) + '"' + (b ? ' font-weight="600"' : ""));
         }
        }
        const sd = nw >= 6 && nw < 18 ? nw < 12 ? 62 : -62 : 0, xm = X0 + sd, su = nw >= 0 ? cu ? [ "now, until " + hh9(cu[0][1]), sh(cu[1].e.t) ] : nx ? [ "next, " + hh9(nx[0][0]), sh(nx[1].e.t) ] : E_.length ? [ "no more events" ] : [] : E_.length ? [ hh9(Math.min(...E_.map(e => e[0][0]))) + " to " + hh9(Math.max(...E_.map(e => e[0][1]))) ] : [];
        s += tx(xm, Y0 - (su.length ? 26 + 17 * su.length : 34), oo && !T_ ? "OOO" : T_ ? qf(T_) + " h" : "Free", 28, 'font-weight="600" fill="' + P9.t + '"');
        su.forEach((v, i) => s += tx(xm, Y0 - 20 - 17 * (su.length - 1 - i), v, 13, 'fill="' + (i ? P9.t : P9.s) + '"'));
        if (nw >= 0) {
         const tl = low > 34 ? 27.7 : 0, ln = "M" + pt(nw + 12, tl) + "L" + pt(nw, R2 + 3);
         s += '<g pointer-events="none"><path d="' + ln + '" stroke="' + P9.g + '" stroke-width="7"/><path d="' + ln + '" stroke="' + P9.t + '" stroke-width="2.7" stroke-linecap="round"/><circle cx="' + X0 + '" cy="' + Y0 + '" r="6.2" fill="' + P9.t + '"/><circle cx="' + X0 + '" cy="' + Y0 + '" r="2.2" fill="' + P9.g + '"/></g>';
        }
        const el = e6("div", "ck9", {
         css: "margin:0 calc(50% - min(50vw,220px)) 6px",
         at: {
          role: "img",
          "aria-label": "The day from " + h0 + " to " + h1 + " hours, Amsterdam time"
         }
        }), m_ = Date.parse(D + "T12:00:00");
        el.innerHTML = '<svg viewBox="0 0 360 ' + H.toFixed(1) + '" style="display:block;width:100%;font-family:inherit;overflow:visible">' + s + "</svg>" + (Math.abs(eZ(m_) - 12) > .01 ? '<p class="ms9" style="margin:0;min-height:0;text-align:center;font-size:12.5px;color:' + P9.s + '">Amsterdam time</p>' : "");
        el.onclick = ev => {
         const k = ev.target.closest && ev.target.closest("[data-i]");
         if (k) {
          const r = R[+k.dataset.i];
          opn(r, r.g || {}, 0);
         }
        };
        return el;
       };
       return [ e6("div", "", {
        css: bg_ + "top:-10px;padding-top:10px;margin-top:-10px"
       }, e6("div", "hd8", {}, e6("b", "", {
        textContent: tt[0],
        css: "white-space:nowrap"
       }), e6("span", "", {
        textContent: tt[1],
        css: "flex:1;min-width:0;margin-left:9px;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:" + P9.s
       }), ...D ? [ ar("‹", -1, "The day before"), ar("›", 1, "The day after") ] : [], b6("Close", "dn8", shut)), R.length && !D ? e6("div", "", {
        css: G_9 + "min-height:22px;font-size:12.5px;color:" + P9.s
       }, e6("span", "", {
        textContent: "Day"
       }), e6("span", "", {
        textContent: "Event"
       }), e6("span", "", {
        css: "display:grid;place-items:center",
        at: {
         role: "img",
         "aria-label": "At the office"
        }
       }, e6("i", "", {
        css: mk9(P9.k, 12, 1)
       })), e6("span", "", {
        textContent: "Hours",
        css: "text-align:center"
       }), e6("span", "", {
        textContent: "Budget",
        css: "text-align:center"
       })) : null), D ? dial() : null, ...R.length || D ? cells : [ e6("p", "ms9", {
        textContent: eI(eCal())
       }) ], D ? "+" === s_.op ? box9((D > now ? "Planned as squares" : "Logged as dots") + " on this day. From which budget?", hs({
        e: {
         q: s_.n
        }
       }), ...bud((s, p) => end((D > now ? "planned " : "") + qf(s_.n / 4) + " h " + nm9(s, p), () => {
        const a = Date.parse(D + "T12:00:00");
        eSet({
         k: "+" + Date.now().toString(36),
         day: D,
         a: D === now ? tnow() : a,
         b: D > now ? a : 0,
         man: 1
        }, s, p, s_.n);
       }), b9("Cancel", () => {
        s_.op = null;
        go();
       }, "", "font-weight:400"))) : row(b9("+ Add hours", () => {
        Object.assign(s_, {
         op: "+",
         h: 0,
         n: 4,
         sr: null,
         pid: void 0
        });
        go();
       }, "", "margin-top:3px"), FX[D] && FX[D].ab ? null : (() => {
        const w = ofc(D), b = b9((w ? "✓ " : "") + "Office", () => end(w ? "not at the office" : "at the office", () => {
         const o = {
          ...ST.ofc || {}
         };
         delete o[D];
         ST.ofc = o;
         if (ofc(D) === w) ST.ofc = {
          ...o,
          [D]: w ? 0 : 1
         };
        }), "At the office that day", "margin-top:3px;flex:none;width:104px;" + (w ? "background:" + mix(P9.t, P9.g, .72) : "font-weight:400"));
        b.setAttribute("aria-pressed", w ? "true" : "false");
        return b;
       })()) : null, D && D <= now && "+" !== s_.op ? e6("div", "", {
        css: "display:flex;gap:4px;margin:7px 0 2px;align-items:center",
        at: {
         role: "group",
         "aria-label": "Log on a task"
        }
       }, ...[ [ "Priority", "Priority" ], ...V.sk.CN.map(c => [ c.n, c.cat ]) ].map(([n, cat]) => b9(n, () => {
        shut();
        V.td.cd = D === now ? null : D;
        draw();
        (V.lst || pop)(cat);
       }, "Tasks of " + n, "flex:1 1 auto;padding:0 1px;font-size:12.6px;background:" + mix("Priority" === cat ? c1T.Priority : gC(cat), P9.g, .62)))) : null, sg.length ? e6("div", "", {
        css: bg_ + "bottom:-16px;padding:7px 2px 14px;margin-bottom:-16px"
       }, b9(1 === sg.length ? "Allocate the one suggested" : "Allocate the " + sg.length + " suggested", () => end(sg.length + (1 === sg.length ? " event" : " events"), () => sg.forEach(r => eSet(r.e, r.g.sr, r.g.pid, eN4(r.e)))), "", "width:100%;min-height:38px;font-size:15px;" + on)) : null ].filter(Boolean);
      }, eT9 = d => {
       const s_ = {
        op: null,
        h: 0,
        day: d || null
       };
       n22Sheet(d ? "Day" : "Events", (go, shut) => {
        V.evg = go;
        return V.sk.ePn(s_, go, shut);
       });
       if (d) {
        const el = document.getElementById("ls9");
        if (el) Object.assign(el.style, {
         width: "min(100vw,440px)",
         maxWidth: "100vw",
         borderLeft: "0",
         borderRight: "0"
        });
        return;
       }
       const el = document.getElementById("ls9"), A = [ ...el.querySelectorAll(".rw9") ], x = A.find(x => "open" === x.dataset.st) || A.find(x => x.dataset.d >= now), y = A.find(x => x.dataset.d >= now), z = x && y ? x.offsetTop < y.offsetTop ? x : y : x || y;
       if (z) el.scrollTop = Math.max(0, z.offsetTop - 62);
      }, aO = (() => {
       let M = null;
       return () => {
        if (M) return M;
        const o = {};
        for (const d in FX) if (FX[d].of) o[d] = 1;
        for (const d in PB) if (PB[d].some(x => x.of)) o[d] = 1;
        for (const k in ST.evp || {}) {
         const v = nzC(ST.evp[k]);
         if (ofV(k, v)) o[v.d] = 1;
        }
        return M = o;
       };
      })(), ofc = d => {
       const v = (ST.ofc || {})[d];
       return void 0 === v ? !!aO()[d] : !!v;
      }, clr9 = () => {
       const a = n35Dd(now, -6), in9 = d => "string" === typeof d && d >= a && d <= now, h_ = Object.keys(LG).filter(in9).reduce((v, d) => v + LG[d].reduce((s, l) => s + l.q, 0), 0), W_ = (ST.win || []).filter(w => in9(w.d)), O_ = (ST.pr || []).filter(e => in9(e.dn) && !e.cal);
       return {
        h: h_,
        n: W_.length + O_.length,
        go: () => {
         const bk = JSON.stringify(S.bk), st = JSON.stringify(MXp.map(k => void 0 === ST[k] ? null : ST[k]));
         change(() => {
          S.bk = S.bk.filter(b => !("m" === String(b.id)[0] && b.qs && !b.fix && in9(b.d)));
         });
         for (const d in ST.prl || {}) if (in9(d)) delete ST.prl[d];
         {
          const E_ = Object.entries(ST.evp || {}).filter(([k, v]) => v.lg && in9(v.d));
          if (E_.length) {
           ST.evp = {
            ...ST.evp
           };
           E_.forEach(([k]) => delete ST.evp[k]);
           ST.evx = {
            ...ST.evx || {},
            ...Object.fromEntries(E_.map(([k, v]) => [ k, v.d ]))
           };
          }
          const C_ = (ST.pr || []).filter(e => e.cal && in9(e.dn));
          if (C_.length) {
           ST.evx = {
            ...ST.evx || {},
            ...Object.fromEntries(C_.map(e => [ e.ev, e.dn ]))
           };
           ST.pr = ST.pr.filter(e => !C_.includes(e));
          }
         }
         ST.pr = (ST.pr || []).map(e => {
          if (!in9(e.dn)) return e;
          const {dn, ...o} = e;
          return o;
         });
         ST.win = (ST.win || []).filter(w => !in9(w.d));
         W_.forEach(w => {
          const z = (ST.cx || {})[w.id];
          if (!z) return;
          const P_ = V.sk.PR.find(p => p.a.o.id === w.id);
          z.d = {
           ...z.d
          };
          delete z.d[w.g];
          (P_ ? P_.S : []).filter(s => s.g === w.g || s.g0 === w.g).forEach(s => delete z.d[s.g0]);
         });
         for (const id in ST.cx || {}) {
          const z = ST.cx[id], p = S.p.find(p => p.id === id);
          if (!p || !z.s || z.s < a) continue;
          ST.cx[id] = {
           ...z,
           s: a,
           o: n6E(p).reduce((v, e) => v + (e.d >= a && e.q > 0 ? e.q : 0), 0)
          };
          const t = (ST.te || {})[id];
          if (t && (t.pu || t.fr) && !S.bk.some(b => b.p === id && "m" === String(b.id)[0])) ST.te[id] = {
           ...t,
           pu: {},
           fr: []
          };
         }
         n22U("clear 7 days", () => {
          change(() => {
           S.bk = JSON.parse(bk);
          });
          JSON.parse(st).forEach((v, i) => {
           if (null === v) delete ST[MXp[i]]; else ST[MXp[i]] = v;
          });
          keepS();
         });
         keepS();
        }
       };
      }, uC = () => {
       try {
        return JSON.parse(localStorage.getItem("two-scr")) || V.uC || {};
       } catch (e) {
        return V.uC || {};
       }
      }, uCs = o => {
       V.uC = {
        ...uC(),
        ..."u" in o ? {} : {
         v: Date.now()
        },
        ...o
       };
       try {
        localStorage.setItem("two-scr", JSON.stringify(V.uC));
       } catch (e) {}
       if (!("u" in o)) uTo();
      }, uTo = () => {
       const A = window.Android, c = uC();
       try {
        if (A && A.useSet) A.useSet(JSON.stringify({
         lim: c.lim || 2,
         off: c.off || {},
         since: uSi(),
         v: c.v || 1
        }));
       } catch (e) {}
      }, uD0 = {
       "com.netflix.mediaclient": "Netflix",
       "com.google.android.apps.maps": "Google Maps",
       "com.google.android.projection.gearhead": "Android Auto"
      }, amM = d => {
       const z = Date.parse(d + "T00:00:00Z");
       return [ z - 72e5, z - 36e5 ].find(v => eD(v) === d && "0:00" === eT(v)) ?? z - 36e5;
      }, uMo = () => {
       const d = eD(Date.now()), a = n35Dd(d, -n35Wd(d));
       return Array.from({
        length: 8
       }, (_, i) => amM(n35Dd(a, i)));
      }, uZ = V.uZ = 179882538e4, uSi = () => Math.max(uZ, uC().since || uZ), uFi = () => uSi() === uZ && uMo()[0] <= uZ ? 4543 : 0, uWk = () => {
       const B = uMo(), s = Math.max(B[0], uSi());
       return [ s, ...B.filter(b => b > s) ];
      }, uP = () => {
       const B = uMo(), t = Date.now(), i = Math.max(0, Math.min(6, B.findIndex(b => t < b) - 1));
       return i + (t - B[i]) / (B[i + 1] - B[i]);
      }, uSt = () => {
       const A = window.Android;
       try {
        return !A || !A.ver ? "" : A.ver() < 13 || !A.useState ? "old" : A.useState();
       } catch (e) {
        return "";
       }
      }, uAsk = f => {
       if ("ok" !== uSt()) return;
       const t = Date.now();
       if (!f && V.uT && t - V.uT < 3e4 && t >= V.uT) return;
       V.uT = t;
       Android.useAsk(uWk().join());
      }, uF = s => {
       const m = Math.floor(s / 60 + 1e-6);
       return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
      }, use9 = () => {
       const c = uC(), u = c.u && c.u.w >= uMo()[0] && c.u.s === uSi() ? c.u : null, lim = c.lim || 2, off = c.off || {}, A = (u ? u.apps : []).filter(a => !a.h).map(a => ({
        ...a,
        x: a.p in off ? !!off[a.p] : a.p in uD0
       })).sort((a, b) => b.s - a.s), s = (u && u.n ? 0 : uFi()) + A.reduce((v, a) => v + (a.x ? 0 : a.s), 0);
       return {
        u,
        lim,
        A,
        s,
        f: Math.min(1, s / (3600 * lim)),
        full: s >= 3600 * lim - .5
       };
      }, popU = () => {
       const st = uSt();
       V.uR = 0;
       if ("ok" === st) uAsk(1);
       n22Sheet("Screen time", (go, shut) => {
        V.ugo = go;
        uAsk();
        const st = uSt(), o = use9(), p = (s, c) => e6("p", "ms9", {
         textContent: s,
         css: "margin:0 0 6px;" + (c || "")
        }), bt = (s, fn, k, c) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "min-height:36px;height:36px;border-radius:10px;font-weight:600;font-size:15px;padding:0 12px;color:" + (k ? P9.ot : P9.t) + ";background:" + (k ? P9.o : P9.k) + ";" + (c || ""),
         on: {
          click: fn
         }
        }), hd = e6("div", "hd8", {}, e6("b", "", {
         textContent: "Screen time"
        }), "ok" === st ? e6("span", "", {
         textContent: uF(o.s) + " of " + qf(o.lim) + " h this week"
        }) : null, b6("Close", "dn8", () => {
         V.ugo = null;
         shut();
        }));
        if ("old" === st) return [ hd, p("The app on this phone cannot count screen time yet. Install version 1.3 over it; your plan stays.") ];
        if ("ok" !== st) return [ hd, p("Allow it in One Hand 24, under Screen time, and it shows here too. Without One Hand 24, allow it for this app: tap the button, choose Two months in the list and turn it on. What is counted stays on this phone."), bt("Open the list", () => Android.useOpen(false), 1, "width:100%"), e6("h3", "", {
         textContent: "If Android refuses",
         css: "margin-top:12px"
        }), p("Some phones first call it a restricted setting. Then open App info, tap the three dots at the top and choose Allow restricted settings. After that the list works."), bt("App info", () => Android.useOpen(true), 0, "width:100%") ];
        const set = v => {
         uCs({
          lim: v
         });
         draw();
         go();
        }, d = o.lim >= 4 ? 1 : .5, dn = o.lim > 4 ? 1 : .5, flip = a => {
         const c = uC(), f = {
          ...c.off || {}
         };
         f[a.p] = a.x ? 0 : 1;
         uCs({
          off: f
         });
         draw();
         go();
        }, row = a => e6("div", "", {
         css: "display:grid;grid-template-columns:minmax(0,1fr) 46px 84px;gap:8px;align-items:center;min-height:40px;border-top:1px solid " + P9.l
        }, e6("span", "", {
         textContent: a.n,
         css: "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15.5px;color:" + P9.t
        }), e6("span", "", {
         textContent: uF(a.s),
         css: "text-align:right;font-size:15px;color:" + P9.s
        }), bt(a.x ? "Count" : "Leave out", () => flip(a), 0, "height:32px;min-height:32px;font-size:13.5px;padding:0;")), C = o.A.filter(a => !a.x), big = C.filter(a => a.s >= 60), sm = C.filter(a => a.s < 60), X_ = o.A.filter(a => a.x), nv = Object.keys(uD0).slice(0, 2).filter(k => !o.A.some(a => a.p === k) && !(k in (uC().off || {}))).map(k => ({
         p: k,
         n: uD0[k],
         s: 0,
         x: 1
        }));
        return [ hd, e6("div", "", {
         css: "height:10px;border-radius:5px;overflow:hidden;background:" + P9.k
        }, e6("div", "", {
         css: "height:100%;border-radius:5px;width:" + (100 * o.f).toFixed(1) + "%;background:" + (o.full ? P9.o : P9.s)
        })), e6("div", "", {
         css: "display:flex;gap:3px;margin-top:4px"
        }, ...[ 0, 1, 2, 3, 4, 5, 6 ].map(i => e6("div", "", {
         css: "flex:1;height:4px;border-radius:2px;overflow:hidden;background:" + (i > 4 ? "rgba(96,152,212,.34)" : P9.k)
        }, e6("div", "", {
         css: "height:100%;width:" + (100 * Math.max(0, Math.min(1, uP() - i))).toFixed(1) + "%;background:" + (i > 4 ? "#5b93cf" : P9.s)
        })))), e6("div", "", {
         css: "display:flex;gap:8px;align-items:center;margin:10px 0 4px"
        }, e6("b", "", {
         textContent: "Limit for a week",
         css: "flex:1;font-size:15.5px;color:" + P9.t
        }), bt("−", () => set(Math.max(.5, o.lim - dn)), 0, "width:40px;padding:0;"), e6("b", "", {
         textContent: qf(o.lim) + " h",
         css: "min-width:48px;text-align:center;font-size:16px;color:" + P9.t,
         at: {
          "aria-live": "polite"
         }
        }), bt("+", () => set(Math.min(60, o.lim + d)), 0, "width:40px;padding:0;")), e6("h3", "", {
         textContent: "Counts",
         css: "margin-top:10px"
        }), ...big.length ? big.map(row) : [ p(o.u ? "Nothing yet this week." : "Counting…") ], sm.length ? p((big.length ? "And " : "") + sm.length + (1 === sm.length ? " app" : " apps") + " of less than a minute.", "margin-top:6px") : null, e6("h3", "", {
         textContent: "Does not count",
         css: "margin-top:12px"
        }), ...[ ...X_, ...nv ].map(row), p((uSi() > uMo()[0] ? "Counted since " + wd(eD(uSi())) + " " + n32Dt(eD(uSi())) + ", " + eT(uSi()) + ". " + (uFi() ? "The " + uF(uFi()) + " before that was filled in. " : "") : "") + "It starts again on Monday. What you use stays on this phone.", "margin-top:8px"), V.uR ? e6("div", "", {
         css: "display:flex;gap:8px"
        }, bt("Set to 0:00", () => {
         V.uR = 0;
         const t = Date.now();
         uCs({
          since: t
         });
         uCs({
          u: {
           w: uMo()[0],
           s: t,
           at: t,
           apps: []
          }
         });
         draw();
         go();
         setTimeout(() => uAsk(1), 900);
        }, 1, "flex:1"), bt("Keep", () => {
         V.uR = 0;
         go();
        }, 0, "flex:1")) : bt("Start again from now", () => {
         V.uR = 1;
         go();
        }, 0, "width:100%") ].filter(Boolean);
       });
      }, set9 = () => {
       let pa = null, cl_ = 0;
       n22Sheet("Settings", (go, shut) => {
        const chip = (s, v) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "flex:1;min-height:36px;height:36px;border-radius:10px;font-weight:600;font-size:15.5px;color:" + ((ST.th || "") === v ? P9.ot : P9.t) + ";background:" + ((ST.th || "") === v ? P9.o : P9.k),
         at: {
          "aria-pressed": (ST.th || "") === v ? "true" : "false"
         },
         on: {
          click: () => {
           if (v) ST.th = v; else delete ST.th;
           keepS();
           shut();
           draw();
           set9();
          }
         }
        }), bt9 = (s, fn, on) => e6("button", "", {
         type: "button",
         textContent: s,
         css: "flex:1;min-height:36px;height:36px;border-radius:10px;font-weight:600;font-size:15.5px;color:" + (on ? P9.ot : P9.t) + ";background:" + (on ? P9.o : P9.k),
         on: {
          click: fn
         }
        }), row = (...a) => e6("div", "", {
         css: "display:flex;gap:6px;margin:5px 0"
        }, ...a), msg = e6("p", "ms9", {
         textContent: "",
         at: {
          role: "status"
         }
        }), ta = () => {
         const a = e6("textarea", "nt34", {
          value: pa || "",
          rows: 4,
          placeholder: "Paste the copied text here",
          at: {
           "aria-label": "Copied data"
          }
         });
         a.oninput = () => pa = a.value;
         return a;
        };
        return [ e6("div", "hd8", {}, e6("b", "", {
         textContent: "Settings"
        }), b6("Close", "dn8", shut)), e6("h3", "", {
         textContent: "Light or dark"
        }), row(chip("Automatic", ""), chip("Light", "light"), chip("Dark", "dark")), ...(() => {
         const c = clr9(), n = c.n ? c.n + (1 === c.n ? " finished task" : " finished tasks") : "", s = [ c.h ? qf(c.h) + " h done" : "", n ].filter(Boolean).join(" and ");
         return [ e6("h3", "", {
          textContent: "Hours of the past 7 days",
          css: "margin-top:10px"
         }), e6("p", "ms9", {
          textContent: !s ? "Nothing was logged." : cl_ ? "This removes " + (c.h ? qf(c.h) + " h" : "no hours") + (n ? " and opens " + n + " again" : "") + ". Your tasks, dates and plans stay." : s.charAt(0).toUpperCase() + s.slice(1) + ".",
          css: "margin:0 0 4px"
         }), !s ? null : cl_ ? row(bt9("Clear", () => {
          const v = c.h;
          c.go();
          shut();
          say((v ? qf(v) + " h" : n) + " cleared. The arrow at the top brings it back.");
         }, 1), bt9("Keep", () => {
          cl_ = 0;
          go();
         })) : row(bt9("Clear the past 7 days", () => {
          cl_ = 1;
          go();
         })) ];
        })(), ...(() => {
         const s = eSt();
         if (!s) return [];
         const H = e6("h3", "", {
          textContent: "Calendar",
          css: "margin-top:10px"
         }), p = t => e6("p", "ms9", {
          textContent: t,
          css: "margin:0 0 4px"
         });
         if ("ask" === s) return [ H, p("Sync events, in the top line, lists your meetings so that their hours can come from a budget. The titles stay on this phone."), row(bt9("Allow", () => {
          eCs({
           no: 0
          });
          Android.calAsk();
          shut();
         })) ];
         const L = eCal();
         return [ H, p(L.length ? "Sync events, in the top line, lists what is in the ticked calendars. The titles stay on this phone." : "There is no calendar on this phone."), ...L.map(k => row(e6("button", "", {
          type: "button",
          textContent: (k.on ? "✓  " : "") + k.n + (k.o && k.o !== k.n && !/group\.calendar/.test(k.o) ? ", " + k.o : ""),
          css: "flex:1;min-width:0;min-height:36px;height:auto;padding:4px 10px;text-align:left;border-radius:10px;font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;color:" + (k.on ? P9.ot : P9.t) + ";background:" + (k.on ? P9.o : P9.k),
          at: {
           "aria-pressed": k.on ? "true" : "false"
          },
          on: {
           click: () => {
            eCs({
             on: L.filter(e => e.i === k.i ? !k.on : e.on).map(e => e.i)
            });
            V.eQ = null;
            draw();
            go();
           }
          }
         }))), L.length ? p(eI(L)) : null ].filter(Boolean);
        })(), ...window.SY9 ? SY9.box({
         e6,
         row,
         bt9,
         go,
         P9
        }) : [ e6("h3", "", {
         textContent: "Your data",
         css: "margin-top:10px"
        }), e6("p", "ms9", {
         textContent: "Everything you logged and changed, as text. Copy it on one device and paste it on the other.",
         css: "margin:0 0 4px"
        }), row(bt9("Copy", () => {
         const s = dump9(), ok = () => msg.textContent = "Copied. Now paste it on the other device.", no = () => {
          const a = e6("textarea", "nt34", {
           value: s,
           rows: 4,
           at: {
            "aria-label": "Your data"
           }
          });
          msg.replaceChildren("Copy this text yourself:", a);
          a.focus();
          a.select();
         };
         if (window.Android && Android.copy) {
          Android.copy(s);
          return ok();
         }
         const old = () => {
          const a = e6("textarea", "", {
           value: s
          });
          a.style.cssText = "position:fixed;top:0;left:0;opacity:0";
          document.getElementById("ls9").append(a);
          a.select();
          let r = 0;
          try {
           r = document.execCommand("copy");
          } catch (e) {}
          a.remove();
          r ? ok() : no();
         };
         try {
          navigator.clipboard.writeText(s).then(ok, old);
         } catch (e) {
          old();
         }
        }), bt9("Paste", () => {
         pa = window.Android && Android.paste ? Android.paste() : "";
         go();
        }, null !== pa)), null !== pa ? ta() : null, null !== pa ? row(bt9("Replace the data on this device", () => {
         const m = load9(pa);
         if (m) msg.textContent = m;
        }, 1)) : null, row(bt9("Older versions", () => {
         V.old9 = 1;
         shut();
        })) ], msg ];
       });
      }, popR = () => n22Sheet("Ready for you", (go, shut) => [ e6("div", "hd8", {}, e6("b", "", {
       textContent: "Ready for you"
      }), b6("Close", "dn8", shut)), ...E.IT.filter(i => !i.wk && "done" === n34K(n34Run(i.id, i.g0))).map(i => e6("div", "", {
       css: "display:flex;margin:8px 0"
      }, bt(i.c, 0, [ sp_(i.n, "font-weight:600;font-size:17px"), sp_("", ""), sp_(i.g, "font-size:14.5px;color:" + P9.s) ], () => {
       shut();
       n30Card(i.C.k);
      }, i.n + ": read what Claude did"))) ]), tapS = k => say("Sprint " + (k + 1) + ", " + n32Dt(sA(k)) + " to " + n32Dt(sZ(k)) + ": " + (BH(k) ? BH(k) + " h fixed" : "all free") + (k > ci ? ", theme still open" : "")), hd = (o = {}) => {
       const z1 = big ? 31 : 24;
       t(qf(LT), L + 3, Y0 + (big ? 17 : 13), z1, Wt, 600);
       t("h left", L + 9 + mW(qf(LT), z1, 600), Y0 + (big ? 20 : 15.5), big ? 17 : 14, ink(.2), 400);
       if (!o.nr) {
        t(o.r || "Sprint " + (ci + 1) + " of " + NS, L + W - 2, Y0 + (big ? 10 : 8), big ? 14 : 12, ink(.15), 600, "right");
        t(o.r2 || DL + (1 === DL ? " day" : " days") + " left", L + W - 2, Y0 + (big ? 27 : 21.5), big ? 13 : 11.5, ink(.4), 400, "right");
       }
       return Y0 + (big ? 41 : 32);
      }, keys = (Y, hh, o = {}) => CN.forEach((c, i) => {
       const kw = W / 4, a = L + i * kw + 1.5, ww = kw - 3;
       X.save();
       X.beginPath();
       X.roundRect(a, Y, ww, hh, 10);
       X.clip();
       box(a, Y, ww, hh, m(c.c, .86), 0);
       box(a, Y, ww * Math.min(1, c.left / Math.max(.1, c.tot)), hh, m(c.c, .66), 0);
       X.restore();
       t(c.n, a + 8, Y + .29 * hh, big ? 13.5 : 12, m(c.c, .1), 600);
       const zz = big ? 23 : 19, s = qf(c.left);
       t(s, a + 8, Y + .68 * hh, zz, Wt, 600);
       fT(c.wk ? "h a week" : "h", a + 11 + mW(s, zz, 600), Y + .72 * hh, big ? 12.5 : 11, ink(.2), 400, ww - 15 - mW(s, zz, 600));
       Zn(L + i * kw, Y - 2, kw, hh + 4, () => pop(c.cat), "c" + i);
      }), thl = (Y, o = {}) => {
       const hh = o.h || (big ? 44 : 35), r = th.h ? qf(th.dn) + " of " + th.h + " h" : "", zr = big ? 14 : 12;
       X.save();
       X.beginPath();
       X.roundRect(L, Y, W, hh, 11);
       X.clip();
       box(L, Y, W, hh, m(th.c, .82), 0);
       if (th.h) box(L, Y, W * th.dn / th.h, hh, m(th.c, .52), 0);
       X.restore();
       const z1 = big ? 20 : 16.5, nw = mW(th.n, z1, 600);
       t(th.n, L + 11, Y + hh / 2, z1, Wt, 600);
       fT(th.goal, L + 21 + nw, Y + hh / 2 + .5, big ? 15 : 12.5, ink(.08), 400, W - nw - 38 - mW(r, zr, 600));
       if (r) t(r, L + W - 10, Y + hh / 2 + .5, zr, Wt, 600, "right");
       Zn(L, Y, W, hh, popT, "theme");
       return Y + hh + (big ? 9 : 6);
      }, cell = (d, a, b, cw, ch, o = {}) => {
       const g = 1.2, me = d === now, e = FX[d], zz = o.z || (big ? 13 : 11);
       box(a + g, b + g, cw - 2 * g, ch - 2 * g, me ? ink(.76) : we(d) || brk(d) ? ink(.965) : ink(.925), o.r ?? 7);
       if (d === dOn() && !me) box(a + g, b + g, cw - 2 * g, ch - 2 * g, ink(.84), o.r ?? 7);
       if (!o.nl) {
        const s = 1 === md(d) || o.mo ? n32Dt(d) : "" + md(d);
        fT(s, a + 6, b + .95 * zz, zz, me ? Wt : ink(d < now ? .6 : .3), me || 1 === md(d) ? 600 : 400, cw - 9);
        if (e && !o.nn) {
         const lw = mW(s, zz, 600);
         if (cw - lw - 14 > 14) fT(e.n, a + cw - 4, b + .98 * zz, .8 * zz, m(e.c, .05), 600, cw - lw - 13, "right");
        }
       }
       Zn(a, b, cw, ch, () => popD(d), "d" + d);
      }, stack = (d, a, b, cw, ch, c, p, o = {}) => {
       const T = toks(d);
       T.forEach((k, i) => {
        const r = Math.floor(i / c), n = Math.min(c, T.length - r * c);
        unit(k, a + cw / 2 + (i % c - (o.lf ? c : n) / 2 + .5) * p, b + ch - (r + .5) * p - (o.pb ?? 3), .45 * p);
       });
      }, strip = (Y, hh, so, go, ns = 1) => {
       const cw = W / NS, on = k => null != so && k >= so && k < so + ns;
       for (let k = 0; k < NS; k++) {
        const id = thI(k), p = id && RP.find(p => p.a.o.id === id), cl = BH(k), a = L + k * cw + 1, me = k === ci;
        box(a, Y, cw - 2, hh, p ? m(p.c, me ? .4 : .65) : ink(k < ci ? .96 : .9), 6);
        if (cl && !p) {
         const f = Math.min(1, cl / 80);
         box(a, Y + hh * (1 - f), cw - 2, hh * f, m(CN[1].c, .6), 6);
        } else if (cl) box(a + (cw - 2) / 2 - 2.5, Y + hh - 5.5, 5, 3, CN[1].c, 1);
        t(k + 1, a + (cw - 2) / 2, Y + hh / 2, big ? 12.5 : 11, me || on(k) ? Wt : ink(.35), me || on(k) ? 600 : 400, "center");
        if (on(k)) box(a + (ns > 1 && k > so ? -1.5 : 5), Y + hh + 2, cw - (ns > 1 ? k > so && k < so + ns - 1 ? -1 : 5.5 : 12), 2, Wt, 1);
        Zn(a - 1, Y - 3, cw, hh + 7, () => go ? go(k) : tapS(k), "s" + k);
       }
      }, line = (pt, r, o = {}) => {
       let n = 0;
       th.S.forEach(s => {
        const n0 = n;
        n += s.h;
        dots(s, k => pt(n0 + k), r, {
         nz: 1,
         nd: 1,
         ...o
        });
       });
      }, hourAt = ms => {
       const d = amW(ms);
       return d.getHours() + d.getMinutes() / 60;
      }, isoL = ms => {
       const d = amW(ms), p = v => String(v).padStart(2, "0");
       return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
      }, pos = d => {
       const L_ = LG[d] || [], o = [];
       let e = 99;
       const tm = L_.filter(l => isoL(l.at) === d);
       [ ...tm ].reverse().forEach(l => {
        const b = Math.min(e, hourAt(l.at)), a = Math.max(0, b - l.q);
        o.push({
         l,
         a,
         b: a + l.q
        });
        e = a;
       });
       let u = 9;
       L_.filter(l => !tm.includes(l)).forEach(l => {
        o.push({
         l,
         a: u,
         b: u + l.q
        });
        u += l.q;
       });
       return o;
      }, rng = D => {
       let a = 8, b = 20;
       D.forEach(d => {
        pos(d).forEach(p => {
         a = Math.min(a, Math.floor(p.a));
         b = Math.max(b, Math.ceil(p.b));
        });
        if (d === now) {
         const v = hourAt(tnow());
         a = Math.min(a, Math.floor(v));
         b = Math.max(b, Math.ceil(v));
        }
       });
       return [ a, Math.min(24, b) ];
      }, clk = (d, a, cw, ya, yb, R, o = {}) => {
       const u = (yb - ya) / (R[1] - R[0]), e = FX[d], zz = o.z || 11;
       if (e) {
        const b = ya + (e.a - R[0]) * u;
        box(a + 1, b + .5, cw - 2, (e.b - e.a) * u - 1, m(e.c, d < now ? .2 : .55), 4);
        fT(e.n, a + cw / 2, b + .95 * zz, zz, Wt, 600, cw - 3, "center");
        if (!e.fly) t(e.h + " h", a + cw / 2, b + 2.15 * zz, Math.min(zz, (cw - 2) / mW("9 h", 1, 400)), ink(.05), 400, "center");
       }
       pos(d).forEach(({l, a: s, b: f}) => {
        const b = ya + (s - R[0]) * u, hh = (f - s) * u;
        box(a + 1, b + .4, cw - 2, Math.max(2.5, hh - .8), l.c, Math.min(4, hh / 3));
        if (hh >= 9) fT(l.n + (cw > 60 ? " " + qf(l.q) + " h" : ""), a + cw / 2, b + Math.min(hh / 2, .9 * zz), Math.min(zz, .85 * hh), "#111318", 600, cw - 4, "center");
       });
       if (d === now) {
        const v = ya + (hourAt(tnow()) - R[0]) * u;
        box(a - 1, v - .8, cw + 2, 1.6, Wt, 0);
        disc(a - 1, v, 2.6, Wt);
       }
      };
      const nmT2 = s => s.g === s.g0 && SHT[s.g] || s.g, hm_ = v => Math.floor(v) + (v % 1 ? ":" + String(Math.round(v % 1 * 60)).padStart(2, "0") : ""), wr_ = (s, zz, ww) => H.wr(s, zz, ww, 400), IT_ = c => E.IT.filter(i => i.wk && i.cat === c);
      const fd_ = D14(ci).filter(d => !we(d) && !FX[d] && !brk(d)).length / 10;
      CN.forEach(c => {
       c.sb = c.wk ? Math.round(c.w2) : "Research" === c.cat ? th.h : Math.round(c.w2 * fd_);
       if ("Research" === c.cat) c.ss = th.dn;
       c.sl = Math.max(0, c.sb - c.ss);
      });
      const SB = Math.max(1, CN.reduce((v, c) => v + c.sb, 0)), SL = CN.reduce((v, c) => v + c.sl, 0);
      V.sk = {
       CN,
       IT: E.IT,
       PR,
       LG,
       th,
       RP,
       PL_,
       PH,
       X9,
       HOT,
       HH,
       PB,
       FX,
       DU,
       cnt9,
       eAll,
       eL9,
       eSt,
       ePn,
       pC,
       ofc
      };
      f({
       ...o,
       ...K,
       L,
       W,
       Y0,
       S0,
       NS,
       sA,
       sZ,
       sI,
       ci,
       D14,
       wd,
       md,
       dl,
       brk,
       we,
       FX,
       fxS,
       BH,
       LG,
       spent,
       CN,
       LT,
       SB,
       SL,
       DL,
       FD,
       RP,
       mkT,
       thI,
       th,
       Zn,
       fT,
       toks,
       tkG,
       unit,
       pop,
       popT,
       popD,
       setT,
       tapS,
       hd,
       keys,
       thl,
       cell,
       stack,
       strip,
       line,
       hourAt,
       pos,
       rng,
       clk,
       uSt,
       uAsk,
       uF,
       use9,
       popU,
       uC,
       uCs,
       uTo,
       uSi,
       uP,
       uWk,
       isoL,
       nmT2,
       hm_,
       wr_,
       IT_,
       AD,
       DU,
       PL_,
       PH,
       AH,
       popP,
       popR,
       set9,
       dws,
       add,
       edT,
       delT,
       PB,
       cnt9,
       X9,
       HOT,
       HH,
       lst,
       pl9,
       eSt,
       eL9,
       eT9,
       SRC,
       gC,
       dOn_: dOn,
       stack2_: (d, a, b, cw, ch, f) => {
        const T = toks(d), R = Math.ceil(T.length / f.c);
        T.forEach((k, i) => unit(k, a + (i % f.c + .5) * f.p, b + ch / 2 + (Math.floor(i / f.c) - (R - 1) / 2) * f.p, .45 * f.p));
       }
      });
     }), PRI = (nw, vr = 1, st = "tree", lv = 0) => SP(({x, y, w, h, m, Wt, ink, t, now, sA, wd, md, brk, FX, LG, CN, LT, th, Zn, fT, tkG, unit, pop, popD, PR, dots, nmT2, wr_, AD, DU, PL_, PH, AH, popP, popR, set9, dws, add, edT, delT, PB, cnt9, X9, HOT, HH, lst, pl9, eSt, eL9, eT9, uSt, uAsk, uF, use9, popU, uC, uCs, uTo, uSi, uP, uWk}) => {
      V.sk.pri = 1;
      V.lv = lv;
      V.lst = lv ? lst : null;
      if (V.l9 && !document.querySelector("#ls9[data-l9]")) V.l9 = null;
      V.delT = (id, g) => {
       delT(id, g);
       say("Deleted: " + g);
      };
      const S9 = V.pg5 && V.pg5.k === V.k ? V.pg5 : V.pg5 = {
       k: V.k,
       pg: V.k ? st : ST.p9 || st
      }, goP = (pg, o = {}) => {
       Object.assign(S9, {
        pg
       }, o);
       if (!V.k) {
        ST.p9 = "cal" === pg ? "cal" : "tree";
        keepS();
       }
       V.di = "";
       V.dS = "";
       draw();
      }, cal = !!lv || "cal" === S9.pg;
      const T9 = V.tn || {}, c9 = T9.cf || (c => c), nc9 = T9.nm ? c => mix(c, T9.nm[0], T9.nm[1]) : c => m(c, .05), us = cal && !V.yr ? uSt() : "";
      const so = Math.max(0, Math.floor(n32Dn(now, K9.year.from) / 14)), x0 = 6, WW = 348, yt = y - 2, th_ = 20, yb = y + h - (us ? 27 : 0), hi = Math.min(70, Math.max(59, .092 * h)), yk = yb - hi;
      const LF = p => p.h - p.dn, OP = p => p.S.filter(s => !s.done), G9 = CN.filter(c => !c.wk).map(c => ({
       c,
       P: PR.filter(p => p.cat === c.cat && p.cur)
      })).filter(g => g.P.length), A9 = G9.flatMap(g => g.P), it9 = p => V.sk.IT.find(i => i.id === p.a.o.id && !i.wk), card9 = (p, s) => n34Open(p.a.o.id, s.g0), T8 = T9.day || ink(.925), cl = (c, a) => m(c9(c), a), hrs = (s, xr, Y, pt) => dots({
       ...s,
       c: c9(s.c),
       pd: null
      }, k => [ xr - (s.h - k - .5) * pt, Y ], .43 * pt, {
       nz: 1,
       nd: 1,
       lo: .6
      }), elb = (a, y0_, b, y1_, c, lw = 1.6) => {
       const r_ = Math.min(7, Math.abs(b - a), Math.abs(y1_ - y0_));
       X.beginPath();
       X.moveTo(a, y0_);
       X.lineTo(a, y1_ - r_);
       X.quadraticCurveTo(a, y1_, a + r_, y1_);
       X.lineTo(b, y1_);
       X.strokeStyle = c;
       X.lineWidth = lw;
       X.lineCap = "round";
       X.stroke();
      }, ff = (s, a, Y, zz, c, wt, ww) => {
       let q_ = String(s);
       const z_ = Math.max(.86 * zz, Math.min(zz, ww / mW(q_, 1, wt)));
       while (q_.length > 3 && mW(q_, z_, wt) > ww) q_ = q_.replace(/…$/, "").slice(0, -1).trimEnd() + "…";
       t(q_, a, Y, z_, c, wt);
      }, ready = s => s.cur && s.rdy, key9 = (s, a, Y, ww, hh, fn, i, dk) => {
       box(a, Y, ww, hh, dk ? T9.me || ink(.2) : ink(.85), 9);
       t(s, a + ww / 2, Y + hh / 2 + .5, Math.min(14, .46 * hh), dk ? T9.mt || "#111318" : Wt, 600, "center");
       Zn(a - 2, Y - 4, ww + 4, hh + 8, fn, i);
      }, tree1 = (p, y0_, y1_) => {
       const L_ = OP(p), dn = p.S.length - L_.length, sx = x0 + 64, hc = Math.min(80, Math.max(66, .145 * (y1_ - y0_))), h0 = dn ? 22 : 0, n = L_.length - 1, he = 26, rh = n ? Math.min(36, (y1_ - y0_ - h0 - hc - 4 - he) / n) : 0, zz = Math.min(14.5, Math.max(11.5, .55 * rh)), pt = Math.min(13, Math.max(9.5, .45 * rh));
       let Y = y0_;
       if (dn) {
        t("✓", x0 + 48, Y + 10, 13, cl(p.c, .1), 600, "center");
        t(dn + (1 === dn ? " task" : " tasks") + " done", sx + 10, Y + 10, 13, ink(.42), 400);
        Y += h0;
       }
       let ys = [], gi = -1;
       L_.forEach((s, k) => {
        const cu = !!s.cur, hh = cu ? hc : rh, yc = cu ? Y + 17 : Y + hh / 2;
        if (cu) {
         box(sx + 8, Y, x0 + WW - sx - 8, hh - 3, T8, 10);
         const i = it9(p), kx = sx + 18, kw = (x0 + WW - sx - 36) / 2, ky = Y + hh - 39, hin = i && i.left < .25;
         ff(s.g, kx, yc, 15, Wt, 600, x0 + WW - kx - 14 - 14 * s.h);
         hrs(s, x0 + WW - 10, yc, 14);
         key9("+¼ h", kx - 1, ky, kw, 29, () => i && (hin ? n30Card(i.C.k) : add(i)), "q" + p.n);
         key9(ready(s) ? "Read, hand in" : "Hand in", kx + kw + 7, ky, kw, 29, () => card9(p, s), "k" + s.id, 1);
         Zn(sx + 8, Y, x0 + WW - sx - 8, ky - Y - 3, () => card9(p, s), "n" + p.n);
        } else {
         ff(s.g, sx + 18, yc, zz, ink(.12), 400, x0 + WW - sx - 24 - s.h * pt);
         hrs(s, x0 + WW - 4, yc, pt);
         Zn(sx, Y, x0 + WW - sx, hh, () => card9(p, s), "k" + s.id);
        }
        if (s.s.gi !== gi) {
         gi = s.s.gi;
         fT(s.s.sn, sx - 9, yc, Math.min(13, zz), T9.nm ? nc9(p.c) : cl(p.c, .1), 600, 52, "right");
         disc(sx, yc, 3.4, cl(p.c, .05));
        } else seg(sx, yc, sx + 8, yc, cl(p.c, .45), 1.4);
        ys.push(yc);
        Y += hh;
       });
       t("+", sx, Y + he / 2, 18, nc9(p.c), 600, "center");
       t("Add or delete tasks", sx + 18, Y + he / 2, 13.5, nc9(p.c), 600);
       Zn(sx - 10, Y, x0 + WW - sx + 10, he, () => edT(p.a.o.id), "edit");
       if (ys.length > 1) {
        seg(sx, ys[0], sx, ys[ys.length - 1], cl(p.c, .45), 1.6);
        let g_ = -1;
        L_.forEach((s, k) => {
         if (s.s.gi !== g_) {
          g_ = s.s.gi;
          disc(sx, ys[k], 3.6, cl(p.c, .05));
         }
        });
       }
      }, pages9 = () => {
       const y0_ = yt + th_ + 13, y1_ = yb - 2, H_ = y1_ - y0_, pj = "pj" === S9.pg && PR.find(p => p.a.o.id === S9.id);
       if (pj && pj.cur) return tree1(pj, y0_, y1_);
       if (!A9.length) {
        t("Everything is handed in", x + w / 2, y0_ + H_ / 2, 20, Wt, 600, "center");
        return;
       }
       const open = p => () => goP("pj", {
        id: p.a.o.id
       });
       if (1 === vr) {
        const o = A9.find(p => p.a.o.id === S9.o) || A9.find(p => p.a.o.id === th.id) || A9[0], hh = Math.min(27, .045 * H_), rp = Math.min(29, .046 * H_), L_ = OP(o), av = H_ - G9.length * hh - A9.length * rp - 6 * (G9.length - 1) - Math.min(26, .045 * H_), rx = Math.min(26, .045 * H_), rm = Math.max(18.5, Math.min(26, av / L_.length)), nn = Math.min(L_.length, Math.floor(av / rm + .01)), L2 = nn < L_.length ? L_.slice(0, nn - 1) : L_, z1 = Math.min(15, .54 * rp), z2 = Math.min(13.5, .62 * rm);
        let Y = y0_;
        G9.forEach((g, gi) => {
         const sx = x0 + 8, yh = Y + hh / 2;
         t(g.c.n, x0 + 2, yh, .95 * z1, nc9(g.c.c), 600);
         t(qf(g.c.left), x0 + WW - 4, yh, .95 * z1, nc9(g.c.c), 600, "right");
         Zn(x0, Y, WW, hh, () => pop(g.c.cat), "c" + CN.indexOf(g.c));
         Y += hh;
         const ys = Y - 3;
         g.P.forEach(p => {
          const me = p === o, yc = Y + rp / 2, nt = me ? L2.length * rm + (nn < L_.length ? rm : 0) + rx : 0;
          if (me) box(sx + 13, Y + 1, x0 + WW - sx - 13, rp + nt - 2, T8, 9);
          elb(sx, ys, sx + 13, yc, cl(g.c.c, .4));
          t(p.n, sx + 21, yc, z1, Wt, 600);
          if (!me) ff(nmT2(p.cur), sx + 69, yc, .9 * z1, ink(.32), 400, WW - sx - 69 - 34);
          t(qf(LF(p)), x0 + WW - 10, yc, .95 * z1, me ? Wt : ink(.25), me ? 600 : 400, "right");
          Zn(sx, Y, x0 + WW - sx, rp, me ? open(p) : () => goP("tree", {
           o: p.a.o.id
          }), "p" + p.n);
          Y += rp;
          if (me) {
           const s0 = Y - 4;
           L2.forEach(s => {
            const y_ = Y + rm / 2;
            elb(sx + 27, s0, sx + 36, y_, cl(p.c, .5), 1.3);
            ff(s.g, sx + 42, y_, z2, s.cur ? Wt : ink(.2), s.cur ? 600 : 400, x0 + WW - sx - 56 - 10.5 * s.h);
            hrs(s, x0 + WW - 9, y_, 10.5);
            Zn(sx + 22, Y, x0 + WW - sx - 22, rm, () => card9(p, s), "k" + s.id);
            Y += rm;
           });
           if (nn < L_.length) {
            t(L_.length - L2.length + " more", sx + 42, Y + rm / 2, z2, nc9(p.c), 600);
            Zn(sx + 22, Y, x0 + WW - sx - 22, rm, open(p), "more");
            Y += rm;
           }
           t("+", sx + 31, Y + rx / 2 - 1, 17, nc9(p.c), 600, "center");
           t("Add or delete tasks", sx + 42, Y + rx / 2 - 1, z2, nc9(p.c), 600);
           Zn(sx + 14, Y, x0 + WW - sx - 14, rx, () => edT(p.a.o.id), "edit");
           Y += rx;
          }
         });
         Y += 6;
        });
        return;
       }
       if (2 === vr) {
        const rh = (H_ - 8 * (G9.length - 1)) / A9.length, k_ = Math.min(.42, 26 / LT), rx = x0 + 27, cx_ = x0 + 96, px = x0 + 168, ry = y0_ + H_ / 2;
        let Y = y0_;
        G9.forEach(g => {
         g.y = [];
         g.P.forEach(p => {
          g.y.push(Y + rh / 2);
          Y += rh;
         });
         Y += 8;
         g.m = (g.y[0] + g.y[g.y.length - 1]) / 2;
         g.w = g.P.reduce((v, p) => v + LF(p), 0) * k_;
        });
        const bz = (a, b, c, d, lw, col) => {
         X.beginPath();
         X.moveTo(a, b);
         X.bezierCurveTo((a + c) / 2, b, (a + c) / 2, d, c, d);
         X.strokeStyle = col;
         X.lineWidth = Math.max(1.5, lw);
         X.lineCap = "butt";
         X.stroke();
        }, tw_ = G9.reduce((v, g) => v + g.w, 0);
        let o = ry - tw_ / 2;
        G9.forEach(g => {
         bz(rx, o + g.w / 2, cx_, g.m, g.w, cl(g.c.c, .42));
         o += g.w;
        });
        G9.forEach(g => {
         let q_ = g.m - g.w / 2;
         g.P.forEach((p, i) => {
          const lw = LF(p) * k_;
          bz(cx_, q_ + lw / 2, px - 6, g.y[i], lw, cl(g.c.c, .42));
          q_ += lw;
         });
        });
        disc(rx, ry, 25, T9.me || ink(.76));
        fT(qf(LT), rx, ry - 3, 20, T9.mt || Wt, 600, 44, "center");
        t("h left", rx, ry + 13, 10.5, T9.mt || Wt, 400, "center");
        G9.forEach(g => {
         const s = g.c.n, ww = Math.max(mW(s, 13, 600), 30) + 16;
         box(cx_ - ww / 2, g.m - 18, ww, 36, T8, 10);
         t(s, cx_, g.m - 7, 13, nc9(g.c.c), 600, "center");
         t(qf(g.c.left) + " h", cx_, g.m + 8.5, 12.5, Wt, 600, "center");
         Zn(cx_ - ww / 2 - 3, g.m - 22, ww + 6, 44, () => pop(g.c.cat), "c" + CN.indexOf(g.c));
         g.P.forEach((p, i) => {
          const yc = g.y[i], n = Math.ceil(LF(p) - .01), c_ = 8, pt = Math.min(10.8, (rh - 5) / 3), R_ = Math.ceil(n / c_), z1 = Math.min(15, .34 * rh), xr = x0 + WW - 2 - c_ * pt;
          t(p.n, px, yc - .17 * rh, z1, Wt, 600);
          ff(nmT2(p.cur), px, yc + .19 * rh, Math.min(12.5, .28 * rh), ink(.3), 400, xr - px - 5);
          for (let k = 0; k < n; k++) unit({
           c: p.c,
           f: Math.min(1, LF(p) - k)
          }, xr + (k % c_ + .5) * pt, yc + (Math.floor(k / c_) - (R_ - 1) / 2) * pt, .42 * pt);
          Zn(px - 6, yc - rh / 2, x0 + WW - px + 6, rh, open(p), "p" + p.n);
         });
        });
        return;
       }
       if (3 === vr) {
        const cw = (WW - 12) / G9.length, hh = 44, rh = Math.max(18.5, Math.min(24, H_ / 28));
        G9.forEach((g, gi) => {
         const a = x0 + gi * (cw + 6), sx = a + 7;
         box(a, y0_, cw, hh, cl(g.c.c, .55), 11);
         t(g.c.n, a + 10, y0_ + 14, 13, nc9(g.c.c), 600);
         t(qf(g.c.left) + " h", a + 10, y0_ + 31, 17, Wt, 600);
         Zn(a, y0_ - 3, cw, hh + 4, () => pop(g.c.cat), "c" + CN.indexOf(g.c));
         let av = Math.floor((H_ - hh - 8) / rh) - 1.55 * g.P.length, Q = g.P.map(p => ({
          p,
          L: OP(p),
          n: 1
         }));
         av -= Q.length;
         while (av >= 1) {
          const c = Q.filter(q_ => q_.n < q_.L.length).sort((a, b) => a.n - b.n)[0];
          if (!c) break;
          c.n++;
          av--;
         }
         let Y = y0_ + hh + 6;
         const ys = Y - 6, free = Math.max(0, (y1_ - Y - Q.reduce((v, q_) => v + (q_.n + 1.55) * rh, 0)) / Q.length);
         Q.forEach(({p, L, n}) => {
          const yc = Y + .62 * rh;
          elb(sx, ys, sx + 7, yc, cl(g.c.c, .4));
          t(p.n, sx + 11, yc, 15, Wt, 600);
          t(qf(LF(p)) + " h", a + cw - 2, yc, 12.5, ink(.35), 400, "right");
          Zn(a, Y, cw, 1.25 * rh, open(p), "p" + p.n);
          Y += 1.25 * rh;
          const cut = n < L.length;
          L.slice(0, cut ? n - 1 : n).forEach((s, k) => {
           const y_ = Y + rh / 2;
           disc(sx + 14, y_, s.cur ? 3.6 : 2.4, cl(p.c, s.cur ? 0 : .35));
           ff(nmT2(s), sx + 21, y_, 12.5, s.cur ? Wt : ink(.28), s.cur ? 600 : 400, a + cw - sx - 22);
           Zn(sx + 7, Y, cw - 7, rh, () => card9(p, s), "k" + s.id);
           Y += rh;
          });
          if (cut) {
           t(L.length - n + 1 + " more", sx + 21, Y + rh / 2, 12.5, nc9(p.c), 600);
           Zn(sx + 7, Y, cw - 7, rh, open(p), "more" + p.n);
           Y += rh;
          }
          Y += .3 * rh + free;
         });
        });
        return;
       }
       if (4 === vr) {
        const o = A9.find(p => p.a.o.id === S9.o) || A9.find(p => p.a.o.id === th.id) || A9[0], rh = Math.min(40, .066 * H_), mx = Math.max(...G9.map(g => g.P.length)), lx = 62, cw = (WW - lx) / mx;
        G9.forEach((g, gi) => {
         const Y = y0_ + gi * rh;
         t(g.c.n, x0 + 2, Y + rh / 2 - 1, 13, nc9(g.c.c), 600);
         Zn(x0, Y, lx - 3, rh, () => pop(g.c.cat), "c" + CN.indexOf(g.c));
         g.P.forEach((p, i) => {
          const a = x0 + lx + i * cw + 1.5, me = p === o;
          box(a, Y + 1.5, cw - 3, rh - 5, me ? T9.me || cl(p.c, .3) : cl(p.c, .6), 9);
          fT(p.n, a + (cw - 3) / 2, Y + .33 * rh, 13, me ? T9.mt || Wt : Wt, 600, cw - 9, "center");
          t(qf(LF(p)), a + (cw - 3) / 2, Y + .67 * rh, 11, me ? T9.mt || Wt : ink(.22), 400, "center");
          Zn(a - 1, Y, cw, rh, () => goP("tree", {
           o: p.a.o.id
          }), "p" + p.n);
         });
        });
        const Y = y0_ + G9.length * rh + 7;
        t(qf(LF(o)) + " h left in " + o.n, x0 + 2, Y + 9, 15, Wt, 600);
        tree1(o, Y + 24, y1_);
        return;
       }
       const hh = Math.min(22, .036 * H_), rh = (H_ - G9.length * hh - 4 * (G9.length - 1)) / A9.length;
       let Y = y0_;
       G9.forEach(g => {
        const sx = x0 + 7;
        t(g.c.n, x0 + 2, Y + .45 * hh, 13.5, nc9(g.c.c), 600);
        t(qf(g.c.left) + " h", x0 + WW - 3, Y + .45 * hh, 13, nc9(g.c.c), 600, "right");
        Zn(x0, Y - 3, WW, hh + 3, () => pop(g.c.cat), "c" + CN.indexOf(g.c));
        Y += hh;
        const ys = Y - 4;
        g.P.forEach(p => {
         const s = p.cur, yc = Y + rh / 2, i = it9(p), kw = 44, xr = x0 + WW - kw - 6, hin = i && i.left < .25;
         elb(sx, ys, sx + 10, yc, cl(g.c.c, .4));
         box(sx + 12, Y + 1.5, x0 + WW - sx - 12, rh - 3, T8, 10);
         t(p.n, sx + 21, yc - .18 * rh, Math.min(14.5, .34 * rh), nc9(p.c), 600);
         t(qf(LF(p)) + " h left", sx + 29 + mW(p.n, Math.min(14.5, .34 * rh), 600), yc - .17 * rh, Math.min(12, .28 * rh), ink(.42), 400);
         ff(s.g, sx + 21, yc + .19 * rh, Math.min(14.5, .35 * rh), Wt, 400, xr - sx - 30 - 10.5 * s.h);
         hrs(s, xr - 3, yc + .19 * rh, 10.5);
         Zn(sx + 10, Y, xr - sx - 12, rh, () => card9(p, s), "k" + s.id);
         Zn(sx + 10, Y, 60, .45 * rh, open(p), "p" + p.n);
         const kh = Math.min(34, rh - 10);
         box(x0 + WW - kw - 2, yc - kh / 2, kw - 4, kh, hin ? T9.me || ink(.76) : cl(p.c, .55), 9);
         t(hin ? "✓" : "+¼", x0 + WW - kw / 2 - 4, yc + .5, 15, hin ? T9.mt || Wt : Wt, 600, "center");
         Zn(x0 + WW - kw - 4, Y, kw + 4, rh, () => i && (hin ? n30Card(i.C.k) : add(i)), "q" + p.n);
         Y += rh;
        });
        Y += 4;
       });
      };
      const rd0 = /ready/.test(V.d34 || "") ? V.d34 : "", msg = V.di && V.di !== V.d34 ? V.di : "";
      if (msg && V.dS !== msg) {
       V.dS = msg;
       clearTimeout(V.dT);
       V.dT = setTimeout(() => {
        if (V.di === V.dS) V.di = "";
        V.dS = "";
        draw();
       }, 5e3);
      }
      const op9 = (cat, f) => lv ? () => {
       if (V.l9 && V.l9.cat === cat && lv > 1) {
        V.l9 = null;
        const e = document.getElementById("ls9");
        if (e) e.remove();
        return draw();
       }
       lst(cat);
      } : f, nd9 = HOT.find(e => e.due) || X9.filter(x => x.due).sort((a, b) => a.due.localeCompare(b.due))[0], T_ = [ {
       n: "Priority",
       cat: "Priority",
       c: c1T.Priority,
       v: lv ? HH : PH,
       s: "h",
       f: (lv ? HH : PH) ? 1 : 0,
       fn: op9("Priority", popP),
       i: "c4",
       nx: lv ? nd9 && (nd9.due < now ? now : nd9.due) : (PL_.find(e => e.d) || {}).d
      }, ...CN.map((c, i) => ({
       n: c.n,
       cat: c.cat,
       c: c.c,
       ...cnt9(c),
       s: c.wk ? "h/wk" : "h",
       wk: c.wk,
       f: c.left / Math.max(.1, c.tot),
       fn: op9(c.cat, () => pop(c.cat)),
       i: "Chores" === c.cat ? "c5" : "c" + Math.min(i, 3)
      })) ];
      const onC = c => {
       const v = ("#" === String(c)[0] ? [ 1, 3, 5 ].map(i => parseInt(c.slice(i, i + 2), 16)) : (String(c).match(/[\d.]+/g) || []).map(Number)).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
       return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] < .19 ? "#ffffff" : "#1d212b";
      };
      const oOO = () => {
       if ("ok" !== eSt()) return new Set(ST.oo || []);
       const E_ = V.sk.eAll(), L_ = [ ...new Set(E_.flatMap(e => e.oo || [])) ].sort();
       if (E_.length) {
        const n_ = [ ...new Set([ ...(ST.oo || []).filter(d => d < now), ...L_ ]) ].sort();
        if (n_.join() !== (ST.oo || []).join()) {
         if (n_.length) ST.oo = n_; else delete ST.oo;
         keepS();
        }
       }
       return new Set(L_);
      };
      const PC = () => {
       const el = document.getElementById("stage"), k_ = Math.min(el.clientWidth / 1528, el.clientHeight / 782), DW = el.clientWidth / k_, DH = el.clientHeight / k_, qs = 360 / DW, LI = !!T9.light, pc = c => m(c9(c), LI ? .2 : .26), OO = oOO(), Y_ = V.py || now.slice(0, 4), M_ = "January February March April May June July August September October November December".split(" "), gy = LI ? "#d5d3cd" : "#474a54", lil = mix(c1T.Abroad, T9.day || "#2b2f3a", LI ? .74 : .77), ME = T9.me || "#343a47", MT = T9.mt || "#ffffff", DY = T9.day || ink(.925), WE = T9.we || ink(.965), zn = (a, b, w_, h_, fn, i) => Zn(a * qs, b * qs, w_ * qs, h_ * qs, fn, i), mk = (k, a, b, s, me) => {
        if (k.sq && !k.ps) {
         const z = s;
         box(a - z / 2, b - z / 2, z, z, pc(k.c), Math.max(1.1, .15 * s));
         if (k.of) {
          const lw = Math.min(1.1, .11 * s), q = z - lw;
          X.beginPath();
          X.roundRect(a - q / 2, b - q / 2, q, q, Math.max(.9, .12 * s));
          X.lineWidth = lw;
          X.strokeStyle = LI && !me || !LI && me ? "#111318" : "#f4efe4";
          X.stroke();
         }
        } else unit(k, a, b, s / 2);
       }, tri = (a, b, k, c, s) => {
        X.beginPath();
        X.moveTo(a, b - .95 * k);
        X.lineTo(a + k, b + .8 * k);
        X.lineTo(a - k, b + .8 * k);
        X.closePath();
        X.fillStyle = c9(c);
        X.fill();
        X.strokeStyle = c9(c);
        X.lineWidth = 1.2;
        X.lineJoin = "round";
        X.stroke();
        if (s) t(s, a, b + .24 * k, Math.min(1.2 * k, 1.4 * k / mW(s, 1, 600)), onC(c9(c)), 600, "center");
       }, ttl = G => {
        const P = new Map, K = new Map;
        let T = 0, pl = 0;
        const ad = (k, n, c, cat, v) => {
         if (!(v > 0)) return;
         T += v;
         const g = CN.find(c => c.cat === cat), p = P.get(k) || {
          n: n || (g ? g.n : "Prio"),
          c,
          h: 0
         };
         p.h += v;
         P.set(k, p);
         if (g) {
          const q = K.get(cat) || {
           n: g.n,
           c: g.c,
           h: 0
          };
          q.h += v;
          K.set(cat, q);
         }
        };
        G.forEach(d => {
         const f = FX[d];
         if (f) {
          pl = 1;
          ad(f.id || f.n, f.n, f.c, (PR.find(p => p.a.o.id === f.id) || {
           cat: "Teaching"
          }).cat, f.h);
         }
         (PB[d] || []).forEach(x => {
          pl = 1;
          ad(x.pid || x.pn || x.cat, x.pn, x.c, x.cat, x.left);
         });
         (LG[d] || []).forEach(l => ad(l.id || l.p || l.n, l.n, l.c, l.cat, l.q));
        });
        const top = M => [ ...M.values() ].find(e => e.h >= .66 * T), ab = G.map(d => FX[d]).find(f => f && f.ab);
        return top(P) || (ab ? {
         n: ab.n,
         c: ab.c
        } : pl || LG ? top(K) : null) || null;
       };
       X.save();
       X.scale(qs, qs);
       X.fillStyle = T9.bg || "#0a0b0e";
       X.fillRect(0, 0, DW, DH + 3);
       const yh = 24, lw_ = qf(LT + AH);
       t(Y_, 34, yh, 22, Wt, 600);
       {
        const w_ = mW(Y_, 22, 600), ch = (x, d, i) => {
         X.strokeStyle = ink(.35);
         X.lineWidth = 1.8;
         X.lineCap = X.lineJoin = "round";
         X.beginPath();
         X.moveTo(x - 2.6 * d, yh - 5.5);
         X.lineTo(x + 2.6 * d, yh);
         X.lineTo(x - 2.6 * d, yh + 5.5);
         X.stroke();
         zn(x - 14, yh - 16, 28, 32, () => {
          V.py = String(+Y_ + d);
          if (V.py === now.slice(0, 4)) V.py = "";
          draw();
         }, i);
        };
        ch(20, -1, "y-");
        ch(34 + w_ + 14, 1, "y+");
        let x = 34 + w_ + 44;
        t(lw_, x, yh + .5, 17, Wt, 600);
        x += mW(lw_, 17, 600) + 5;
        t("h left", x, yh + 1, 14, ink(.3), 400);
        x += mW("h left", 14, 400) + 18;
        if (rd0) {
         t(rd0, x, yh + 1, 14, nc9(CN[0].c), 600);
         const w2 = mW(rd0, 14, 600);
         zn(x - 8, yh - 16, w2 + 16, 32, popR, "ready");
         x += w2 + 20;
        }
        if ((V.td.u || []).length) {
         n22Ico("undo", x + 8, yh, 9, Wt, 2);
         zn(x - 8, yh - 16, 34, 32, () => {
          n22Undo();
          if (V.l9 && V.l9.go) V.l9.go();
         }, "undo");
        }
       }
       {
        let x = DW - 16;
        [ -7, 0, 7 ].forEach(v => disc(x - 10 + v, yh, 2.1, Wt));
        zn(x - 28, yh - 16, 38, 32, set9, "menu");
        x -= 34;
        const wb = mW("Two months", 14, 600) + 20;
        box(x - wb, yh - 13, wb, 26, DY, 8);
        t("Two months", x - wb / 2, yh + .5, 14, Wt, 600, "center");
        zn(x - wb - 3, yh - 16, wb + 6, 32, () => {
         V.two = 1;
         draw();
        }, "two");
        x -= wb + 14;
        [ ...T_ ].reverse().forEach(c => {
         const pr = "c4" === c.i, v = pr && !c.v ? "" : qf(c.v), e = pr && c.nx ? n32Dn(satD(c.nx), now) < 2 ? dws(c.nx) : n32Dt(c.nx) : "", wn = mW(c.n, 14, 600), wv = v ? mW(v, 16, 600) : 0, we_ = e ? mW(e, 13.5, 400) + 15 : 0, w_ = 20 + wn + (v ? wv + 7 : 0) + (e ? we_ + 7 : 0);
         x -= w_;
         box(x, yh - 13, w_, 26, m(c9(c.c), LI ? .68 : .66), 8);
         t(c.n, x + 10, yh + .5, 14, nc9(c.c), 600);
         if (e) {
          const a = x + w_ - 10 - we_;
          X.beginPath();
          X.moveTo(a + 5, yh - 5);
          X.lineTo(a + 10, yh + 4);
          X.lineTo(a, yh + 4);
          X.closePath();
          X.fillStyle = nc9(c.c);
          X.fill();
          t(e, a + 15, yh + 1, 13.5, Wt, 400);
         }
         if (v) t(v, x + 10 + wn + 7, yh + .5, 16, Wt, 600);
         zn(x - 3, yh - 16, w_ + 6, 32, c.fn, c.i);
         x -= 6;
        });
       }
       const x0_ = 14, g = 10, cw = (DW - 28 - 11 * g) / 12, y0 = 71, rh = (DH - y0 - 8) / 31, z = Math.min(15, .57 * rh), s_ = Math.min(10.4, .376 * rh), gp = .2 * s_;
       for (let mm = 0; mm < 12; mm++) {
        const x = x0_ + mm * (cw + g), mo_ = Y_ + "-" + String(mm + 1).padStart(2, "0"), n = new Date(Date.UTC(+Y_, mm + 1, 0)).getUTCDate();
        t(M_[mm], x + 3, 58, 16, Wt, 600);
        for (let i = 1; i <= n; i++) {
         const d = mo_ + "-" + String(i).padStart(2, "0"), w = n35Wd(d), y = y0 + (i - 1) * rh;
         if (6 === w) {
          if (1 === i) {
           box(x, y + .8, cw, rh - 1.6, d < now ? "" : WE, 4);
           t("1", x + 21, y + rh / 2, z, ink(d < now ? .6 : .3), 600, "right");
           zn(x, y, cw, rh, () => popD(n35Dd(d, -1)), "d" + d);
          }
          continue;
         }
         const d2 = 5 === w ? n35Dd(d, 1) : null, G = d2 ? [ d, d2 ] : [ d ], two = d2 && i < n ? 2 : 1, hh = rh * two, me = G.includes(now), past = G[G.length - 1] < now, A = tkG(G), R = [ ...DU.filter(v => G.includes(v.d) && v.nd > 0 && !("Teaching" === v.p.cat && G.some(g => FX[g] && FX[g].id === v.p.a.o.id))).map(v => ({
          c: v.c,
          h: v.nd,
          n: v.n
         })), ...AD.filter(v => G.includes(v.d) && v.left > 0).map(v => ({
          c: v.cat ? V.sk.pC(v.pid, (CN.find(c => c.cat === v.cat) || {
           c: c1T.Priority
          }).c) : c1T.Priority,
          h: v.left,
          n: v.pn || "Prio"
         })) ].slice(0, 2), ab = G.some(g => FX[g] && FX[g].ab), of = G.some(g => V.sk.ofc(g)), oo = G.some(g => OO.has(g)), e = R.length ? {
          n: R[0].n,
          c: R[0].c
         } : A.length ? ttl(G) : null;
         if (me || ab || of || !past || A.length || R.length) {
          box(x, y + .8, cw, hh - 1.6, me ? ME : ab ? lil : of ? gy : d2 ? WE : DY, 4);
          if (oo && !me && !ab && !of) {
           X.save();
           X.beginPath();
           X.roundRect(x + 40, y + .8, cw - 40, hh - 1.6, 4);
           X.clip();
           X.strokeStyle = LI ? "#cbc8c0" : "#4b505d";
           X.lineWidth = 1.5;
           X.beginPath();
           for (let a = x - hh; a < x + cw + hh; a += 7) {
            X.moveTo(a, y + hh);
            X.lineTo(a + hh, y);
           }
           X.stroke();
           X.restore();
          }
         }
         const ic = me ? MT : ink(past ? .5 : .16), yc = y + rh / 2, b1 = me || 1 === i;
         t("" + i, x + 21, yc, z, ic, b1 ? 600 : 400, "right");
         t(wd(d).slice(0, 2), x + 25, yc + .4, .81 * z, me ? MT : ink(past ? .6 : .38), 400);
         const mx = x + 27 + mW("We", .81 * z, 400) + 4, cap_ = 2 * Math.floor((x + cw - 5 - mx - (R.length ? 18 * R.length + 3 : 0) + gp) / (s_ + gp)), T = A.slice(0, cap_);
         T.forEach((k, j) => {
          const a = mx + Math.floor(j / 2) * (s_ + gp) + s_ / 2, b = 1 === T.length ? yc : yc + (j % 2 ? 1 : -1) * (s_ + gp) / 2;
          mk(k, a, b, s_, me);
          if (j === cap_ - 1 && A.length > cap_) {
           X.strokeStyle = LI && !me ? "#1d212b" : "#ffffff";
           X.lineWidth = 1.5;
           X.lineCap = "round";
           const q = .3 * s_;
           X.beginPath();
           X.moveTo(a - q, b);
           X.lineTo(a + q, b);
           X.moveTo(a, b - q);
           X.lineTo(a, b + q);
           X.stroke();
          }
         });
         let xe = mx + Math.ceil(T.length / 2) * (s_ + gp) + (T.length ? 2 : 0);
         R.forEach((e, j) => tri(xe + 8 + 18 * j, yc + .5, 7.6, e.c, qf(e.h)));
         if (R.length) xe += 18 * R.length + 1;
         const nm = e ? e.n : oo && !A.length ? "OOO" : "";
         if (nm) {
          const w_ = x + cw - 4 - xe - 1, z2 = Math.min(11.5, w_ / mW(nm, 1, 600));
          if (z2 >= 8.8) t(nm, x + cw - 4, yc + .3, z2, me ? MT : e ? nc9(e.c) : ink(.35), 600, "right");
         }
         zn(x - g / 2 + 1, y, cw + g - 2, hh, () => popD(d), "d" + d);
        }
       }
       X.restore();
      };
      const YR = () => {
       const y1 = yt + th_ + 4, H_ = yk - y1 - 5, W0 = sA(0), mI = d => +d.slice(5, 7) - 1, go9 = d => () => {
        V.yr = 0;
        V.sr = Math.max(2 * -so, Math.floor(n32Dn(d < now ? now : d, W0) / 7) - 2 * so);
        draw();
       }, pc = c => m(c9(c), T9.sq || .42), dc = c => c9(c), day9 = T9.day || ink(.925), D9 = d => [ ...DU.filter(v => v.d === d && v.nd > 0 && !("Teaching" === v.p.cat && FX[d] && FX[d].id === v.p.a.o.id)).map(v => ({
        c: v.c,
        h: v.nd,
        n: v.n,
        cat: v.p.cat
       })), ...AD.filter(v => v.d === d && v.left > 0).map(v => ({
        c: v.cat ? V.sk.pC(v.pid, (CN.find(c => c.cat === v.cat) || {
         c: c1T.Priority
        }).c) : c1T.Priority,
        h: v.left,
        n: v.pn || "Prio",
        cat: v.cat || ""
       })) ], F9 = d => [ ...FX[d] ? [ {
        c: FX[d].c,
        h: FX[d].h,
        n: FX[d].n,
        cat: (PR.find(p => p.a.o.id === FX[d].id) || {
         cat: "Teaching"
        }).cat
       } ] : [], ...(PB[d] || []).map(x => ({
        c: x.c,
        h: x.left,
        n: x.pn || x.cat,
        cat: x.cat
       })) ], L9 = d => (LG[d] || []).map(l => ({
        c: l.c,
        h: l.q,
        n: l.n,
        cat: l.cat
       })), wkD = a => [ 0, 1, 2, 3, 4, 5, 6 ].map(i => n35Dd(a, i)), tr = (a, b, k, c, s) => {
        X.beginPath();
        X.moveTo(a, b - .92 * k);
        X.lineTo(a + k, b + .8 * k);
        X.lineTo(a - k, b + .8 * k);
        X.closePath();
        X.fillStyle = dc(c);
        X.fill();
        X.strokeStyle = dc(c);
        X.lineWidth = 1.2;
        X.lineJoin = "round";
        X.stroke();
        if (s) t(s, a, b + .26 * k, Math.min(1.15 * k, 1.3 * k / mW(s, 1, 600)), onC(c), 600, "center");
       };
       {
        const s0 = now.slice(5) < "08-15" ? +now.slice(0, 4) - 1 : +now.slice(0, 4), a0 = (d => n35Dd(d, -n35Wd(d)))(s0 + "-09-01"), N = Math.ceil((n32Dn(s0 + 1 + "-06-30", a0) + 1) / 7), R_ = Math.ceil(N / 2), gc = 12, cw = (WW - gc) / 2, rh = Math.min(34, H_ / R_), lx = 43, p = Math.min(.46 * rh, 10.6), s = .84 * p, cold = T9.light ? ink(.875) : ink(.955), SM = [ "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" ];
        for (let i = 0; i < N; i++) {
         const a = n35Dd(a0, 7 * i), D = wkD(a), xa = x0 + Math.floor(i / R_) * (cw + gc), b = y1 + i % R_ * rh, c = b + rh / 2, me = D.includes(now), old = D[6] < now, f = !i || i > 1 && mI(a) !== mI(n35Dd(a, -7)), X1 = xa + lx, mk = (L, k) => {
          const by = [];
          L.forEach(e => {
           const o = by.find(o => o.c === e.c);
           o ? o.h += e.h : by.push({
            c: e.c,
            h: e.h
           });
          });
          return by.flatMap(e => Array.from({
           length: Math.ceil(e.h - .01)
          }, (_, q) => ({
           c: e.c,
           k,
           f: Math.min(1, e.h - q)
          })));
         }, U = [ ...mk(D.flatMap(L9), 1), ...mk(D.flatMap(F9), 0) ], T_9 = D.flatMap(D9);
         if (f && i % R_) seg(xa, b, xa + cw, b, ink(.8), 1);
         const lb = !i ? "1 Sep" : f ? md(a) + " " + SM[mI(a)] : "" + md(a), w_ = mW(lb, 12.5, 600);
         if (me) box(xa + lx - w_ - 12.5, c - 9.5, w_ + 11, 19, T9.me || ink(.3), 6);
         t(lb, xa + lx - 7, c + .5, 12.5, me ? T9.mt || "#fff" : ink(old ? .5 : f ? .05 : .32), f || me ? 600 : 400, "right");
         for (let q = 0; q < 20; q++) {
          const x_ = X1 + Math.floor(q / 2) * p + p / 2, y_ = c + (q % 2 ? 1 : -1) * p / 2, u = U[q], mr = 19 === q && U.length > 20;
          if (!u) box(x_ - s / 2, y_ - s / 2, s, s, old ? cold : day9, 1.8); else if (mr) {
           const k_ = .44 * s;
           X.strokeStyle = nc9(u.c);
           X.lineWidth = Math.max(1.7, .2 * s);
           X.lineCap = "round";
           X.beginPath();
           X.moveTo(x_ - k_, y_);
           X.lineTo(x_ + k_, y_);
           X.moveTo(x_, y_ - k_);
           X.lineTo(x_, y_ + k_);
           X.stroke();
          } else if (u.k) {
           box(x_ - s / 2, y_ - s / 2, s, s, old ? cold : day9, 1.8);
           disc(x_, y_, s / 2 * Math.sqrt(u.f), dc(u.c));
          } else {
           const z = s * Math.sqrt(u.f);
           if (u.f < 1) box(x_ - s / 2, y_ - s / 2, s, s, day9, 1.8);
           box(x_ - z / 2, y_ - z / 2, z, z, pc(u.c), 1.8);
          }
         }
         if (T_9.length > 1) T_9.slice(0, 2).forEach((e, j) => tr(xa + cw - 9.5, c + (j ? 1 : -1) * rh * .23, .19 * rh, e.c)); else T_9.forEach(e => tr(xa + cw - 9.5, c - .3, 9, e.c, qf(e.h)));
         if (!old) Zn(xa - 3, b, cw + 6, rh, go9(a), "w" + i);
        }
       }
      };
      {
       const pw = cal && !!V.wide && V.wide() && !V.two, b = document.body.classList;
       if (b.contains("pc") !== pw) {
        b.toggle("pc", pw);
        V.g8 = null;
        requestAnimationFrame(() => draw());
        return;
       }
       if (pw) {
        PC();
        V.g8 = null;
        if (V.d8 !== now) V.d8 = now;
        return;
       }
      }
      const nc = 6, cw = WW / nc, y1 = yt + th_ + 4, zz = 12, hd9 = .72 * zz, av9 = yk - y1, nW = [ nw, 8, 7, 6 ].find(n => av9 / n - cw - hd9 >= 2.3) || 6, rh = av9 / nW, g9 = Math.max(2.4, Math.min(3.6, rh - cw - hd9)), s9 = Math.min((cw - 5 * g9) / 3, (rh - 6 * g9 - hd9) / 3), p = s9 + g9, NR = Math.ceil((n32Dn(K9.year.to, sA(0)) + 1) / 7), M9 = X.getTransform(), f9 = FF, tri = (a, b, c, s) => {
       const k = .56 * s9, b1 = b + .5 * s9, z = Math.min(.68 * s9, 1.4 * k / mW(s, 1, 600));
       X.beginPath();
       X.moveTo(a, b1 - .98 * s9);
       X.lineTo(a + k, b1 - .6);
       X.lineTo(a - k, b1 - .6);
       X.closePath();
       X.fillStyle = c;
       X.fill();
       X.strokeStyle = c;
       X.lineWidth = 1.2;
       X.lineJoin = "round";
       X.stroke();
       t(s, a, b1 - .33 * s9, z, onC(c), 600, "center");
      };
      const xR = x0 + WW, uD = (V.td.u || []).length > 0, ym = yt + th_ / 2, LT_ = qf(LT + AH), wl = mW(LT_, 17, 600);
      const ev9 = !V.yr && Math.abs(V.sr || 0) < .4 && !!eSt(), evn = ev9 && "ok" === eSt() ? eL9().filter(r => "open" === r.st && r.n).length : 0, evl = "Sync events", evw = mW(evl, 12.5, 600) + 16 + (evn ? mW(" " + evn, 12.5, 400) + 3 : 0), rx = x0 + 20 + wl + mW("h left", 12.5, 400), rm = ev9 ? xR - 46 - 42 - (uD ? 41 : 6) - evw - 8 - rx : 999, rd = [ rd0, rd0 && rd0.replace(" for you", "") ].find(s => s && mW(s, 12.5, 600) <= rm) || "";
      t(LT_, x0 + 3, ym, 17, Wt, 600);
      t("h left", x0 + 8 + wl, ym + 1, 12.5, ink(.3), 400);
      if (Math.abs(V.sr || 0) > .4 && cal && !V.yr) {
       const xk = x0 + 18 + wl + mW("h left", 12.5, 400);
       box(xk, yt - 1, 62, th_ + 1, ink(.84), 7);
       t("Today", xk + 31, ym + .5, 13, Wt, 600, "center");
       Zn(xk - 6, yt - 8, 76, th_ + 14, () => V.to9(0), "today");
      } else if (rd) {
       t(rd, x0 + 20 + wl + mW("h left", 12.5, 400), ym + 1, 12.5, nc9(CN[0].c), 600);
       Zn(x0, yt - 8, WW - 96, th_ + 14, popR, "ready");
      }
      [ -6, 0, 6 ].forEach(d => disc(xR - 14 + d, ym, 1.9, Wt));
      Zn(xR - 40, yt - 8, 48, th_ + 15, set9, "menu");
      const yk9 = xR - 46 - (V.yr ? 66 : 42);
      {
       const w_ = V.yr ? 66 : 42;
       box(yk9, yt - 1, w_, th_ + 1, V.yr ? T9.day || ink(.88) : T9.day || ink(.88), 7);
       t(V.yr ? "2 months" : "Year", yk9 + w_ / 2, ym + .5, 13, Wt, 600, "center");
       Zn(yk9 - 5, yt - 8, w_ + 9, th_ + 14, () => {
        if (V.wide && V.wide()) V.two = 0; else V.yr = V.yr ? 0 : 1;
        draw();
       }, "year");
      }
      if (uD) {
       n22Ico("undo", yk9 - 18, ym, 8, Wt, 2);
       zone(yk9 - 42, yt - 8, 42, th_ + 15, () => {
        n22Undo();
        if (V.l9 && V.l9.go) V.l9.go();
       });
       hits[hits.length - 1].tk = {
        k: "undo"
       };
      }
      if (ev9) {
       const xe = uD ? yk9 - 41 : yk9 - 6, px = xe - evw;
       box(px, yt - 1, evw, th_ + 1, evn ? T9.me || ink(.2) : T9.day || ink(.88), 7);
       t(evl, px + 8, ym + .5, 12.5, evn ? T9.mt || "#ffffff" : Wt, 600);
       if (evn) t("" + evn, xe - 8, ym + .5, 12.5, m(T9.mt || "#ffffff", .25), 400, "right");
       Zn(px - 4, yt - 8, evw + 5, th_ + 14, () => {
        if ("ask" === eSt()) {
         V.evo = 1;
         Android.calAsk();
        } else eT9();
       }, "evs");
      }
      if (V.evo && "ok" === eSt()) {
       V.evo = 0;
       setTimeout(() => eT9(), 60);
      }
      if (!cal) {
       pages9();
       return;
      }
      const grid = full => {
       const r0 = 2 * so + (V.sr || 0), rT = Math.ceil(r0 - .35), bg = T9.bg || "#0a0b0e", mo = d => d.slice(0, 7), D = {}, OO = oOO(), ttl = G => {
        const P = new Map, K = new Map;
        let T = 0, pl = 0;
        const add = (k, n, c, cat, v) => {
         if (!(v > 0)) return;
         T += v;
         const g = CN.find(c => c.cat === cat), p = P.get(k) || {
          n: n || (g ? g.n : "Prio"),
          c,
          h: 0
         };
         p.h += v;
         P.set(k, p);
         if (g) {
          const q = K.get(cat) || {
           n: g.n,
           c: g.c,
           h: 0
          };
          q.h += v;
          K.set(cat, q);
         }
        };
        G.forEach(d => {
         const f = FX[d];
         if (f) {
          pl = 1;
          add(f.id || f.n, f.n, f.c, (PR.find(p => p.a.o.id === f.id) || {
           cat: "Teaching"
          }).cat, f.h);
         }
         (PB[d] || []).forEach(x => {
          pl = 1;
          add(x.pid || x.pn || x.cat, x.pn, x.c, x.cat, x.left);
         });
         (LG[d] || []).forEach(l => add(l.id || l.p || l.n, l.n, l.c, l.cat, l.q));
        });
        const top = M => [ ...M.values() ].find(e => e.h >= .66 * T);
        return pl ? top(P) || (G.some(d => FX[d] && FX[d].ab) ? null : top(K)) || null : null;
       }, dat = (r, i) => {
        if (r < 0 || r >= NR || i < 0 || i >= nc) return null;
        const k = 9 * r + i;
        if (D[k]) return D[k];
        const d = n35Dd(sA(0), 7 * r + i), d2 = i > 4 ? n35Dd(d, 1) : null, G = d2 ? [ d, d2 ] : [ d ], me = G.includes(now), e = ttl(G), D_ = [ ...DU.filter(v => G.includes(v.d) && v.nd > 0 && !("Teaching" === v.p.cat && G.some(g => FX[g] && FX[g].id === v.p.a.o.id))).map(v => ({
         tr: 1,
         c: v.c,
         h: v.nd
        })), ...AD.filter(v => G.includes(v.d) && v.left > 0).map(v => ({
         tr: 1,
         c: v.cat ? V.sk.pC(v.pid, (CN.find(c => c.cat === v.cat) || {
          c: c1T.Priority
         }).c) : c1T.Priority,
         h: v.left
        })) ], A = tkG(G), nT = Math.min(A.length, 9 - Math.min(3, D_.length));
        const oo = OO.has(d), of = G.some(d => V.sk.ofc(d)), gr = me ? 0 : G.some(d => FX[d] && FX[d].ab) ? 2 : of ? 1 : oo ? 3 : 0;
        return D[k] = {
         d,
         d2,
         G,
         e,
         me,
         gr,
         oo,
         of,
         past: G[G.length - 1] < now,
         T: [ ...A.slice(0, nT), ...D_.slice(0, 3) ],
         pls: A.length > nT ? nT - 1 : -1
        };
       }, sm = (p, q) => p && q && mo(p.d) === mo(q.d), same = (p, q) => !!(p && q && p.e && q.e && p.e.n === q.e.n), run = (p, q) => !!(p && q && p.gr && p.gr === q.gr), hat = (x1, x2, Y, H_, c) => {
        const p = 6.4, o = ((x1 + Y - (y1 - r0 * rh)) % p + p) % p;
        X.beginPath();
        for (let x = x1 - o; x < x2 + H_; x += p) {
         X.moveTo(x, Y);
         X.lineTo(x - H_, Y + H_);
        }
        X.strokeStyle = c;
        X.lineWidth = 1.9;
        X.lineCap = "butt";
        X.stroke();
       };
       X.save();
       if (!full) {
        X.setTransform(M9);
        FF = f9;
       }
       X.beginPath();
       X.rect(0, y1 - 1, 360, yk - y1 - g9 / 2 + 1);
       X.clip();
       X.fillStyle = bg;
       X.fillRect(0, y1 - 1, 360, yk - y1 - g9 / 2 + 1);
       for (let r = Math.max(0, Math.floor(r0)); r < Math.min(NR, r0 + nW); r++) for (let i = 0; i < nc; i++) {
        const o = dat(r, i), {d, d2, e, me, gr, oo, of, past, T, pls} = o, a = x0 + i * cw, Y = y1 + (r - r0) * rh, h2 = g9 / 2, tz = 1.5 * g9 + hd9 / 2 + .66 * zz, go = () => popD(d), lf = dat(r, i - 1), L = run(lf, o);
        if (gr) {
         const R = run(o, dat(r, i + 1)), cL = L || !i && run(dat(r - 1, nc - 1), o), cR = R || i === nc - 1 && run(o, dat(r + 1, 0)), x1 = L ? a : a + h2, x2 = R ? a + cw + .4 : a + cw - h2;
         X.beginPath();
         X.roundRect(x1, Y + h2, x2 - x1, rh - g9, [ cL ? 0 : 6, cR ? 0 : 6, cR ? 0 : 6, cL ? 0 : 6 ]);
         const gy = T9.light ? "#d5d3cd" : "#474a54";
         if (3 === gr) {
          X.save();
          if (past) X.globalAlpha = .55;
          X.fillStyle = d2 || brk(d) ? T9.we || ink(.965) : T9.day || ink(.925);
          X.fill();
          X.clip();
          hat(x1, x2, Y + tz, rh - tz - h2, gy);
          X.restore();
         } else {
          X.fillStyle = 2 === gr ? mix(c1T.Abroad, T9.day || "#2b2f3a", T9.light ? .74 : .77) : gy;
          X.fill();
         }
        } else if (me || !past || T.length) box(a + h2, Y + h2, cw - g9, rh - g9, me ? T9.me || ink(.76) : d2 || brk(d) ? T9.we || ink(.965) : T9.day || ink(.925), 6);
        if (me && of) box(a + h2, Y + h2, cw - g9, rh - g9, mix(T9.me || "#343a47", "#8e8f92", T9.light ? .5 : .4), 6);
        if (me && oo && !of) {
         X.save();
         X.beginPath();
         X.roundRect(a + h2, Y + h2, cw - g9, rh - g9, 6);
         X.clip();
         hat(a + h2, a + cw - h2, Y + tz, rh - tz - h2, mix(T9.me || "#343a47", T9.light ? "#ffffff" : "#000000", .13));
         X.restore();
        }
        const xl = a + 1.5 * g9 + .3, xr = a + cw - 1.5 * g9, w4 = cw - 3 * g9, s = 1 === md(d) ? n32Dt(d) : r !== rT ? "" + md(d) : wd(d).slice(0, 2) + " " + md(d), nb = me || 1 === md(d), yl = Y + 1.5 * g9 + hd9 / 2, z8 = .8 * zz, n_ = e ? same(lf, o) && L ? "" : e.n : 3 === gr && !L ? "OOO" : "", nm = n_ && mW(s, zz, nb ? 600 : 400) + mW(n_, z8, 600) + 4 < w4 ? n_ : "";
        t(s, xl, yl, Math.min(zz, w4 / mW(s, 1, nb ? 600 : 400)), me ? T9.mt || Wt : ink(past ? .6 : .3), nb ? 600 : 400);
        if (nm) t(nm, xr, yl + .5, z8, e ? nc9(e.c) : ink(past ? .6 : .3), 600, "right");
        T.forEach((k, j) => {
         const q_ = Math.floor(j / 3), nn = Math.min(3, T.length - 3 * q_), ka = a + cw / 2 + (j % 3 - (nn - 1) / 2) * p, kb = Y + rh - 1.5 * g9 - s9 / 2 - q_ * p;
         if (k.tr) return tri(ka, kb, c9(k.c), qf(k.h));
         if (!me && k.sq && !k.ps) {
          const z = .93 * s9;
          box(ka - z / 2, kb - z / 2, z, z, m(c9(k.c), T9.light ? .22 : .3), Math.max(1.2, .12 * s9));
         } else unit(k, ka, kb, k.sq && !k.ps ? s9 / 1.86 : s9 / 2);
         if (k.of && !k.ps) {
          const z = .93 * s9 - 1.1;
          X.beginPath();
          X.roundRect(ka - z / 2, kb - z / 2, z, z, Math.max(1, .11 * s9));
          X.lineWidth = 1.1;
          X.strokeStyle = T9.light && !me || !T9.light && me ? "#111318" : "#f4efe4";
          X.stroke();
         }
         if (j === pls) {
          const q = .26 * s9;
          X.strokeStyle = T9.light && !me ? "#1d212b" : "#ffffff";
          X.lineWidth = 1.5;
          X.lineCap = "round";
          X.beginPath();
          X.moveTo(ka - q, kb);
          X.lineTo(ka + q, kb);
          X.moveTo(ka, kb - q);
          X.lineTo(ka, kb + q);
          X.stroke();
         }
        });
        if (r && !sm(dat(r - 1, i), o)) seg(a + (i ? 0 : 2), Y, a + cw - (i > 4 ? 2 : 0), Y, ink(.5), 1.1);
        if (i && !sm(lf, o)) seg(a, Y, a, Y + rh, ink(.5), 1.1);
        if (full && Y > y1 - 3 && Y + rh < yk + 3) Zn(a, Y, cw, rh, go, "d" + d);
       }
       X.restore();
      };
      if (V.d8 !== now) {
       V.d8 = now;
       V.sr = 0;
      }
      V.sr = Math.max(2 * -so, Math.min(Math.max(2 * -so, NR - nW - 2 * so), V.sr || 0));
      V.g8 = V.yr ? null : {
       y: y1,
       z: yk - 3,
       rh,
       a: 2 * -so,
       b: Math.max(2 * -so, NR - nW - 2 * so),
       f: () => grid(0)
      };
      if (V.yr) YR(); else grid(1);
      const tw = WW / 6;
      V.g9 = {
       yd: y1 + 2 * rh - 2,
       yt: yt + th_ + 7,
       yk: yk - 6
      };
      T_.forEach((c, i) => {
       const sel = lv > 1 && V.l9 && V.l9.cat === c.cat, ik = sel ? T9.mt || "#ffffff" : Wt, a = x0 + i * tw + g9 / 2, ww = tw - g9, xc = a + ww / 2, f = Math.max(0, Math.min(1, c.f)), v = qf(c.v), sq = c.sq ? [ [ c.sq - (c.sx || 0), c.c ], [ c.sx || 0, c1T.Abroad ] ].filter(e => e[0] > .01).map(e => [ qf(e[0]), e[1] ]) : null, z1 = Math.min(12.5, (ww - 8) / mW("Teaching", 1, 600)), z2 = Math.min(24, .355 * hi, (ww - 12) / mW(v, 1, 600)), y3 = yk + .82 * hi, open9 = "c4" === c.i ? 0 : AD.filter(e => e.cat === c.cat).length, fo = c.nx ? n32Dn(satD(c.nx), now) < 2 ? dws(c.nx) : n32Dt(c.nx) : c.wk ? open9 ? open9 + " to do" : "a week" : "hours";
       X.save();
       X.beginPath();
       X.roundRect(a, yk, ww, hi, 8);
       X.clip();
       box(a, yk, ww, hi, sel ? T9.me || "#343a47" : m(c9(c.c), T9.k1 || .86), 0);
       if (!sel) box(a, yk + hi * (1 - f), ww, hi * f + 1, m(c9(c.c), (T9.k2 || .66) - (i ? 0 : .06)), 0);
       X.restore();
       t(c.n, xc, yk + .185 * hi, z1, sel ? mix(c.c, "#ffffff", .35) : T9.nm ? nc9(c.c) : m(c.c, i ? .1 : 0), 600, "center");
       t(v, xc, yk + .49 * hi, z2, ik, 600, "center");
       if (sq) {
        const two = sq.length > 1, wd_ = z => sq.map(e => Math.max(two ? 17 : 20, mW(e[0], z, 600) + (two ? 6.5 : 9))), sm_ = L => L.reduce((v, w) => v + w, 0) + (two ? 3 : 0);
        let z = 11, w_ = wd_(z);
        while (sm_(w_) > ww - 5 && z > 8.5) w_ = wd_(z -= .25);
        let xs = xc - sm_(w_) / 2;
        sq.forEach((e, j) => {
         const pu = e[1] === c1T.Abroad, cl_ = m(c9(e[1]), pu ? T9.light ? .3 : 0 : T9.light ? .1 : .3);
         box(xs, y3 - 7.5, w_[j], 15, cl_, 3.5);
         t(e[0], xs + w_[j] / 2, y3 + .6, z, pu ? "#111318" : onC(cl_), 600, "center");
         xs += w_[j] + 3;
        });
       } else {
        const z = Math.min(11.5, (ww - (c.nx ? 14 : 6)) / mW(fo, 1, 400)), w_ = mW(fo, z, 400), k = 3.7, x_ = c.nx ? xc + k + 1.5 : xc;
        if (c.nx) {
         X.beginPath();
         X.moveTo(x_ - w_ / 2 - 5 - k, y3 - k + .2);
         X.lineTo(x_ - w_ / 2 - 5, y3 + .75 * k + .2);
         X.lineTo(x_ - w_ / 2 - 5 - 2 * k, y3 + .75 * k + .2);
         X.closePath();
         X.fillStyle = sel ? c.c : nc9(c.c);
         X.fill();
        }
        t(fo, x_, y3 + .5, z, sel ? ik : ink(.14), 400, "center");
       }
       Zn(x0 + i * tw, yk - 4, tw, hi + 8, c.fn, c.i);
      });
      V.usF = j => {
       if (!j || !Array.isArray(j.apps)) return;
       {
        const c = uC(), v = c.v || (c.lim || c.off ? 1 : 0), sh = "lim" in j, nw = sh && (j.v || 0) >= v, si = nw && j.since ? Math.max(V.uZ, j.since) : uSi(), u = {
         w: j.w,
         s: si,
         at: Date.now(),
         apps: j.apps,
         ...sh && !j.since ? {
          n: 1
         } : {}
        };
        const ok = sh ? !j.since || j.since === si : j.w === uWk()[0];
        if (!ok && !nw && !sh) return;
        uCs({
         u: ok ? u : c.u,
         ...nw ? {
          lim: j.lim,
          off: j.off || {},
          v: j.v || 0,
          ...j.since ? {
           since: si
          } : {}
         } : {}
        });
        if (sh && (!nw || !ok)) {
         uTo();
         if (!ok) setTimeout(() => uAsk(1), 900);
        }
       }
       const e = document.getElementById("ls9");
       if (!e) {
        if (!V.sr) draw();
       } else if ("Screen time" === e.getAttribute("aria-label") && V.ugo) {
        draw();
        V.ugo();
       }
      };
      if (us) {
       const o = use9(), Y = yb + 5, hh = 22, ok = "ok" === us, fu = ok && o.full, c = fu ? T9.mt || "#ffffff" : Wt, z = 12.5;
       X.save();
       X.beginPath();
       X.roundRect(x0 + 1, Y, WW - 2, hh, 6);
       X.clip();
       box(x0 + 1, Y, WW - 2, hh, T9.day || ink(.9), 0);
       if (ok && o.f > 0) box(x0 + 1, Y, Math.max(3, (WW - 2) * o.f), hh, fu ? T9.me || "#343a47" : T9.light ? "#cdc9be" : "#4a4e59", 0);
       X.restore();
       {
        const g = 2.5, w_ = (WW - 18 - 6 * g) / 7, q = ok ? uP() : 0, c1 = fu ? T9.mt || "#ffffff" : Wt, cw = fu === !!T9.light ? "#86bef0" : "#2a5c9c";
        if (ok) for (let i = 0; i < 7; i++) {
         const a = x0 + 9 + i * (w_ + g), f = Math.max(0, Math.min(1, q - i)), k = i > 4 ? cw : c1;
         X.globalAlpha = i > 4 ? .38 : .16;
         box(a, Y + hh - 5, w_, 2.4, k, 1.2);
         X.globalAlpha = i > 4 ? .85 : .62;
         if (f > 0) box(a, Y + hh - 5, Math.max(1.5, w_ * f), 2.4, k, 1.2);
         X.globalAlpha = 1;
        }
       }
       const yt_ = ok ? Y + 8.6 : Y + hh / 2 + .5;
       t("Screen time", x0 + 10, yt_, z, c, 600);
       t(ok ? o.u ? uF(o.s) + " of " + qf(o.lim) + " h this week" : "counting…" : "old" === us ? "needs version 1.3 of the app" : "tap to allow", x0 + WW - 10, yt_, z, c, 400, "right");
       Zn(x0, Y - 3, WW, hh + 8, popU, "scr");
       uAsk();
      }
      if (msg) {
       const M_ = wr_(msg, 14.5, WW - 34).slice(0, 4), hh = 18 * M_.length + 16, Y = yk - 8 - hh;
       box(x0 + 4, Y, WW - 8, hh, T9.me || "#343a47", 12);
       M_.forEach((s, i) => t(s, x0 + 18, Y + 17 + 18 * i, 14.5, T9.mt || "#ffffff", 400));
       Zn(x0 + 4, Y, WW - 8, hh, () => {
        V.di = "";
        V.dS = "";
        draw();
       }, "msg");
      }
      pl9();
     }), page2 = mk(raw)(({q, G_, x, y, w, h, m, Wt, ink, soft, t, T, rd, big}) => {
      const g = G_.find(g => g.cat === V.td.ov[0]) || G_[0], ow = !!g.own && "own" === V.td.ov[1], a = g.A.find(a => a.k === V.td.ov[1]) || g.A[0], aw = 40, cw = (w - aw) / G_.length, b = y + h;
      box(x, y, aw - 4, 32, ink(.86), 9);
      t("All", x + (aw - 4) / 2, y + 16, 12.5, Wt, 600, "center");
      zone(x - 6, y - 6, aw + 4, 42, H.all);
      tag({
       k: "all"
      });
      G_.forEach((e, i) => {
       const X0 = x + aw + i * cw;
       box(X0, y, cw - (i < 3 ? 4 : 0), 32, m(e.c, e === g ? .3 : .84), 9);
       t(e.n, X0 + (cw - 4) / 2, y + 16, 12.5, e === g ? Wt : e.c, 600, "center");
       zone(X0 - 2, y - 6, cw, 42, () => {
        H.door(e, "", 0, 0, 0, 0);
        hits.pop();
        V.td.ov = [ e.cat, e.nx && e.nx.a.k || (e.A[0] || {}).k || "" ];
        draw();
       });
       tag({
        k: "cat",
        i: e.n
       });
      });
      V.swp = d => {
       const L = G_.flatMap(g => g.A.length ? [ ...g.A.map(a => [ g.cat, a.k ]), ...g.own ? [ [ g.cat, "own" ] ] : [] ] : [ [ g.cat, "" ] ]), i = L.findIndex(e => e[0] === g.cat && e[1] === (ow ? "own" : a ? a.k : ""));
       V.td.ov = L[(i + d + L.length) % L.length];
       draw();
      };
      let Y = y + 42;
      if (a) {
       const pre = g.own ? 42 : 0, oww = g.own ? 60 : 0, kw = Math.min(w / 3, (w - pre - oww + (g.own ? 0 : 4)) / g.A.length), chip = (s, X0, k, me, c) => {
        box(X0, Y, k - 4, 26, m(c, me ? .35 : .86), 8);
        t(s, X0 + (k - 4) / 2, Y + 13, 12.5, me ? Wt : c, 600, "center");
       };
       if (g.own) t("Chair", x, Y + 13, 12, ow ? soft : Wt, 600);
       g.A.forEach((e, i) => {
        const X0 = x + pre + i * kw;
        chip(e.n, X0, kw, !ow && e === a, e.c);
        rd({
         a: e
        }, X0 + kw - 11, Y + 6, 1.6);
        H.door(g, e.k, X0 - 2, Y - 4, kw, 34);
       });
       if (g.own) {
        chip("Own", x + w - oww + 6, oww - 2, ow, g.c);
        H.door(g, "own", x + w - oww + 2, Y - 4, oww + 4, 34);
       }
       Y += 36;
      }
      if (!a || ow) {
       const E = ow ? [ g.own ] : g.E, rh = Math.min(120, (b - Y) / E.length);
       E.forEach(e => {
        const o = ws(e), bh = rh - 8;
        box(x - 4, Y, w + 8, bh, m(e.c, .8), 12);
        T(o.s, x + 10, Y + .27 * bh, 20, Wt, 600, w - 30);
        t(o.p, x + 10, Y + .56 * bh, 14, ink(.25));
        t(hv(o.h), x + 13 + mW(o.p, 14), Y + .54 * bh, 24, e.c, 600);
        hb(q, o, x + 10, Y + bh - 16, w - 110, 8, e.c);
        H.plus(q, e, x + w - 74, Y + bh - 38, 66, 30);
        Y += rh;
       });
       return;
      }
      const L = cs(a), c = cc(a);
      L.filter(o => o.done).forEach(o => {
       disc(x + 6, Y + 9, 5.5, a.c);
       seg(x + 3.5, Y + 9, x + 5.5, Y + 11.2, "#0a0b0e", 1.5);
       seg(x + 5.5, Y + 11.2, x + 9, Y + 6.8, "#0a0b0e", 1.5);
       T(o.s, x + 18, Y + 9, 13, ink(.3), 400, w - 18 - 120);
       t(o.u > 0 ? "done in " + hv(o.u) + (o.ok ? ", limit " + qf(o.h) : "") : "done", x + w, Y + 9, 12, o.ok ? a.c : soft, o.ok ? 600 : 400, "right");
       Y += 22;
      });
      if (!c) {
       t("Everything is handed in", x, Y + 22, 22, Wt, 600);
       return;
      }
      Y += big ? 8 : 2;
      const z = big ? 27 : 22, W_ = H.wr(c.s, z, w, 600).slice(0, 2);
      W_.forEach((s, i) => t(s, x, Y + .6 * z + i * z * 1.12, z, Wt, 600));
      Y += W_.length * z * 1.12 + (big ? 4 : 0);
      const z2 = big ? 40 : 30;
      t("in", x, Y + .6 * z2, big ? 20 : 16, ink(.25));
      t(hv(c.h), x + mW("in", big ? 20 : 16) + 8, Y + .52 * z2, z2, a.c, 600);
      if (c.u > 0) t(qf(c.u) + " h so far", x + w, Y + .6 * z2, 13, ink(.2), 400, "right");
      Y += z2 + (big ? 8 : 2);
      hb(q, c, x, Y, w, big ? 12 : 9, a.c, 6);
      Y += big ? 26 : 18;
      const nxt = L.filter(o => !o.done && !o.cur), rh = Math.min(big ? 46 : 34, (b - Y - nxt.length * (big ? 26 : 20) - (nxt.length ? 22 : 0)) / c.S.length);
      c.S.forEach(s => {
       const mm = Y + rh / 2, ck_ = !s.done && (s.cur || n34Run(a.o.id, s.g));
       if (s.cur) box(x - 5, Y, w + 10, rh - 2, m(a.c, .74), 10);
       disc(x + 8, mm, 7, s.done ? a.c : null, s.done ? null : s.cur ? Wt : m(a.c, .35), 1.5);
       if (s.done) {
        seg(x + 5, mm, x + 7.3, mm + 2.6, "#0a0b0e", 1.6);
        seg(x + 7.3, mm + 2.6, x + 11.5, mm - 2.8, "#0a0b0e", 1.6);
       }
       const two = rh >= 36 && !s.done;
       T(s.g, x + 24, mm - (two ? 7 : 0), 14, s.done ? soft : Wt, s.cur ? 600 : 400, w - 24 - (ck_ ? 120 : 56));
       if (two) T("Yours: " + s.me, x + 24, mm + 9, 11, ink(s.cur ? .15 : .4), 400, w - 24 - (ck_ ? 120 : 56));
       t("in " + hv(s.h), x + w - (ck_ ? 70 : 0), mm, 12.5, s.done ? soft : ink(.12), s.cur ? 600 : 400, "right");
       zone(x + 20, Y, w - 20, rh, s.done ? () => {} : () => n34Open(a.o.id, s.g));
       tag({
        k: s.cur ? "card" : "step",
        i: s.cur ? a.k : s.g
       });
       if (ck_) {
        V.kf = s.cur ? m(a.c, .4) : null;
        n34Key(q, a.c, a.o.id, s.g, x + w - 62, mm - 13, 60, 26, 1);
        V.kf = null;
        const k_ = hits[hits.length - 1];
        k_.y = Y;
        k_.h = rh;
       }
       zone(x - 8, Y, 30, rh, () => n32Tk(a, s));
       tag({
        k: "tick",
        i: s.g
       });
       Y += rh;
      });
      if (nxt.length) {
       Y += 4;
       t("Then", x, Y + 9, 12.5, soft, 600);
       Y += 18;
       nxt.forEach(o => {
        const r_ = big ? 26 : 20;
        if (Y + r_ > b + 4) return;
        T(o.s, x, Y + r_ / 2, 13.5, ink(.18), 400, w - 60);
        t("in " + hv(o.h), x + w, Y + r_ / 2, 13, a.c, 600, "right");
        Y += r_;
       });
      }
     }), ev2 = f => (q, x, y, w, h) => {
      const P_ = n35Plan(q), G_ = H.cats(q, P_);
      if (V.td.ok !== V.k) {
       V.td.ok = V.k;
       V.td.ov = null;
      }
      (V.td.ov ? page2 : f)(q, P_, G_, x, y, w, h, h > 520);
     }, C2 = mk(ev2);
     return {
      p1: PRI(9, 1, "cal", 1)
     };
    })()
   };
  })(), n30Draw = (G, D, J, c) => {
   V.swp = null;
   if (!V.n33) {
    V.n33 = 1;
    n34Init();
    return draw();
   }
   const {P, W_} = n23Year(G, D), S_ = V.n30 = n30Data(G, D, P), q = {
    ...n29Mk(G, D, P, n28Data(G, D), W_),
    ...S_,
    c
   };
   q.Wt = V.tn.wt;
   const nk = k => S_.C.filter(c => n34K(n34Run(c.id, c.g0)) === k).length, d0 = nk("done") || nk("busy") ? [ nk("done") && nk("done") + " ready for you", nk("busy") && nk("busy") + " with Claude" ].filter(Boolean).join(", ") : "";
   if (!V.di || V.di === V.d34) V.di = d0;
   V.d34 = d0;
   V.bare = true;
   X.save();
   try {
    n32.p1(q, 10, 8, 340, H - 15);
   } finally {
    X.restore();
   }
  };
  F10.m1 = FIG(G => {
   NOW = "#f0a878";
   HOT = "#e59c88";
   const P_ = C1P.groups;
   Object.assign(c1T, Object.fromEntries([ "Research", "Teaching", "Chair & Admin", "Personal" ].map((k, i) => [ k, l9C[0].pal[i] ])));
   G.col = P_.col;
   G.P_ = P_;
   G.L = G.L.filter(p => !c6P(p));
   if (!V.td) V.td = {
    pg: 1
   };
   z3L(G, 99);
   const L = j1P(G, 1);
   V.cl = Object.fromEntries(L.map(l => [ l.p.id, P_.col(l.p) ]));
   const D = c7D(G, L, P_);
   if (!ST.lt) l0Seed(G, D);
   l0Q(G, D, L);
   const J = l0Q(G, D, L);
   n25Go(G, D, J, 0);
  }, {
   ff: "lms",
   q: "jewel",
   nz: 1,
   nh: 1,
   nf: 1,
   bg: "#0a0b0e",
   sub: mix("#e6e9f0", "#0a0b0e", .36)
  });
  TR.one = 1;
  const e6 = (t, c, p, ...k) => {
   const {on, css, at, ...q} = p || {}, n = document.createElement(t);
   n.className = c || "";
   Object.assign(n, q);
   if (css) n.style.cssText = css;
   for (const a in at || {}) n.setAttribute(a, at[a]);
   for (const v in on || {}) n.addEventListener(v, on[v]);
   n.append(...k.flat(9).filter(x => null != x && false !== x));
   return n;
  }, b6 = (s, c, f, lab) => e6("button", c, {
   type: "button",
   textContent: s,
   ...lab ? {
    ariaLabel: lab
   } : {},
   on: {
    click: f
   }
  }), q6 = v => {
   const a = Math.round(4 * v) / 4;
   return a ? qf(a) : "0";
  }, pt6 = (p, T, s) => {
   const st = [];
   let er = "";
   s.split("\n").forEach((l, k) => {
    const x = l.trim();
    if (!x) return;
    const m = x.match(/^[-–•*]\s*(.+)$/);
    if (m) {
     if (!st.length) return er = er || `Line ${k + 1}: a subtask needs a stage above it`;
     const fi = /\(finished\)\s*$/i.test(m[1]), b = m[1].replace(/\s*\(finished\)\s*$/i, ""), n = b.match(/^(.*?)[,\s]+(\d+(?:[.,]\d+)?)\s*h$/i);
     const nm = (n ? n[1] : b).replace(/,\s*$/, "").trim();
     if (!nm) return er = er || `Line ${k + 1}: the name is missing`;
     st[st.length - 1].t.push({
      n: nm,
      h: n ? parseFloat(n[2].replace(",", ".")) : null,
      fi
     });
    } else {
     const ps = /\(passed\)\s*$/i.test(x);
     st.push({
      n: x.replace(/\s*\(passed\)\s*$/i, ""),
      ps,
      t: []
     });
    }
   });
   if (!st.length) er = er || "The tree is empty";
   if (er) return {
    er
   };
   const L = st.flatMap(s => s.t), left = [ ...T ], low = s => s.toLowerCase().replace(/\s+/g, " ");
   L.forEach(l => {
    const i = left.findIndex(t => low(t.n) === low(l.n));
    if (i >= 0) l.o = left.splice(i, 1)[0];
   });
   const all = T.map(t => t.id);
   L.forEach((l, i) => {
    if (l.o) return;
    const a = L[i - 1] && L[i - 1].o, b = L[i + 1] && L[i + 1].o, c = left.find(t => {
     const j = all.indexOf(t.id);
     return a && all[j - 1] === a.id || !a && 0 === j || b && all[j + 1] === b.id;
    });
    if (c) {
     l.o = c;
     l.r = 1;
     left.splice(left.indexOf(c), 1);
    }
   });
   const so = [ ...p.st.keys() ];
   st.forEach(s => {
    const i = so.findIndex(i => low(p.st[i].n) === low(s.n));
    if (i >= 0) s.o = so.splice(i, 1)[0];
   });
   st.forEach((s, k) => {
    if (null == s.o && so.includes(k)) {
     s.o = k;
     so.splice(so.indexOf(k), 1);
     s.r = 1;
    }
   });
   const nw = L.filter(l => !l.o).length, rn = L.filter(l => l.o && l.o.n !== l.n).length + st.filter(s => null != s.o && p.st[s.o].n !== s.n).length, hh = L.filter(l => l.o && null != l.h && Math.abs(l.h - l.o.h) > .01).length, mv = L.filter(l => l.o).map(l => l.o.id).join() !== T.filter(t => !left.includes(t)).map(t => t.id).join() || L.some(l => l.o && p.st[l.o.i] !== p.st[(st.find(s => s.t.includes(l)) || {}).o]), fi = L.filter(l => l.o && l.fi !== l.o.fin).length, ns = st.filter(s => null == s.o).length, ps = st.filter(s => null != s.o && s.ps !== ("passed" === p.st[s.o].g)).length, sg = so.length, A = [ [ nw, "new" ], [ rn, "renamed" ], [ hh, "other hours" ], [ left.length, "removed" ], [ fi, "finished or reopened" ], [ ns, "new stage" + (ns > 1 ? "s" : "") ], [ ps, "stage passed or open" ], [ sg, "stage" + (sg > 1 ? "s" : "") + " removed" ] ].filter(q => q[0]).map(q => q[0] + " " + q[1]);
   if (mv) A.push("moved");
   const lost = left.filter(t => t.d > .1);
   return {
    st,
    left,
    n: A.length,
    ms: A.length ? A.join(", ") + (lost.length ? `. ${q6(lost.reduce((a, t) => a + t.d, 0))} h done stay in the project` : "") : "No changes yet"
   };
  }, ap6 = (p, T, r) => {
   const old = p.st;
   r.left.forEach(t => {
    S.bk.forEach(b => {
     if (b.p === p.id && b.sk === t.id) b.sk = "-";
    });
    const be = ST.be[p.id];
    if (be[t.id]) {
     be["-"] = (be["-"] || 0) + be[t.id];
     delete be[t.id];
    }
   });
   const by = new Map(n6Tk(p).map(t => [ t.id, t ]));
   p.st = r.st.map(s => ({
    ...null != s.o ? old[s.o] : {},
    n: s.n,
    g: s.ps ? "passed" : "open",
    t: s.t.map(l => {
     const t = l.o ? by.get(l.o.id) : {
      id: n6Id(),
      h: l.h ?? 4,
      d: 0
     };
     t.n = l.n;
     if (l.o) {
      if (null != l.h && Math.abs(l.h - l.o.h) > .01) l.h === l.o.h0 ? delete n5E()[t.id] : n5E()[t.id] = l.h;
      if (l.fi !== l.o.fin) n5N()[t.id] = l.fi ? {
       o: 0
      } : 0;
     } else if (l.fi) n5N()[t.id] = {
      o: 0
     };
     return t;
    })
   }));
  };
  TR.dn = n6Dn;
  TR.d9 = n9D;
  TR.t = {
   n1T,
   n6E,
   n6Fz,
   n5Lf,
   doneP,
   n6Do,
   pt6,
   ap6,
   n7X
  };
  window.TR = TR;
  TR.init = () => {};
  return {};
 })());
 function home(t) {
  A.bg = BG;
  SC = 1;
  OX = 0;
  F10.m1(t);
  if (note) {
   const w = W - 32;
   X.save();
   box(16, H - 62, w, 46, V.tn ? V.tn.me : "#343a47", 14);
   tx(note, W / 2, H - 38.5, 15, V.tn ? V.tn.mt : "#ffffff", 500, "center", w - 24);
   X.restore();
  }
 }
 const pos = e => {
  const r = cv.getBoundingClientRect();
  return [ ((e.clientX - r.left) / r.width * W - (V.home ? OX : 0)) / (V.home ? SC : 1), (e.clientY - r.top) / r.width * W / (V.home ? SC : 1) ];
 };
 cv.onpointerdown = e => {
  const [x, y] = pos(e);
  cv.setPointerCapture(e.pointerId);
  const h = [ ...hits ].reverse().find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
  drag = h ? {
   x,
   y,
   tap: h.tap
  } : null;
 };
 cv.onpointerup = e => {
  const [x, y] = pos(e), d = drag;
  drag = null;
  if (d && Math.hypot(x - d.x, y - d.y) < 16) d.tap(x, y);
 };
 cv.onpointercancel = () => {
  drag = null;
  draw();
 };
 new ResizeObserver(draw).observe(cv);
 setInterval(() => {
  if (!drag) draw();
 }, 2e4);
 Promise.all([ ...new Set(D.map(d => d.ff)) ].flatMap(f => [ "400", "600" ].map(w => document.fonts.load(w + " 15px " + f)))).then(() => {
  for (const k in mid_) delete mid_[k];
  draw();
 });
 draw();
 window.TR.init();
 SY9.live = () => {
  S = JSON.parse(SY9.get("hours"));
  ST = JSON.parse(SY9.get("own"));
  past.length = 0;
  V.td = {};
  V.di = "";
  V.k45 = null;
  draw();
 };
 window.T = {
  get hits() {
   return hits;
  },
  V,
  draw,
  on,
  get S() {
   return S;
  },
  get A() {
   return A;
  },
  get pop() {
   return pop;
  }
 };
}