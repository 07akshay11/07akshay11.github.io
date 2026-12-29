(() => {
const D = JSON.parse(document.getElementById('d').textContent);
const main = document.getElementById('main');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const byId = Object.fromEntries(D.apps.map(a => [a.id, a]));
const WAYS = {
  industry: ['Industry', 'category', 'Pick a sector and see what I built for it'],
  domain: ['Business area', 'account_tree', 'Pick a business function, such as sales or logistics'],
  company: ['Company', 'domain', 'Pick a client to see everything built for them']
};
const HEAD = {industry: 'Choose an industry', domain: 'Choose a business area', company: 'Choose a company'};

document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
  Object.entries(D.icons).map(([n, p]) => `<symbol id="i-${n}" viewBox="0 -960 960 960"><path d="${p}"/></symbol>`).join('') + '</svg>');
const icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// orthogonal line with rounded corners
const line = p => {
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) {
    const [x, y] = [p[i], p[i + 1]];
    if (i + 2 >= p.length) { d += `L${x} ${y}`; break; }
    const a = Math.hypot(x - p[i - 2], y - p[i - 1]), b = Math.hypot(p[i + 2] - x, p[i + 3] - y), r = Math.min(8, a / 2, b / 2);
    if (!r) continue;
    d += `L${x - (x - p[i - 2]) / a * r} ${y - (y - p[i - 1]) / a * r}Q${x} ${y} ${x + (p[i + 2] - x) / b * r} ${y + (p[i + 3] - y) / b * r}`;
  }
  return d;
};
const LOOK = {m: ['#14326a', '#6ea6f7', ''], s: ['#0c1f45', '#9ccaff', '5 4'], x: ['#2a1a1c', '#ff9d6e', ''], e: ['#0a1734', '#7d8fb0', '']};
let uid = 0;
const arrow = (id, c) => `<marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" fill="${c}"/></marker>`;

const workflow = w => {
  const u = 'a' + uid++, mains = w.N.filter(n => n[4] === 'm').length;
  const path = w.E.filter(e => e[1]).map(e => e[0]).flat();
  const dur = Math.max(5, mains * 1.1);
  return `<svg viewBox="0 0 ${w.W} ${w.H}" style="max-width:${Math.round(w.W * 1.12)}px;min-width:${Math.min(Math.round(w.W * .8), 480)}px" role="img" aria-label="Workflow diagram: ${w.L.join(', then ')}"><defs>${arrow(u, '#6ea6f7')}${arrow(u + 's', '#7f9cd0')}</defs>
${w.E.map(([p, m]) => `<path d="${line(p)}" fill="none" stroke="${m ? '#6ea6f7' : '#7f9cd0'}" stroke-width="${m ? 2.4 : 1.6}"${m ? '' : ' stroke-dasharray="5 4"'} marker-end="url(#${m ? u : u + 's'})"/>`).join('')}
${calm || mains < 2 ? '' : `<circle r="5.5" fill="#fff" visibility="hidden"><set attributeName="visibility" to="visible" begin="0s"/><animateMotion dur="${dur}s" repeatCount="indefinite" path="${line(path)}"/></circle>`}
${w.N.map(([x, y, W, H, k, t, ic], i) => {
  const last = k === 'm' && i === mains - 1, [f, s, da] = LOOK[k], tx = ic ? x + 48 : x + W / 2;
  return `<g class="nd" data-i="${k === 'm' ? i : ''}"><rect class="bx" x="${x}" y="${y}" width="${W}" height="${H}" rx="8" fill="${last ? '#fff' : f}" stroke="${last ? '#fff' : s}" stroke-width="1.5"${da ? ` stroke-dasharray="${da}"` : ''}/>
${ic ? `<rect x="${x + 7}" y="${y + H / 2 - 16}" width="32" height="32" rx="7" fill="#2467e6"/><svg x="${x + 12}" y="${y + H / 2 - 11}" width="22" height="22" fill="#fff"><use href="#i-${ic}"/></svg>` : ''}
<text${ic ? '' : ' text-anchor="middle"'}${last ? ' style="fill:#0c2a66"' : k === 'e' ? ' style="fill:#c3d3ef"' : ''}>${t.map((r, j) => `<tspan x="${tx}" y="${y + H / 2 + 5 + (j - (t.length - 1) / 2) * 19}">${r}</tspan>`).join('')}</text></g>`;
}).join('')}</svg>`;
};

const chain = c => {
  const u = 'c' + uid++;
  return `<svg viewBox="0 0 ${c.W} ${c.H}" style="min-width:680px;max-width:980px" role="group" aria-label="How the Adani Cement apps depend on each other"><defs>${arrow(u, '#6ea6f7')}</defs>
${c.E.map((p, i) => `<path d="${line(p)}" fill="none" stroke="#6ea6f7" stroke-width="1.8" marker-end="url(#${u})"/>${calm || i % 2 ? '' : `<circle r="4" fill="#fff" visibility="hidden"><set attributeName="visibility" to="visible" begin="0s"/><animateMotion dur="3.6s" begin="${-i * .37}s" repeatCount="indefinite" path="${line(p)}"/></circle>`}`).join('')}
${c.N.map(([x, y, W, H, id, t, ic]) => `<a href="#company/adani-cement/${id}" class="nd"><rect class="bx" x="${x}" y="${y}" width="${W}" height="${H}" rx="8" fill="#14326a" stroke="#6ea6f7" stroke-width="1.5"/><svg x="${x + 10}" y="${y + H / 2 - 11}" width="22" height="22" fill="#9ccaff"><use href="#i-${ic}"/></svg><text style="font-size:14.5px">${t.map((r, j) => `<tspan x="${x + 39}" y="${y + H / 2 + 5 + (j - (t.length - 1) / 2) * 17}">${r}</tspan>`).join('')}</text></a>`).join('')}</svg>`;
};
const chainBlock = () => `<section class="wf"><h3>How the Adani Cement apps depend on each other</h3><p class="lead" style="font-size:18px">Places and roles come first. Customers, vendors and warehouses build on them, and trucks, order release and freight rates build on those. Prices follow the same places and roles. Select an app to open it.</p>
<div class="board night" tabindex="0" role="region" aria-label="Diagram" style="margin-top:16px">${chain(D.chainW)}</div></section>`;

