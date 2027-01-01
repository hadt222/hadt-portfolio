/* Dùng chung cho mọi trang: vẽ đường nối của mindmap/sơ đồ, mô phỏng từng bước,
   khung chạy code, quiz, tiến độ học (lưu trong localStorage của trình duyệt này). */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, NS = 'http://www.w3.org/2000/svg', issues = [];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };

/* ---------- Nền sáng / tối ---------- */
const th = $('#theme');
const label = () => { th.textContent = root.dataset.theme === 'dark' ? 'Nền sáng' : 'Nền tối' };
label();
th.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('fs-theme', root.dataset.theme) } catch {} label() };

/* ---------- Đường nối ---------- */
const P = (s, d, c, o = {}) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', c); p.setAttribute('stroke-width', o.w || 1.5); if (o.dash) p.setAttribute('stroke-dasharray', '5 3'); if (o.k) p.setAttribute('class', o.k); s.append(p); return p };
function draw(cv, k) {
  $$(':scope > svg.e, :scope > .lb, :scope > .gp', cv).forEach(x => x.remove());
  const o = cv.getBoundingClientRect(); if (!o.width) return;
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left - o.left - 1, r: r.right - o.left - 1, t: r.top - o.top - 1, b: r.bottom - o.top - 1, x: (r.left + r.right) / 2 - o.left - 1, y: (r.top + r.bottom) / 2 - o.top - 1 } };
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'e'); s.setAttribute('aria-hidden', 'true'); cv.prepend(s);
  const cap = (cv.closest('figure').querySelector('figcaption') || {}).textContent;
  if (cv.classList.contains('mm')) {
    const ct = $('.ct', cv), c = R(ct); if (getComputedStyle(cv).display !== 'grid') return;
    $$('.br', cv).forEach(b => {
      const L = b.parentNode.classList.contains('l'), kc = [...b.classList].find(x => /^(k-|s\d)/.test(x)), q = R($('.bl', b));
      const x0 = L ? c.l : c.r, x1 = L ? q.r : q.l, m = (x0 + x1) / 2;
      P(s, `M${x0} ${c.y}C${m} ${c.y} ${m} ${q.y} ${x1} ${q.y}`, 'var(--c)', { w: 2.4, k: kc });
      $$('.lf > span', b).forEach(f => { const g = R(f), a = L ? q.l : q.r, z = L ? g.r : g.l, n = (a + z) / 2; P(s, `M${a} ${q.y}C${n} ${q.y} ${n} ${g.y} ${z} ${g.y}`, 'var(--c)', { w: 1.1, k: kc }) });
    }); return;
  }
  s.innerHTML = `<defs><marker id="ar${k}" viewBox="0 0 8 8" refX="7.4" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--edge)"/></marker><marker id="as${k}" viewBox="0 0 8 8" refX=".6" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M8 0L0 4L8 8z" fill="var(--edge)"/></marker></defs>`;
  const N = {}; $$('.nd', cv).forEach(e => { const q = N[e.dataset.id] = R(e); q.row = +e.dataset.r; if (e.scrollWidth > e.clientWidth + 2) issues.push('node overflow: ' + e.textContent + ' @ ' + cap) });
  const E = JSON.parse(cv.dataset.e || '[]'), all = Object.values(N), pair = {}; E.forEach(e => { const y = [e.a, e.b].sort().join('|'); (pair[y] = pair[y] || []).push(e) });
  const hit = (x0, y0, x1, y1, A, B) => all.some(n => { if (n === A || n === B) return 0; for (let i = 1; i < 40; i++) { const t = i / 40, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (x > n.l - 3 && x < n.r + 3 && y > n.t - 3 && y < n.b + 3) return 1 } return 0 });
  let side = 0; const labs = [];
  E.forEach(e => {
    const A = N[e.a], B = N[e.b]; if (!A || !B) { issues.push('edge? ' + e.a + '->' + e.b + ' @ ' + cap); return }
    const pp = pair[[e.a, e.b].sort().join('|')], off = pp.length > 1 ? (pp.indexOf(e) * 2 - 1) * 9 : 0; let d, lx, ly;
    if (e.a === e.b) { d = `M${A.r} ${A.y - 6}c26 -4 26 16 0 12`; lx = A.r + 30; ly = A.y }
    else if (A.row === B.row) {
      const f = A.x < B.x, x0 = f ? A.r : A.l, x1 = f ? B.l : B.r, y = (A.y + B.y) / 2 + off;
      if (!hit(x0, A.y, x1, B.y, A, B)) { d = `M${x0} ${y}L${x1} ${y}`; lx = (x0 + x1) / 2; ly = e.t ? y - (pp.length > 1 && off > 0 ? -9 : 9) : y }
      else { const t = Math.max(A.b, B.b, ...all.filter(n => n.row === A.row).map(n => n.b)) + 17; d = `M${A.x} ${A.b}V${t}H${B.x}V${B.b}`; lx = (A.x + B.x) / 2; ly = t }
    } else {
      const dn = A.y < B.y, y0 = dn ? A.b : A.t, y1 = dn ? B.t : B.b, x0 = A.x + off, x1 = B.x + off;
      if (!hit(x0, y0, x1, y1, A, B)) { const m = (y0 + y1) / 2; d = Math.abs(x0 - x1) < 4 ? `M${x0} ${y0}L${x0} ${y1}` : `M${x0} ${y0}C${x0} ${m} ${x1} ${m} ${x1} ${y1}`; lx = (x0 + x1) / 2; ly = m; if (pp.length > 1 && e.t) lx += off > 0 ? 30 : -30 }
      else {
        const lo = Math.min(A.y, B.y), hi = Math.max(A.y, B.y), span = all.filter(n => n.y >= lo - 1 && n.y <= hi + 1), xr = Math.max(...span.map(n => n.r)) + 13 + 12 * side, xl = Math.min(...span.map(n => n.l)) - 13 - 12 * side,
          rh = hit(A.r, A.y, xr, A.y, A, B) || hit(B.r, B.y, xr, B.y, A, B), lh = hit(A.l, A.y, xl, A.y, A, B) || hit(B.l, B.y, xl, B.y, A, B), L = rh && !lh, x = L ? xl : xr; side++; if (rh && lh) issues.push('side route blocked ' + e.a + '->' + e.b + ' @ ' + cap);
        d = L ? `M${A.l} ${A.y}H${x}V${B.y}H${B.l}` : `M${A.r} ${A.y}H${x}V${B.y}H${B.r}`; lx = x; ly = (A.y + B.y) / 2; if (x < 4) issues.push('side route off left @ ' + cap); if (x > o.width - 4) issues.push('side route off canvas @ ' + cap);
      }
    }
    const p = P(s, d, 'var(--edge)', { dash: e.d }); if (!e.n) p.setAttribute('marker-end', `url(#ar${k})`); if (e.w) p.setAttribute('marker-start', `url(#as${k})`);
    if (e.t) { const l = document.createElement('div'); l.className = 'lb'; l.textContent = e.t; l.style.left = lx + 'px'; l.style.top = ly + 'px'; cv.append(l); labs.push([R(l), e.t]) }
  });
  labs.forEach(([q, t], i) => { if (q.l < -2 || q.r > o.width + 2) issues.push('label off canvas: ' + t + ' @ ' + cap); all.forEach(n => { if (q.l < n.r - 3 && q.r > n.l + 3 && q.t < n.b - 2 && q.b > n.t + 2) issues.push('label over node: ' + t + ' @ ' + cap) }); labs.slice(i + 1).forEach(([w, u]) => { if (q.l < w.r - 2 && q.r > w.l + 2 && q.t < w.b - 2 && q.b > w.t + 2) issues.push('labels collide: ' + t + ' / ' + u + ' @ ' + cap) }) });
  JSON.parse(cv.dataset.g || '[]').forEach(g => {
    const q = g.n.map(i => N[i]); if (q.some(z => !z)) { issues.push('group? ' + g.t + ' @ ' + cap); return }
    const e = document.createElement('div'); e.className = 'gp'; const p = 10, l = Math.min(...q.map(n => n.l)) - p, t = Math.min(...q.map(n => n.t)) - p - 2;
    e.style.cssText = `left:${l}px;top:${t}px;width:${Math.max(...q.map(n => n.r)) + p - l}px;height:${Math.max(...q.map(n => n.b)) + p - t}px`; const i = document.createElement('i'); i.textContent = g.t; e.append(i); cv.append(e);
  });
}
const cvs = $$('.cv'); window.__draw = () => { issues.length = 0; cvs.forEach(draw); return issues }; window.__issues = issues; window.__draw();
if (window.ResizeObserver) { const ws = new Map(); const ro = new ResizeObserver(es => es.forEach(e => { const w = Math.round(e.contentRect.width); if (ws.get(e.target) !== w) { ws.set(e.target, w); draw(e.target, cvs.indexOf(e.target)) } })); cvs.forEach(c => ro.observe(c)) }
document.fonts?.ready.then(() => cvs.forEach(draw));

/* ---------- Sơ đồ tuần tự: xem từng bước ---------- */
$$('figure.sq').forEach(f => {
  const st = $$('g.st', f); if (st.length < 3) return; let i = st.length;
  const c = document.createElement('div'); c.className = 'ctl'; c.innerHTML = '<button type="button" data-a="s" class="pri">Xem từng bước</button><button type="button" data-a="p" hidden>Bước trước</button><button type="button" data-a="n" class="pri" hidden>Bước tiếp</button><button type="button" data-a="all" hidden>Hiện tất cả</button><span class="tk"></span>';
  f.insertBefore(c, $('figcaption', f)); const b = Object.fromEntries($$('button', c).map(x => [x.dataset.a, x]));
  const show = on => { st.forEach((g, j) => { g.classList.toggle('off', on && j >= i); g.classList.toggle('now', on && j === i - 1) }); b.s.hidden = on; b.p.hidden = b.n.hidden = b.all.hidden = !on; b.p.disabled = i <= 1; b.n.disabled = i >= st.length; $('.tk', c).textContent = on ? `${i} / ${st.length}` : '' };
  b.s.onclick = () => { i = 1; show(true); b.n.focus() }; b.p.onclick = () => { i--; show(true) }; b.n.onclick = () => { i++; show(true) }; b.all.onclick = () => { i = st.length; show(false) };
});