// layered solution architecture, drawn in HTML so that it also works on a phone
const tag = (ic, t, s) => `<li>${icon(ic)}<span><b>${t}</b>${s ? `<i>${s}</i>` : ''}</span></li>`;
const layer = (t, note, body, k = '') => `<div class="layer ${k}"><div class="lt"><b>${t}</b><span>${note}</span></div><div class="lb">${body}</div></div>`;
const tags = l => `<ul class="tags">${l.map(x => tag(...x)).join('')}</ul>`;
const stack = (layers, cross) => `<div class="stack night"><div class="layers">${layers.join('')}</div><aside>${cross.map(([t, l]) => `<div><b>${t}</b><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</aside></div>`;
const name = b => [b[0], Array.isArray(b[1]) ? b[1].join(' ') : b[1], b[2]];
const solution = a => stack([
  layer('Users', 'Who works in it', tags(a.u.map(u => ['person', u]))),
  layer('Channels', 'How they reach it', tags(a.T.rows[0][1].map(name))),
  layer('Business process', `${a.w.length} workflow${a.w.length > 1 ? 's' : ''}`, a.w.map(w => `<div class="flow"><b>${w.n}</b><ol>${w.L.map(s => `<li>${s}</li>`).join('')}</ol></div>`).join(''), 'proc'),
  layer('Application services', 'Shared by every step', tags([['dynamic_form', 'Forms and checks'], ['approval', 'Approvals and routing'], ['dashboard', 'Lists and dashboards'], ['mail', 'E-mail alerts']])),
  ...(a.T.svc.length ? [layer('Business services', 'Written for this app', tags(a.T.svc.map(name)), 'own')] : []),
  layer('Business data', 'Main records', `<ul class="ents">${a.T.ent.map(e => `<li>${e}</li>`).join('')}</ul>`),
  ...(a.T.ext.length ? [layer('Connected systems', 'Outside the app', tags(a.T.ext.map(name)), 'out')] : [])
], a.T.cross);

// technical architecture: tiers from top to bottom, build tools on the left, outside systems on the right
const technical = (s, label) => {
  const u = 't' + uid++, BW = 186, G = 10, P = 12, hOf = b => 24 + b[1].length * 16 + 13, right = s.ext.length > 0;
  const LX = 8, LW = BW + P * 2 - 20, CX = LX + LW + 62, CW = 34 + BW * 3 + G * 2 + P * 2, bx0 = CX + 34 + P, RX = CX + CW + 74, RW = BW + P * 2 - 8;
  const W = right ? RX + RW + 8 : CX + CW + 12;
  let o = '', y = 14; const pos = [];
  const box = (b, x, by, w, h, k) => k === 'd'
    ? `<g class="nd"><rect class="bx" x="${x}" y="${by}" width="${w}" height="${h}" fill="none"/><path d="M${x} ${by + 7}v${h - 14}a${w / 2} 7 0 0 0 ${w} 0v${14 - h}" fill="#0f3f8f" stroke="#6ea6f7" stroke-width="1.2"/><ellipse cx="${x + w / 2}" cy="${by + 7}" rx="${w / 2}" ry="7" fill="#2f7be0" stroke="#6ea6f7" stroke-width="1.2"/><text class="hd" text-anchor="middle" x="${x + w / 2}" y="${by + 32}">${b[1].join(' ')}</text><text class="sm" text-anchor="middle" x="${x + w / 2}" y="${by + 48}">${b[2]}</text></g>`
    : `<g class="nd"><rect class="bx" x="${x}" y="${by}" width="${w}" height="${h}" rx="6" fill="${k === 'o' ? '#fff' : '#14326a'}" stroke="${k === 'o' ? '#fff' : '#6ea6f7'}" stroke-width="1.2"/><svg x="${x + 8}" y="${by + h / 2 - 10}" width="20" height="20" fill="${k === 'o' ? '#1a56c4' : '#9ccaff'}"><use href="#i-${b[0]}"/></svg>${b[1].map((l, i) => `<text x="${x + 34}" y="${by + 21 + i * 16}" class="hd"${k === 'o' ? ' style="fill:#0c2a66"' : ''}>${l}</text>`).join('')}<text class="sm" x="${x + 34}" y="${by + 21 + b[1].length * 16}"${k === 'o' ? ' style="fill:#3a5078"' : ''}>${b[2]}</text></g>`;
  const zone = (t, x, zy, w, h, f = '#ffffff0d') => `<rect x="${x}" y="${zy}" width="${w}" height="${h}" rx="10" fill="${f}" stroke="#ffffff38"/><text class="hd" x="${x + P}" y="${zy + 21}" style="fill:#8fc0ff">${t}</text>`;
  const grid = (t, list, k, own) => {
    const rows = []; for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));
    const hs = rows.map(r => k === 'd' ? 60 : Math.max(...r.map(hOf))), h = 32 + hs.reduce((a, b) => a + b + G, -G) + P;
    o += zone(t, CX + 34, y, CW - 34, h, k === 'd' ? '#2467e61f' : undefined);
    let by = y + 32, n = 0;
    rows.forEach((r, i) => { r.forEach((b, j) => { o += box(b, bx0 + j * (BW + G), by, BW, hs[i], k || (own && n >= own ? 'o' : '')); n++; }); by += hs[i] + G; });
    pos.push([y, y + h]); y += h + 44;
  };
  s.rows.forEach((r, i) => { if (i === 1) y += 6; grid(r[0], r[1], '', r[2]); });
  grid('Data', s.data, 'd');
  const end = y - 44, R = s.rows.length, run = pos[2], intg = R > 3 ? pos[3] : null, dat = pos[R];
  const step = (n, x, yy) => `<circle cx="${x}" cy="${yy}" r="10.5" fill="#fff"/><text class="hd" x="${x}" y="${yy + 5}" text-anchor="middle" style="fill:#0c2a66;font-size:13.5px">${n}</text>`;
  let dots = 0; const no = n => s.steps.slice(0, n).filter(v => v[1]).length;
  const wire = (d, l, n, x, yy, side) => { const v = s.steps[n - 1]; o += `<path d="${d}" fill="none" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"${n === 8 ? ' stroke-dasharray="6 4"' : ''}/>${calm ? '' : `<circle r="4" fill="#fff" visibility="hidden"><set attributeName="visibility" to="visible" begin="0s"/><animateMotion dur="2.6s" begin="${-dots++ * .45}s" repeatCount="indefinite" path="${d}"/></circle>`}${n ? step(no(n), x, yy) : ''}${l ? `<text class="sm" x="${side ? x : x + 17}" y="${side ? yy - 17 : yy + 5}"${side ? ' text-anchor="middle"' : ''} style="fill:#fff">${l}</text>` : ''}`; };
  const L = n => (s.steps[n - 1] || [''])[0], cx = CX + 34 + (CW - 34) / 2;
  wire(`M${cx - 60} ${pos[0][1] + 2}V${pos[1][0] - 5}`, L(1), 1, cx - 34, (pos[0][1] + pos[1][0]) / 2);
  wire(`M${cx - 60} ${pos[1][1] + 2}V${run[0] - 5}`, L(2), 2, cx - 34, (pos[1][1] + run[0]) / 2);
  // save: down the inner lane on the left, past the integration tier
  const lane = CX + 16, ry = (run[0] + run[1]) / 2, dyy = (dat[0] + dat[1]) / 2;
  wire(`M${CX + 32} ${ry + 14}H${lane}V${dyy}H${CX + 29}`, '', 4, lane, (run[1] + dat[0]) / 2);
  if (intg) {
    wire(`M${cx - 60} ${run[1] + 2}V${intg[0] - 5}`, L(5), 5, cx - 34, (run[1] + intg[0]) / 2);
    wire(`M${cx - 60} ${intg[1] + 2}V${dat[0] - 5}`, L(6), 6, cx - 34, (intg[1] + dat[0]) / 2);
  }
  // platform boundary, drawn behind through opacity
  const by0 = pos[1][0] - 12;
  o = `<rect x="${CX}" y="${by0}" width="${CW + 10}" height="${end - by0 + 12}" rx="14" fill="#ffffff08" stroke="#6ea6f7" stroke-dasharray="7 6"/>` + o;
  const side = (t, list, x, w, y0, y1) => {
    const hs = list.map(hOf), sum = hs.reduce((a, b) => a + b, 0), gap = Math.min(22, list.length > 1 ? (y1 - y0 - 32 - P - sum) / (list.length - 1) : 0), h = 32 + P + sum + gap * (list.length - 1), top = Math.max(y0, Math.min((y0 + y1 - h) / 2, y1 - h));
    o += zone(t, x, top, w, h); let yy = top + 32;
    list.forEach((b, i) => { o += box(b, x + 8, yy, w - 16, hs[i]); yy += hs[i] + gap; });
    return [top, top + h];
  };
  const l = side(s.side ? s.side[0] : 'Build and run', s.left, LX, LW, pos[1][0], end), ly = Math.max(l[0] + 40, Math.min(ry - 26, l[1] - 30));
  wire(`M${LX + LW + 3} ${ly}H${CX + 29}`, s.side ? s.side[1] : 'Deploy', 0, LX + LW + 31, ly + 7, 1);
  if (right) {
    const r = side('Outside systems', s.ext, RX, RW, pos[0][0], end), e0 = CX + CW + 2, m = e0 + 50, src = intg || run, cl = v => Math.max(r[0] + 42, Math.min(v, r[1] - 34));
    const to = (yy, a) => Math.abs(cl(yy) - yy) < 4 ? `M${e0} ${yy}H${RX - 5}` : `M${e0} ${yy}H${m + a}V${cl(yy)}H${RX - 5}`;
    if (s.direct) wire(to(ry, 0), L(3), 3, e0 + 26, ry, 1);
    const sy = (src[0] + src[1]) / 2 - (s.back ? 26 : 0);
    wire(to(sy, 0), L(7), 7, e0 + 26, sy, 1);
    if (s.back) { const yy = sy + 60, c = cl(yy), d = Math.abs(c - yy) < 4 ? `M${RX - 2} ${yy}H${e0 + 5}` : `M${RX - 2} ${c}H${m + 12}V${yy}H${e0 + 5}`; const two = L(8).split(', '); wire(d, two[0], 8, e0 + 26, yy, 1); if (two[1]) o += `<text class="sm" x="${e0 + 26}" y="${yy + 25}" text-anchor="middle" style="fill:#fff">${two[1]}</text>`; }
  }
  return `<div class="board night tight" tabindex="0" role="region" aria-label="Diagram"><svg viewBox="0 0 ${W} ${end + 16}" style="max-width:${W}px;min-width:${Math.round(W * .9)}px" role="img" aria-label="${label}: ${s.rows.map(z => z[0] + ' with ' + z[1].map(b => b[1].join(' ')).join(', ')).join('; ')}; data: ${s.data.map(b => b[1].join(' ') + ' on ' + b[2]).join(', ')}${right ? '; outside systems: ' + s.ext.map(b => b[1].join(' ')).join(', ') : ''}"><defs>${arrow(u, '#9ccaff')}</defs>${o}</svg></div>
<ol class="walk">${s.steps.filter(v => v[1]).map((v, i) => `<li><span class="n">${i + 1}</span><p>${v[1]}</p></li>`).join('')}</ol>`;
};
const table = (head, rows) => `<div class="tw" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td data-h="${head[i]}">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const facts = o => `<dl class="facts">${Object.entries(o).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const appArch = a => `<section class="wf"><h3>Solution architecture</h3><p class="lead sml">What the solution is made of, from the people who use it down to the systems it talks to.</p><div class="gap">${solution(a)}</div></section>
<section class="wf"><h3>Technical architecture</h3><p class="lead sml">${a.id === 'price' ? 'The running parts, what each one does' : 'The running parts, what each is built with'}, and the numbered path of one request.</p><ul class="tech">${a.T.stack.map(t => `<li>${t}</li>`).join('')}</ul>${technical(a.T, 'Technical architecture of ' + a.t)}${facts(a.T.note)}</section>
${a.T.uses.length ? `<section class="wf"><h3>Interfaces</h3>${table(['System', 'Direction', 'What it does', 'How it connects'], a.T.uses)}</section>` : ''}`;

// message diagram between systems
const sequence = (who, msgs, label) => {
  const W = Math.max(940, who.length * 216), col = W / who.length, X = i => col * (i + .5), top = 66, gap = 58, H = top + msgs.length * gap + 26, u = 'q' + uid++;
  return `<svg viewBox="0 0 ${W} ${H}" style="min-width:640px" role="img" aria-label="${label}"><defs>${arrow(u, '#9ccaff')}</defs>
${who.map(([ic, t], i) => `<path d="M${X(i)} 50V${H}" stroke="#ffffff40" stroke-width="1.5" stroke-dasharray="4 5"/><rect x="${X(i) - 92}" y="4" width="184" height="46" rx="8" fill="${i === 1 ? '#fff' : '#14326a'}" stroke="#6ea6f7"/><svg x="${X(i) - 80}" y="16" width="22" height="22" fill="${i === 1 ? '#1a56c4' : '#9ccaff'}"><use href="#i-${ic}"/></svg><text class="hd" x="${X(i) - 50}" y="32"${i === 1 ? ' style="fill:#0c2a66"' : ''}>${t}</text>`).join('')}
${msgs.map(([a, b, t], i) => {
  const y = top + i * gap + 34, n = `<circle cx="${X(a)}" cy="${y}" r="12" fill="#2467e6"/><text x="${X(a)}" y="${y + 5}" text-anchor="middle" class="hd" style="font-size:14px">${i + 1}</text>`;
  if (a === b) return `<rect x="${X(a) + 18}" y="${y - 17}" width="${t.length * 7.4 + 22}" height="34" rx="17" fill="#14326a"/>${n}<text x="${X(a) + 29}" y="${y + 5}">${t}</text>`;
  const s = b > a ? 1 : -1, d = `M${X(a) + 14 * s} ${y}H${X(b) - 3 * s}`;
  return `<path d="${d}" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"/>${calm ? '' : `<circle r="4" fill="#fff" visibility="hidden"><set attributeName="visibility" to="visible" begin="0s"/><animateMotion dur="2.6s" begin="${-i * .3}s" repeatCount="indefinite" path="${d}"/></circle>`}${n}<text x="${(X(a) + X(b)) / 2}" y="${y - 9}" text-anchor="middle">${t}</text>`;
}).join('')}</svg>`;
};

const crumbs = parts => `<div class="crumb" role="navigation" aria-label="You are here">${parts.map((p, i) => i < parts.length - 1 ? `<a href="${p[1]}">${p[0]}</a>${icon('chevron_right')}` : `<span>${p[0]}</span>`).join('')}</div>`;
const pad = h => `<section class="pad"><div class="in">${h}</div></section>`;

const start = m => `<header class="pad night"><div class="in"><h1 tabindex="-1">Business apps I have built</h1><p class="lead">Open any app to see the need, what I built, my part and the workflow.</p><dl class="nums">${[[D.apps.length, 'apps'], ['240+', 'workflows'], ['14', 'clients'], ['20,000+', 'users']].map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></div></header>`;
const row = (h, a, who) => `<a class="use" href="${h}">${icon(a.ic)}<div><b class="f">${a.t}</b>${who ? `<em>${/^Other apps/.test(who) ? '' : who}</em>` : ''}<p>${a.sh}</p></div>${icon('chevron_right')}</a>`;
const own = a => a.k === 'Ready-made solution' ? 'For ' + (/^[A-Z][a-z]/.test(a.x) ? a.x[0].toLowerCase() + a.x.slice(1) : a.x) : a.x;
const OWN = ['zino', 'ready-made-solutions'];
const tile = m => g => `<a class="tile${m === 'company' ? ' co' : ''}" href="#${m}/${g[0]}">${m === 'company' ? `<div class="plate">${D.logos[g[0]] ? `<img${g[0] === 'antrix' ? ' class="dk"' : ''} src="${D.logos[g[0]]}" alt="">` : icon(g[2])}</div>` : icon(g[2])}<b class="f">${g[1]}</b><span>${g[3]}</span><em>${count(g[4].length, 'app')}</em></a>`;
const tiles = m => m === 'company' ? `<div class="tiles">${D.G[m].filter(g => !OWN.includes(g[0])).map(tile(m)).join('')}</div><h3 class="sub2">Also designed and built</h3><div class="tiles">${D.G[m].filter(g => OWN.includes(g[0])).map(tile(m)).join('')}</div>` : `<div class="tiles">${D.G[m].map(tile(m)).join('')}</div>`;
const groups = m => start(m) + pad(`<div class="find"><div class="sw" role="group" aria-label="Show apps by">${Object.entries(WAYS).map(([k, [t]]) => `<a href="#${k}"${k === m ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</div><label class="sb">${icon('search')}<input id="q" type="search" autocomplete="off" placeholder="Search: SAP, loan, warehouse" aria-label="Search the apps"></label></div><h2 class="vh" id="list" tabindex="-1">${HEAD[m]}</h2><div id="out" aria-live="polite">${tiles(m)}</div>`);
const homeOf = {}; D.G.industry.forEach(g => g[4].forEach(i => homeOf[i] = g));
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const bag = Object.fromEntries(D.apps.map(a => { const area = D.G.domain.find(g => g[4].includes(a.id)); return [a.id, plain([a.t, a.x, a.sh, a.need, ...a.p, ...a.r, ...a.v.map(v => v[1]), ...a.y.map(v => v[1]), ...a.u, a.s || '', homeOf[a.id][1], area ? area[1] : '', ...a.w.flatMap(w => [w.n, ...w.L])].join(' '))]; }));
const search = (q, m) => {
  const w = plain(q).split(/\s+/).filter(Boolean), out = document.getElementById('out');
  if (!w.length) { out.innerHTML = tiles(m); return; }
  const hits = D.apps.filter(a => w.every(x => bag[a.id].includes(x))).sort((a, b) => w.every(x => plain(b.t).includes(x)) - w.every(x => plain(a.t).includes(x)));
  out.innerHTML = hits.length ? `<p class="hit">${count(hits.length, 'app')} found</p><div class="uses">${hits.map(a => row(`#industry/${homeOf[a.id][0]}/${a.id}`, a, own(a))).join('')}</div>` : '<p class="hit">No app matches that. Try a shorter word, such as “order” or “vendor”.</p>';
};
const uses = (m, g) => pad(`${crumbs([['All apps', '#' + m], [g[1]]])}${m === 'company' && D.logos[g[0]] ? `<div class="plate top"><img${g[0] === 'antrix' ? ' class="dk"' : ''} src="${D.logos[g[0]]}" alt="${g[1]} logo"></div>` : ''}<h2 tabindex="-1">${g[1]}</h2><p class="lead">${g[3]}.</p>
<div class="uses">${g[4].map(i => byId[i]).map(a => row(`#${m}/${g[0]}/${a.id}`, a, m === 'company' && a.k !== 'Ready-made solution' ? '' : own(a))).join('')}</div>${g[0] === 'cement' || g[0] === 'adani-cement' ? chainBlock() : ''}`);
const key = w => {
  const has = k => w.N.some(n => n[4] === k);
  return `<div class="key"><span>Main path</span>${has('s') ? '<span class="s">Extra step</span>' : ''}${has('x') ? '<span class="x">Needs fixing</span>' : ''}${has('e') ? '<span class="e">Ends here</span>' : ''}</div>`;
};
const app = (m, g, a) => {
  const L = g[4], i = L.indexOf(a.id), go = (j, ic) => L[j] ? `<a class="btn" href="#${m}/${g[0]}/${L[j]}">${ic ? '' : icon('arrow_back')}${byId[L[j]].t}${ic ? icon('arrow_forward') : ''}</a>` : '<span></span>';
  return pad(`${crumbs([['All apps', '#' + m], [g[1], `#${m}/${g[0]}`], [a.t]])}
<div class="apph">${icon(a.ic)}<div><h2 tabindex="-1">${a.t}</h2><h4>${own(a)}</h4></div></div>${a.z ? `<div class="stats">${a.z.map(z => `<p class="status">${icon(z[0])}${z[1]}</p>`).join('')}</div>` : ''}
<div class="trio"><div><h3>The need</h3><p>${a.need}</p></div><div><h3>What I built</h3><p>${a.say}</p></div><div><h3>My part</h3><p>${a.mine}</p></div></div>
${a.res ? `<div class="resl">${icon('verified')}<p><b>Result${g[4].length > 1 && !/^Rebuilt/.test(a.res) ? ' of the whole programme' : ''}</b>${a.res}</p></div>` : ''}
${a.w.map(w => `<section class="wf"><h3>${a.w.length > 1 ? w.n + ' workflow' : 'Workflow'}</h3><div class="pane${w.W > 600 ? ' wide' : ''}" style="--d:${Math.max(400, Math.round(w.W * 1.1) + 48)}px"><div><div class="board night" tabindex="0" role="region" aria-label="Diagram">${workflow(w)}</div>${w.N.length > w.L.length ? key(w) : ''}</div><ol class="steps">${w.L.map((t, k) => `<li data-i="${k}"><span class="n">${k + 1}</span><div><b>${t}</b><p>${w.D[k]}</p></div></li>`).join('')}</ol></div></section>`).join('')}
${a.r.length ? `<section class="wf rul"><h3>Rules built in</h3><ul>${a.r.map(r => `<li>${r}</li>`).join('')}</ul></section>` : ''}${a.more.length || a.s ? `<section class="wf"><h3>More about this app</h3><div class="more" style="margin-top:10px">${a.more.map(p => `<p>${p}</p>`).join('')}${a.s ? `<p><b>Screens and reports:</b> ${a.s}.</p>` : ''}</div></section>` : ''}
<details class="arc"><summary>${icon('architecture')}<div><b>Architecture</b><span>For technical readers: solution, technical parts and interfaces</span></div>${icon('chevron_right')}</summary>${appArch(a)}</details>
<div class="after">${go(i - 1)}${go(i + 1, 1)}</div>`);
};
const seq = (h, p, who, msgs) => `<section class="seq"><h4 class="f">${h}</h4><p>${p}</p><div class="board night" tabindex="0" role="region" aria-label="Diagram">${sequence(who, msgs, 'Sequence diagram, ' + h + ': ' + msgs.map(m => m[2]).join(', then '))}</div></section>`;
const PIPE = [['table_rows', 'Request contract', 'Field names and types'], ['rule', 'Rules', 'Refuse bad data early'], ['code', 'Python step', 'Reads and writes data'], ['send', 'Publish', 'Calls SAP or a service'], ['reply', 'Response', 'JSON back to the app']];
const pipe = l => `<ol class="pipe night">${l.map(([ic, t, d]) => `<li>${icon(ic)}<b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;
const VIEWS = [['solution', 'Solution'], ['technical', 'Technical'], ['integration', 'Integration'], ['data', 'Data'], ['security', 'Security'], ['deployment', 'Deployment'], ['decisions', 'Decisions'], ['platform', 'Platform upgrade'], ['ai', 'AI']];
const view = (id, t, p, body) => `<section class="view" id="v-${id}"><h3 tabindex="-1">${t}</h3><p class="lead sml">${p}</p>${body}</section>`;
const appTag = (id, ic, t) => `<li><a href="#company/adani-cement/${id}">${icon(ic)}<span><b>${t}</b></span></a></li>`;
const cap = (t, l) => `<div class="cap"><b>${t}</b><ul class="tags">${l.map(x => appTag(...x)).join('')}</ul></div>`;
const programme = () => stack([
  layer('Users', 'Inside and outside', tags([['person', 'Sales officers'], ['how_to_reg', 'Regional approvers'], ['engineering', 'Logistics teams'], ['account_balance', 'Finance'], ['verified_user', 'Master data team'], ['admin_panel_settings', 'Central support'], ['storefront', 'Dealers and retailers'], ['local_shipping', 'Transporters']])),
  layer('Channels', 'One web app', tags([['laptop_mac', 'Desktop web'], ['mobile', 'Mobile web'], ['sms', 'SMS codes'], ['draw', 'Signing link'], ['mail', 'E-mail']])),
  layer('Business apps', '14 apps in five areas', `<div class="caps">${cap('Customers', [['dealer', 'person_add', 'Dealers'], ['retailer', 'storefront', 'Retailers'], ['ars', 'verified', 'Authorised retailers'], ['non-trade', 'domain', 'Non-trade'], ['ship-to', 'add_location', 'Ship-to'], ['customer-change', 'edit_note', 'Customer changes']])}${cap('Vendors and trucks', [['vendor', 'handshake', 'Vendors'], ['truck', 'local_shipping', 'Trucks']])}${cap('Warehouses', [['warehouse-rent', 'request_quote', 'Rent and handling'], ['warehouse-plant', 'warehouse', 'Plant codes']])}${cap('Orders, prices and freight', [['order-release', 'task_alt', 'Order release'], ['price', 'sell', 'Prices'], ['freight', 'route', 'Freight rates']])}${cap('Foundation', [['geography', 'map', 'Geography and roles']])}</div>`, 'proc'),
  layer('Shared services', 'Built once, used by many', tags([['content_copy', 'Duplicate check'], ['map', 'Location lookup', 'DIGIPIN to sales area'], ['badge', 'Approver lookup', 'By role and place'], ['fact_check', 'Tax and bank checks'], ['document_scanner', 'Document reading', 'AI, user confirms'], ['database', 'SAP posting', 'With error return'], ['notifications', 'Reminders'], ['swap_horiz', 'Delegation']]), 'own'),
  layer('Platform services', 'Zino low-code platform', tags([['account_tree', 'Workflow engine'], ['dynamic_form', 'Forms and rules'], ['approval', 'Approvals'], ['dashboard', 'Lists and dashboards'], ['bolt', 'Job runner'], ['folder', 'Documents']])),
  layer('Master data', 'One shared source', `<ul class="ents">${['Customer', 'Ship-to site', 'Vendor', 'Warehouse and plant', 'Truck', 'Transporter', 'Sales geography', 'Role and position', 'Freight rate'].map(e => `<li>${e}</li>`).join('')}</ul>`),
  layer('Connected systems', 'Outside the platform', tags(D.REF.ext.map(name)), 'out')
], [['Security', ['JWT sign-in', 'Role by place', 'One-time passwords', 'Secrets vault']], ['Operations', ['Activity logs', 'Service run logs', 'Change logs', 'Scheduled jobs']], ['Delivery', ['Versioned services', 'Staging and production', 'Config kept by date']]]);

// where data rests and how it moves
const dataView = () => {
  const u = 'd' + uid++, N = [
    ['edit_document', 'App form', 'User input', 10, 40], ['database', 'Request record', 'MongoDB, JSON', 250, 40, 1], ['database', 'Staging tables', 'PostgreSQL', 490, 40, 1], ['database', 'Master tables', 'PostgreSQL', 730, 130, 2], ['apps', 'All apps', 'Look-ups and lists', 970, 40],
    ['database', 'SAP', 'System of record', 10, 220], ['table_rows', 'IDoc queue', 'PostgreSQL', 250, 220, 1], ['data_object', 'SAP replies', 'PostgreSQL', 490, 220, 1], ['query_stats', 'Reports', 'Read only views', 970, 130], ['history', 'Change logs', 'Old and new values', 970, 220, 1],
    ['map', 'Places and roles', 'PostgreSQL', 730, 310, 1]];
  const E = [[0, 1, 'Submit'], [1, 2, 'Approve'], [2, 3, 'Code returned'], [3, 4], [3, 8], [3, 9], [5, 6, 'IDoc'], [6, 7, 'Fetch'], [7, 3, 'Split'], [10, 3]];
  const w = 170, h = 56, m = i => [N[i][3], N[i][4] + h / 2];
  const P = E.map(([a, b]) => { const [ax, ay] = m(a), [bx, by] = m(b); return a === 10 ? `M${ax + w / 2} ${ay - h / 2}V${by + h / 2 + 5}` : ay === by ? `M${ax + w} ${ay}H${bx - 5}` : `M${ax + w} ${ay}H${ax + w + (bx - ax - w) / 2}V${by + (a === 2 ? -12 : a === 7 ? 12 : 0)}H${bx - 5}`; });
  return `<div class="board night" tabindex="0" role="region" aria-label="Diagram"><svg viewBox="0 0 1150 378" style="max-width:1150px;min-width:1000px" role="img" aria-label="Data flow: a form becomes a request record, then a staging row, then master data once SAP returns the code. SAP changes arrive as IDocs through their own queue and go straight to the master tables."><defs>${arrow(u, '#9ccaff')}</defs><text class="hd" x="10" y="24" style="fill:#8fc0ff">New record, from an app</text><text class="hd" x="10" y="204" style="fill:#8fc0ff">Change, from SAP</text>
${P.map((d, i) => `<path d="${d}" fill="none" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"/>${calm ? '' : `<circle r="4" fill="#fff" visibility="hidden"><set attributeName="visibility" to="visible" begin="0s"/><animateMotion dur="2.8s" begin="${-i * .4}s" repeatCount="indefinite" path="${d}"/></circle>`}${E[i][2] ? `<text class="sm" text-anchor="middle" style="fill:#fff" x="${E[i][0] === 2 ? 695 : E[i][0] === 7 ? 695 : N[E[i][0]][3] + w + 35}" y="${m(E[i][0])[1] + (E[i][0] === 2 ? -9 : E[i][0] === 7 ? 19 : -9)}"${E[i][0] === 2 ? ' dx="6"' : ''}>${E[i][2]}</text>` : ''}`).join('')}
${N.map(([ic, t, s, x, y, k]) => `<g class="nd"><rect class="bx" x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${k === 2 ? '#fff' : k ? '#0f3f8f' : '#14326a'}" stroke="${k === 2 ? '#fff' : '#6ea6f7'}" stroke-width="1.3"/><svg x="${x + 9}" y="${y + 18}" width="20" height="20" fill="${k === 2 ? '#1a56c4' : '#9ccaff'}"><use href="#i-${ic}"/></svg><text class="hd" x="${x + 36}" y="${y + 24}"${k === 2 ? ' style="fill:#0c2a66"' : ''}>${t}</text><text class="sm" x="${x + 36}" y="${y + 42}"${k === 2 ? ' style="fill:#3a5078"' : ''}>${s}</text></g>`).join('')}</svg></div>`;
};
const node = (t, s, l, k = '') => `<div class="node ${k}"><h4 class="f">${t}</h4><p>${s}</p><ul class="tags">${l.map(x => tag(...x)).join('')}</ul></div>`;
const deployment = () => `<div class="deploy night"><div class="env">${node('Shared services', 'One set for all apps', [['dns', 'Reverse proxy', 'Go'], ['lock', 'Identity service', 'Go'], ['design_services', 'App studio', 'React and Go'], ['rocket_launch', 'Deploy service', 'Go']])}
<div class="node many"><h4 class="f">App runtimes</h4><p>One per app, each with its own request database</p><div class="pods">${['Dealer', 'Retailer', 'Truck', 'Warehouse', 'Geography', 'and the rest'].map(x => `<div>${icon('deployed_code')}<b>${x}</b><span>Go runtime</span><span>MongoDB</span></div>`).join('')}</div></div>
${node('Integration host', 'Shared by all apps', [['api', 'Pipeline API', 'Go'], ['code', 'Step runner', 'Python'], ['schedule', 'Schedulers', 'Go and Python']])}
${node('Managed cloud services', 'Run by the cloud provider', [['database', 'PostgreSQL', 'Azure, master data'], ['folder', 'Object storage', 'Documents'], ['key', 'Key vault', 'Secrets']], 'cloud')}</div></div>`;
const architecture = () => pad(`${crumbs([['All apps', '#'], ['Architecture']])}<h2 tabindex="-1">Solution and technical architecture</h2><p class="lead">The Adani Cement programme from seven points of view. The last two views cover the Zino platform: how it was rebuilt, and its AI features. Every app page has its own solution and technical architecture too.</p>
<div class="views" role="group" aria-label="Architecture views">${VIEWS.map(([id, t]) => `<button type="button" data-v="${id}">${t}</button>`).join('')}</div>
${view('solution', 'Solution architecture', 'The full picture in layers. Users at the top, outside systems at the bottom. Select an app to open it.', `<div class="gap">${programme()}</div>`)}
${view('technical', 'Technical architecture', 'The running parts, what each is built with, and the numbered path of one request.', '<div class="gap">' + technical(D.REF, 'Technical architecture of the Adani Cement apps') + '</div>' + facts({'Per-app runtime': 'Each app runs on its own, so one can be changed or restarted without touching the others.', 'Thin apps': 'Apps never write to the master database themselves. A versioned service does it.', 'Two kinds of call': 'Live checks run while the user waits. Everything else runs after the stage is saved.'}))}
${view('integration', 'Integration architecture', 'Four patterns cover every connection in the programme.', table(['Pattern', 'How it works', 'Used for'], [['Live check', 'REST call while the form is open. A failed check stops the user.', 'Tax and bank details, duplicates, data rules'], ['Post after save', 'The stage is saved, then a job calls a service. The answer is stored on the request.', 'Creating customers, trucks and plants in SAP'], ['Inbound call', 'The other system calls back when it is ready.', 'Signed agreements, SAP master data approval'], ['Queue and scheduler', 'A message waits in a table until a scheduled job picks it up.', 'SAP changes, reminders, expiry checks, staged plant data']]) + `
<section class="seq"><h4 class="f">Inside one integration service</h4><p>Every service has the same five parts. Input and output of each run are logged.</p>${pipe(PIPE)}</section>
${seq('What happens when a user submits a step', 'The stage is saved first and the outside calls run after it.', [['laptop_mac', 'Web app'], ['account_tree', 'Workflow engine'], ['lock', 'Identity service'], ['database', 'MongoDB'], ['bolt', 'Job runner']], [[0, 1, 'POST form data, JWT'], [1, 2, 'Verify token'], [2, 1, 'User and roles'], [1, 1, 'Validate form, run checks'], [1, 3, 'Save record and new stage'], [1, 4, 'Start the jobs of this step'], [1, 0, 'New stage']])}
${seq('Creating a customer in SAP', 'The new customer waits in a staging table until SAP returns its code.', [['bolt', 'Job runner'], ['api', 'Integration service'], ['database', 'PostgreSQL'], ['swap_horiz', 'SAP PI'], ['database', 'SAP']], [[0, 1, 'POST customer, JSON'], [1, 1, 'Check contract and rules'], [1, 2, 'Insert staging row'], [1, 3, 'Publish customer message'], [3, 4, 'Create customer'], [4, 3, 'Customer code'], [3, 1, 'Code or error'], [1, 2, 'Update staging, insert master'], [1, 0, 'JSON response']])}
${seq('When a customer changes in SAP', 'The loop closes only when both sides agree. The timestamp tells the service that the second IDoc is its own update, so it does not start again.', [['database', 'SAP'], ['table_rows', 'IDoc queue'], ['schedule', 'Sync service'], ['database', 'Master data'], ['map', 'GHM'], ['admin_panel_settings', 'Admin']], [[0, 1, 'IDoc for the change'], [2, 1, 'Scheduled job picks it up'], [2, 0, 'Display API, asks for the full record'], [0, 2, 'Complete master record'], [2, 3, 'Compare and refresh'], [2, 4, 'DIGIPIN, checks the other values'], [4, 2, 'Correct sales area and codes'], [2, 3, 'Save the corrections'], [2, 0, 'Send the correction'], [0, 1, 'Second IDoc'], [2, 2, 'Compare timestamp, verify again'], [2, 1, 'All correct, cycle ends'], [2, 5, 'If not, flag for action']])}
${seq('Checking a document with AI', 'AI reads the document, an official source confirms it, and a person decides.', [['laptop_mac', 'Web app'], ['api', 'Integration service'], ['smart_toy', 'AI service'], ['receipt_long', 'Official source']], [[0, 1, 'Uploads a document'], [1, 2, 'Asks to read it'], [2, 1, 'Extracted fields, JSON'], [1, 3, 'Checks the number'], [3, 1, 'Official record'], [1, 1, 'Compares both'], [1, 0, 'Shows differences']])}`)}
${view('data', 'Data architecture', 'New records and SAP changes reach the same master by two separate paths.', `<div class="gap">${dataView()}</div>` + table(['Store', 'Holds', 'Written by'], [['Request record', 'Form values, stage, every reply from another system', 'Workflow engine'], ['Staging tables', 'A new customer until SAP returns its code', 'Integration services'], ['Master tables', 'The approved customer, truck, plant and vendor data', 'Integration services and the IDoc scheduler'], ['Geography and roles', 'Places, sales areas, positions and who holds them', 'Geography app, through its services'], ['Logs', 'Activity timings, service runs, old and new values', 'Platform and integration services']]) + chainBlock())}
${view('security', 'Security architecture', 'Each request passes these controls in order.', pipe([['public', 'HTTPS', 'One public entry, through the proxy'], ['lock', 'Identity', 'Signed token, user session'], ['badge', 'Role by place', 'Who may open or act on a step'], ['rule', 'Service contract', 'Services refuse bad or unknown data'], ['history', 'Audit', 'User, time, old and new value']]) + facts({'Approver by place': 'A person approves only for the area their position covers. Delegation passes that right on for fixed dates.', 'Outside parties': 'Customers never sign in. They take part with a one-time code or a signing link.', Secrets: 'The platform reads its own passwords and keys from a cloud key vault.'}))}
${view('deployment', 'Deployment architecture', 'What runs where. Every app gets its own runtime; the rest is shared.', deployment())}
${view('decisions', 'Main design decisions', 'What each choice gives, and what it costs.', table(['Decision', 'What it gives', 'What it costs'], [['Configure on a low-code platform', 'Forms, stages and approvals change without writing code', 'Bound to what the platform can do'], ['Keep integration logic in separate, versioned services', 'One service can serve many apps and change on its own', 'Two things to release instead of one'], ['Save in our database first, then send to SAP', 'No work is lost when SAP is down', 'Records can differ until the retry succeeds'], ['Stage new customers until SAP returns a code', 'The master holds only customers that exist in SAP', 'One more table to watch'], ['Find approvers from a role and place master', 'People can change without touching any app', 'Every app depends on that master being right'], ['Build freight as custom code', 'Heavy pricing and map work run fast', 'Needs developers to change']]))}
${view('platform', 'Platform upgrade: Version 1 to Version 2', 'What was rebuilt inside the Zino platform, and what each part does now.', D.V2)}
${view('ai', 'AI features of the Zino platform', 'What the platform offers to users, to the team that builds the apps, and to AI agents.', D.AI)}`);

let first = true;
let was = '';
const route = () => {
  let [m, gi, ai] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (m === 'app' && byId[gi]) { ai = gi; m = 'industry'; gi = D.G.industry.find(g => g[4].includes(ai))[0]; }
  const g = WAYS[m] && D.G[m].find(x => x[0] === gi), a = g && g[4].includes(ai) && byId[ai];
  main.innerHTML = m === 'architecture' ? architecture() : a ? app(m, g, a) : g ? uses(m, g) : groups(WAYS[m] ? m : 'industry');
  document.title = (a ? a.t : g ? g[1] : m === 'architecture' ? 'Architecture' : 'Business apps') + ' | Akshay Gaikwad';
  document.querySelectorAll('nav [data-m]').forEach(n => (n.dataset.m === 'architecture') === (m === 'architecture') ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'));
  const here = m !== 'architecture' && !g ? 'start' : '', stay = here && was === here;
  was = here;
  const box = document.getElementById('q');
  if (box) box.addEventListener('input', () => search(box.value, WAYS[m] ? m : 'industry'));
  if (!stay) scrollTo({top: 0, behavior: 'instant'});
  if (m === 'architecture' && gi) document.getElementById('v-' + gi)?.scrollIntoView({behavior: 'instant'});
  if (!first) (stay ? main.querySelector('.sw [aria-current]') : main.querySelector('h1,h2')).focus({preventScroll: true});
  first = false;
};
// a step and its box light up together
const light = e => {
  const t = e.target.closest?.('.steps li,.nd[data-i]'), pane = t?.closest('.pane');
  main.querySelectorAll('.on').forEach(n => n.classList.remove('on'));
  if (pane && t.dataset.i !== '') pane.querySelectorAll(`[data-i="${t.dataset.i}"]`).forEach(n => n.classList.add('on'));
};
main.addEventListener('pointerover', light);
main.addEventListener('click', light);
main.addEventListener('click', e => {
  const b = e.target.closest('[data-v]');
  if (!b) return;
  const v = document.getElementById('v-' + b.dataset.v);
  v.scrollIntoView({behavior: calm ? 'instant' : 'smooth'});
  v.querySelector('h3').focus({preventScroll: true});
});
addEventListener('hashchange', route);
route();
})();