/* ---------- Mô phỏng từng bước ---------- */
$$('.trace').forEach(t => {
  const S = JSON.parse(t.dataset.s), v = $$('.tv', t), [p, n] = $$('.ctl button', t); let i = 0;
  const show = () => {
    const s = S[i], pr = i ? S[i - 1].v : null;
    $$('.ln', t).forEach(l => l.classList.toggle('on', s.l.includes(+l.dataset.n)));
    v.forEach((c, j) => { c.innerHTML = s.v[j].map(x => `<span class="${pr && !pr[j].includes(x) ? 'new' : ''}">${x}</span>`).join('') || '<em>trống</em>' });
    $('.tn', t).innerHTML = s.t; $('.tk', t).textContent = `${i + 1} / ${S.length}`; p.disabled = !i; n.textContent = i === S.length - 1 ? 'Chạy lại' : 'Bước tiếp';
  };
  p.onclick = () => { i--; show() }; n.onclick = () => { i = i === S.length - 1 ? 0 : i + 1; show() }; show();
});

/* ---------- Khung chạy code ---------- */
const CON = `const out=(c,a)=>{const d=document.createElement('div');d.className=c;d.textContent=a.map(x=>f(x)).join(' ');document.body.append(d);scrollTo(0,1e6)};
const f=(v,n=0)=>{if(typeof v==='string')return n?"'"+v+"'":v;if(typeof v==='function')return '[Function '+(v.name||'ẩn danh')+']';if(v instanceof Error)return v.name+': '+v.message;if(v===null||typeof v!=='object')return typeof v==='bigint'?v+'n':String(v);if(n>3)return '...';if(Array.isArray(v))return '['+v.map(x=>f(x,n+1)).join(', ')+']';if(v instanceof Map)return 'Map{'+[...v].map(([a,b])=>f(a,n+1)+' => '+f(b,n+1)).join(', ')+'}';if(v instanceof Set)return 'Set{'+[...v].map(x=>f(x,n+1)).join(', ')+'}';if(v instanceof Date)return v.toISOString();if(v instanceof Promise)return 'Promise';const c=v.constructor&&v.constructor.name!=='Object'?v.constructor.name+' ':'';return c+'{ '+Object.entries(v).map(([k,x])=>k+': '+f(x,n+1)).join(', ')+' }'};
for(const k of ['log','info','debug','table'])console[k]=(...a)=>out('l',a);console.warn=(...a)=>out('w',a);console.error=(...a)=>out('e',a);
addEventListener('error',e=>out('e',[e.message]));addEventListener('unhandledrejection',e=>out('e',['Promise bị từ chối: '+(e.reason&&e.reason.message||e.reason)]));`;
const CSSC = '<style>body{margin:0;padding:12px 14px;background:#10181f;color:#d7e2ea;font:13px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}.e{color:#ff9d92}.w{color:#f3c66b}.m{color:#8ba0b0}table{border-collapse:collapse;margin:4px 0 12px}td,th{border:1px solid #33434f;padding:3px 9px;text-align:left}th{color:#8fd9c6}</style>';
const safe = c => c.replace(/<\/script/gi, '<\\/script'), js = c => JSON.stringify(c).replace(/</g, '\\u003c');
const DOC = {
  html: c => /<!doctype/i.test(c) ? c : `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{font:15px/1.5 system-ui,sans-serif;margin:16px;color:#16202a;background:#fff}</style>${c}</html>`,
  js: c => `<!doctype html><meta charset="utf-8">${CSSC}<body><script>${CON}<\/script><script type="module">${safe(c)}\n<\/script>`,
  react: c => `<!doctype html><meta charset="utf-8"><style>body{font:15px/1.5 system-ui,sans-serif;margin:16px;color:#16202a;background:#fff}button,input{font:inherit;padding:5px 10px}.er{color:#b03a2e}</style><div id="root">Đang tải React...</div><script>addEventListener('error',e=>{const d=document.createElement('p');d.className='er';d.textContent=e.message||'Không tải được thư viện, hãy kiểm tra mạng';document.body.append(d)},true)<\/script><script src="https://unpkg.com/react@18.3.1/umd/react.development.js"><\/script><script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js"><\/script><script src="https://unpkg.com/@babel/standalone@7.26.4/babel.min.js"><\/script><script type="text/babel" data-presets="react">const {useState,useEffect,useRef,useMemo,useReducer,useCallback,useContext,createContext,memo}=React;\n${safe(c)}\nReactDOM.createRoot(document.getElementById('root')).render(<App/>);<\/script>`,
  python: c => `<!doctype html><meta charset="utf-8">${CSSC}<body><div class="m" id="w">Đang tải Python...</div><script src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js" onerror="w.textContent='Không tải được Python, hãy kiểm tra mạng.'"><\/script><script>const add=(c,s)=>{const d=document.createElement('div');d.className=c;d.textContent=s;document.body.append(d)};(async()=>{const p=await loadPyodide();await p.loadPackagesFromImports(${js(c)},{messageCallback(){}});w.remove();p.setStdout({batched:s=>add('l',s)});p.setStderr({batched:s=>add('e',s)});try{await p.runPythonAsync(${js(c)})}catch(e){add('e',String(e.message).split('\\n').slice(-3).join('\\n'))}})()<\/script>`,
  sql: c => `<!doctype html><meta charset="utf-8">${CSSC}<body><div class="m" id="w">Đang tải PostgreSQL...</div><script type="module">const add=(c,s)=>{const d=document.createElement('div');d.className=c;d.textContent=s;document.body.append(d)};try{const {PGlite}=await import('https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.17/dist/index.js');const db=new PGlite();const rs=await db.exec(${js(c)});w.remove();for(const r of rs){if(!r.fields.length)continue;const t=document.createElement('table'),h=t.insertRow();r.fields.forEach(f=>{const x=document.createElement('th');x.textContent=f.name;h.append(x)});r.rows.forEach(o=>{const q=t.insertRow();r.fields.forEach(f=>{const v=o[f.name];q.insertCell().textContent=v===null?'NULL':v instanceof Date?v.toISOString().slice(0,10):typeof v==='object'?JSON.stringify(v):v})});document.body.append(t)}if(!rs.some(r=>r.fields.length))add('m','Xong, không có dòng nào trả về.')}catch(e){w.textContent='';add('e',e.message)}<\/script>`,
};
$$('.play').forEach(p => {
  const k = p.dataset.k, ta = $('textarea', p), po = $('.po', p), org = ta.value; let tm;
  const run = () => { const f = document.createElement('iframe'); f.title = 'Kết quả chạy'; f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals'); f.srcdoc = DOC[k](ta.value); po.replaceChildren(f) };
  const idle = () => { po.innerHTML = '<p class="hint">Bấm Chạy để xem kết quả.</p>' };
  $('[data-a=run]', p).onclick = run; $('[data-a=reset]', p).onclick = () => { ta.value = org; k === 'python' || k === 'sql' ? idle() : run() };
  if (k === 'html') ta.oninput = () => { clearTimeout(tm); tm = setTimeout(run, 400) };
  ta.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run() } };
  if (k === 'python' || k === 'sql' || k === 'react') idle();
  else if (window.IntersectionObserver) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run() } }, { rootMargin: '300px' }); io.observe(p) } else run();
});

/* ---------- Quiz ---------- */
$$('.quiz').forEach(q => {
  const F = $$('fieldset', q); let ok = 0, done = 0;
  F.forEach(f => $$('button', f).forEach(b => b.onclick = () => {
    if (f.dataset.d) return; f.dataset.d = 1; done++; const r = b.dataset.ok === '1'; ok += r;
    $$('button', f).forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ok') }); if (!r) b.classList.add('no');
    const w = $('.why', f); w.hidden = false; w.insertAdjacentHTML('afterbegin', `<b>${r ? 'Đúng.' : 'Chưa đúng.'}</b> `);
    $('.qs', q).textContent = done === F.length ? `Bạn đúng ${ok} trên ${F.length} câu.` : '';
  }));
});

/* ---------- Chép code ---------- */
$$('.cp').forEach(b => b.onclick = async () => { const t = b.closest('.code').querySelector('pre').textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Đã chép' } catch { const r = document.createRange(); r.selectNodeContents(b.closest('.code').querySelector('pre')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Đã chọn, bấm Ctrl/Cmd+C' } setTimeout(() => b.textContent = 'Chép', 1800) });

/* ---------- Tiến độ ---------- */
let learned = new Set(store.get('fs-done', []));
const mark = () => $$('[data-n]:not(body):not(.ln)').forEach(e => e.classList.toggle('dn', learned.has(+e.dataset.n)));
const db = $('#done');
if (db) {
  const n = +document.body.dataset.n, up = () => { const d = learned.has(n); db.setAttribute('aria-pressed', d); db.textContent = d ? 'Đã học' : 'Đánh dấu đã học'; mark() };
  db.onclick = () => { learned.has(n) ? learned.delete(n) : learned.add(n); store.set('fs-done', [...learned]); up() }; up();
  const cur = $('.line [aria-current]'); if (cur) { const o = $('.line'); o.scrollLeft = cur.offsetLeft - o.clientWidth / 2 }
  const hs = $$('main h2'), as = new Map($$('aside a').map(a => [a.getAttribute('href').slice(1), a])), dt = $('aside details');
  if (matchMedia('(max-width: 1080px)').matches) dt.open = false;
  let last; const spy = () => { let h = hs[0]; for (const x of hs) { if (x.getBoundingClientRect().top < 130) h = x; else break } const a = h && as.get(h.id); if (a && a !== last) { last?.classList.remove('on'); a.classList.add('on'); last = a } }; addEventListener('scroll', spy, { passive: true }); spy();
}

/* ---------- Mục lục ---------- */
if (window.FS) {
  const tot = Object.keys(FS.names).length, lis = $$('.grp li'), sp = $$('.big .lf > span'), q = $('#q'), rt = $('#route'); let path = -1;
  const prog = () => { const n = learned.size; $('.bar i').style.width = n / tot * 100 + '%'; $('#pt').textContent = n ? `Đã học ${n} / ${tot} bài` : 'Chưa đánh dấu bài nào'; mark() }; prog();
  addEventListener('pageshow', () => { learned = new Set(store.get('fs-done', [])); prog() });
  const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const upd = () => {
    const w = bare(q.value).split(/\s+/).filter(Boolean), pn = path >= 0 ? new Set(FS.paths[path].n) : null, vis = new Set();
    lis.forEach(l => { const t = bare(l.dataset.k), ok = w.every(x => t.includes(x)) && (!pn || pn.has(+l.dataset.n)); l.hidden = !ok; if (ok) vis.add(l.dataset.n) });
    sp.forEach(s => s.classList.toggle('dim', !vis.has(s.dataset.n))); $$('.grp').forEach(g => g.hidden = !g.querySelector('li:not([hidden])')); $('#nr').hidden = vis.size > 0;
    rt.hidden = path < 0; if (path >= 0) { const p = FS.paths[path]; rt.innerHTML = `<p>${p.d}. Học theo thứ tự:</p><ol>${p.n.map(n => `<li class="s${FS.names[n][2]}" data-n="${n}"><a href="${FS.names[n][1]}">${FS.names[n][0]}</a></li>`).join('')}</ol>`; mark() }
  };
  q.oninput = upd; $$('.chips button').forEach(b => b.onclick = () => { path = path === +b.dataset.p ? -1 : +b.dataset.p; $$('.chips button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.p === path)); upd() });
}
})();
