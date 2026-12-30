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
  const path = w.E.filter(e => e[1]).map(e => e[0]).flat(), M = w.N.filter(n => n[4] === 'm'), side = w.N.filter(n => n[4] !== 'm').map(n => n[5].join(' '));
  const hit = p => { const x = p[p.length - 2], y = p[p.length - 1], k = M.findIndex(n => x >= n[0] - 14 && x <= n[0] + n[2] + 14 && y >= n[1] - 14 && y <= n[1] + n[3] + 14); return k < 0 ? mains : k; };
  return `<svg viewBox="0 0 ${w.W} ${w.H}" style="max-width:${Math.round(w.W * 1.12)}px;min-width:${Math.min(Math.round(w.W * .8), 480)}px" role="img" aria-label="Workflow diagram: ${w.L.join(', then ')}"><defs>${arrow(u, '#6ea6f7')}${arrow(u + 's', '#7f9cd0')}</defs>
<path class="rail" d="${line(path)}" fill="none" stroke="none"/>${w.E.map(([p, m]) => `<path data-u="${m ? hit(p) : mains}" d="${line(p)}" fill="none" stroke="${m ? '#6ea6f7' : '#7f9cd0'}" stroke-width="${m ? 2.4 : 1.6}"${m ? '' : ' stroke-dasharray="5 4"'} marker-end="url(#${m ? u : u + 's'})"/>`).join('')}

${w.N.map(([x, y, W, H, k, t, ic], i) => {
  const last = k === 'm' && i === mains - 1, [f, s, da] = LOOK[k], tx = ic ? x + 48 : x + W / 2;
  return `<g class="nd" data-i="${k === 'm' ? i : ''}" ${k === 'm' ? `data-u="${i}" data-m="${x + W / 2},${y + H / 2}" data-c="${w.L[i]}${w.D ? ': ' + w.D[i].replace(/"/g, '&quot;') : ''}"` : `data-u="${mains}" data-c="Other paths: ${[...new Set(side)].join(', ').toLowerCase()}"`}><rect class="bx" x="${x}" y="${y}" width="${W}" height="${H}" rx="8" fill="${last ? '#fff' : f}" stroke="${last ? '#fff' : s}" stroke-width="1.5"${da ? ` stroke-dasharray="${da}"` : ''}/>
${ic ? `<rect x="${x + 7}" y="${y + H / 2 - 16}" width="32" height="32" rx="7" fill="#2467e6"/><svg x="${x + 12}" y="${y + H / 2 - 11}" width="22" height="22" fill="#fff"><use href="#i-${ic}"/></svg>` : ''}
<text${ic ? '' : ' text-anchor="middle"'}${last ? ' style="fill:#0c2a66"' : k === 'e' ? ' style="fill:#c3d3ef"' : ''}>${t.map((r, j) => `<tspan x="${tx}" y="${y + H / 2 + 5 + (j - (t.length - 1) / 2) * 19}">${r}</tspan>`).join('')}</text></g>`;
}).join('')}</svg>`;
};

const chain = c => {
  const u = 'c' + uid++, X = [...new Set(c.N.map(n => n[0]))].sort((a, b) => a - b), col = x => X.reduce((b, v, i) => Math.abs(v - x) < Math.abs(X[b] - x) ? i : b, 0), names = i => c.N.filter(n => col(n[0]) === i).map(n => n[5].join(' ')).join(', ');
  return `<svg viewBox="0 0 ${c.W} ${c.H}" style="min-width:680px;max-width:980px" role="group" aria-label="How the apps depend on each other"><defs>${arrow(u, '#6ea6f7')}</defs>
${c.E.map((p, i) => `<path data-u="${col(p[p.length - 2])}" d="${line(p)}" fill="none" stroke="#6ea6f7" stroke-width="1.8" marker-end="url(#${u})"/>`).join('')}
${c.N.map(([x, y, W, H, id, t, ic]) => `<a href="#industry/cement/${id}" class="nd" data-u="${col(x)}" data-c="${col(x) ? 'Then' : 'First'}: ${names(col(x))}"><rect class="bx" x="${x}" y="${y}" width="${W}" height="${H}" rx="8" fill="#14326a" stroke="#6ea6f7" stroke-width="1.5"/><svg x="${x + 10}" y="${y + H / 2 - 11}" width="22" height="22" fill="#9ccaff"><use href="#i-${ic}"/></svg><text style="font-size:14.5px">${t.map((r, j) => `<tspan x="${x + 39}" y="${y + H / 2 + 5 + (j - (t.length - 1) / 2) * 17}">${r}</tspan>`).join('')}</text></a>`).join('')}</svg>`;
};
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
  const LX = 8, LW = BW + P * 2 - 20, CX = s.left.length ? LX + LW + 62 : 8, CW = 34 + BW * 3 + G * 2 + P * 2, bx0 = CX + 34 + P, RX = CX + CW + 74, RW = BW + P * 2 - 8;
  const W = right ? RX + RW + 8 : CX + CW + 12;
  let o = '', y = 14; const pos = [];
  const box = (b, x, by, w, h, k) => k === 'd'
    ? `<g class="nd"><rect class="bx" x="${x}" y="${by}" width="${w}" height="${h}" fill="none"/><path d="M${x} ${by + 7}v${h - 14}a${w / 2} 7 0 0 0 ${w} 0v${14 - h}" fill="#0f3f8f" stroke="#6ea6f7" stroke-width="1.2"/><ellipse cx="${x + w / 2}" cy="${by + 7}" rx="${w / 2}" ry="7" fill="#2f7be0" stroke="#6ea6f7" stroke-width="1.2"/><text class="hd" text-anchor="middle" x="${x + w / 2}" y="${by + 32}">${b[1].join(' ')}</text><text class="sm" text-anchor="middle" x="${x + w / 2}" y="${by + 48}">${b[2]}</text></g>`
    : `<g class="nd"><rect class="bx" x="${x}" y="${by}" width="${w}" height="${h}" rx="6" fill="${k === 'o' ? '#fff' : '#14326a'}" stroke="${k === 'o' ? '#fff' : '#6ea6f7'}" stroke-width="1.2"/><svg x="${x + 8}" y="${by + h / 2 - 10}" width="20" height="20" fill="${k === 'o' ? '#1a56c4' : '#9ccaff'}"><use href="#i-${b[0]}"/></svg>${b[1].map((l, i) => `<text x="${x + 34}" y="${by + 21 + i * 16}" class="hd"${k === 'o' ? ' style="fill:#0c2a66"' : ''}>${l}</text>`).join('')}<text class="sm" x="${x + 34}" y="${by + 21 + b[1].length * 16}"${k === 'o' ? ' style="fill:#3a5078"' : ''}>${b[2]}</text></g>`;
  const zone = (t, x, zy, w, h, f = '#ffffff0d') => `<rect x="${x}" y="${zy}" width="${w}" height="${h}" rx="10" fill="${f}" stroke="#ffffff38"/><text class="hd" x="${x + P}" y="${zy + 21}" style="fill:#8fc0ff">${t}</text>`;
  const grid = (t, list, k, own) => {
    const rows = []; for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));
    const hs = rows.map(r => k === 'd' ? 60 : Math.max(...r.map(hOf))), h = 32 + hs.reduce((a, b) => a + b + G, -G) + P;
    o += `<g data-k="z${pos.length}">` + zone(t, CX + 34, y, CW - 34, h, k === 'd' ? '#2467e61f' : undefined);
    let by = y + 32, n = 0;
    rows.forEach((r, i) => { r.forEach((b, j) => { o += box(b, bx0 + j * (BW + G), by, BW, hs[i], k || (own && n >= own ? 'o' : '')); n++; }); by += hs[i] + G; });
    o += '</g>'; pos.push([y, y + h]); y += h + 44;
  };
  s.rows.forEach((r, i) => { if (i === 1) y += 6; grid(r[0], r[1], '', r[2]); });
  grid('Data', s.data, 'd');
  const end = y - 44, R = s.rows.length, run = pos[2], intg = R > 3 ? pos[3] : null, dat = pos[R];
  const step = (n, x, yy) => `<circle cx="${x}" cy="${yy}" r="10.5" fill="#fff"/><text class="hd" x="${x}" y="${yy + 5}" text-anchor="middle" style="fill:#0c2a66;font-size:13.5px">${n}</text>`;
  let dots = 0; const no = n => s.steps.slice(0, n).filter(v => v[1]).length;
  const wire = (d, l, n, x, yy, side) => { const v = s.steps[n - 1], R = s.rows.length, src = R > 3 ? 3 : 2; o += (n ? `<g data-u="${no(n) - 1}" data-n="${[, 'z0 z1', 'z1 z2', 'z2 E', `z2 z${R}`, 'z2 z3', `z3 z${R}`, `z${src} E`, `E z${src}`][n]}" data-c="${v[1].replace(/"/g, '&quot;')}">` : '<g>') + `<path class="mv" d="${d}" fill="none" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"${n === 8 ? ' stroke-dasharray="6 4"' : ''}/>${n ? step(no(n), x, yy) : ''}${l ? `<text class="sm" x="${side ? x : x + 17}" y="${side ? yy - 17 : yy + 5}"${side ? ' text-anchor="middle"' : ''} style="fill:#fff">${l}</text>` : ''}</g>`; };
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
    o += `<g data-k="${x > CX ? 'E' : 'L'}">` + zone(t, x, top, w, h); let yy = top + 32;
    list.forEach((b, i) => { o += box(b, x + 8, yy, w - 16, hs[i]); yy += hs[i] + gap; });
    o += '</g>'; return [top, top + h];
  };
  if (s.left.length) {
  const l = side(s.side ? s.side[0] : 'Build and run', s.left, LX, LW, pos[1][0], end), ly = Math.max(l[0] + 40, Math.min(ry - 26, l[1] - 30));
  wire(`M${LX + LW + 3} ${ly}H${CX + 29}`, s.side ? s.side[1] : 'Deploy', 0, LX + LW + 31, ly + 7, 1);
  }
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
  return `<svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W * .77)}px" role="img" aria-label="${label}"><defs>${arrow(u, '#9ccaff')}</defs>
${who.map(([ic, t], i) => `<g data-k="w${i}"><path d="M${X(i)} 50V${H}" stroke="#ffffff40" stroke-width="1.5" stroke-dasharray="4 5"/><rect class="bx" x="${X(i) - 92}" y="4" width="184" height="46" rx="8" fill="${i === 1 ? '#fff' : '#14326a'}" stroke="#6ea6f7"/><svg x="${X(i) - 80}" y="16" width="22" height="22" fill="${i === 1 ? '#1a56c4' : '#9ccaff'}"><use href="#i-${ic}"/></svg><text class="hd" x="${X(i) - 50}" y="32"${i === 1 ? ' style="fill:#0c2a66"' : ''}>${t}</text></g>`).join('')}
${msgs.map(([a, b, t], i) => {
  const open = `<g data-u="${i}" data-n="w${a} w${b}" data-c="${a === b ? who[a][1] : who[a][1] + ' to ' + who[b][1]}: ${t}">`;
  const y = top + i * gap + 34, n = `<circle cx="${X(a)}" cy="${y}" r="12" fill="#2467e6"/><text x="${X(a)}" y="${y + 5}" text-anchor="middle" class="hd" style="font-size:14px">${i + 1}</text>`;
  if (a === b) return open + `<rect x="${X(a) + 18}" y="${y - 17}" width="${t.length * 7.4 + 22}" height="34" rx="17" fill="#14326a"/>${n}<text x="${X(a) + 29}" y="${y + 5}">${t}</text></g>`;
  const s = b > a ? 1 : -1, d = `M${X(a) + 14 * s} ${y}H${X(b) - 3 * s}`;
  return open + `<path class="mv" fill="none" d="${d}" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"/>${n}<text x="${(X(a) + X(b)) / 2}" y="${y - 9}" text-anchor="middle">${t}</text></g>`;
}).join('')}</svg>`;
};

const crumbs = parts => `<div class="crumb" role="navigation" aria-label="You are here">${parts.map((p, i) => i < parts.length - 1 ? `<a href="${p[1]}">${p[0]}</a>${icon('chevron_right')}` : `<span>${p[0]}</span>`).join('')}</div>`;
const pad = h => `<section class="pad"><div class="in">${h}</div></section>`;

const start = m => `<header class="pad night"><div class="in"><h1 tabindex="-1">Business apps I have built</h1><p class="lead">Open any app to see the need, what I built, my part and the workflow.</p><dl class="nums">${[[D.apps.length, 'apps'], ['240+', 'workflows'], ['14', 'clients'], ['20,000+', 'users']].map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></div></header>`;
const row = (h, a, who) => `<a class="use" href="${h}">${icon(a.ic)}<div><b class="f">${a.t}</b>${who ? `<em>${/^Other apps/.test(who) ? '' : who}</em>` : ''}<p>${a.sh}</p></div>${icon('chevron_right')}</a>`;
const own = a => a.k === 'Ready-made solution' ? 'For ' + (/^[A-Z][a-z]/.test(a.x) ? a.x[0].toLowerCase() + a.x.slice(1) : a.x) : a.x;
const OWN = ['zino', 'ready-made-solutions'];
const GO = {"adani-cement": "5 months", "urban-redevelopment-mumbai": "In UAT", "ghodawat-group": "4 months", "visionet-systems": "4 months", "krishna-flour-mills": "4 weeks", "grfm-enterprises": "8 weeks", "antrix": "10 weeks", "buildx": "3 months", "foundation-for-excellence-ffe-": "3 months", "goodwork-co-work": "6 weeks", "ayur-central": "4 weeks"};
const FLOWS = {"industry": {"cement": "70+", "fmcg": "25+", "packaged-foods": "3", "food-processing": "4", "it-services": "43", "it-support": "5", "it-hardware": "11", "real-estate": "10", "urban-redevelopment": "2", "construction": "19", "flooring": "15", "healthcare": "13", "education": "13", "co-working": "12", "rental": "2", "financial": "3", "any": "7"}, "domain": {"customer-master": "42", "vendor": "17+", "logistics": "35+", "sales": "41+", "finance": "4", "projects": "53", "people": "16+", "support": "13+", "care": "7", "admissions": "11", "bookings": "12"}, "company": {"adani-cement": "70+", "urban-redevelopment-mumbai": "2", "ghodawat-group": "25+", "visionet-systems": "32", "krishna-flour-mills": "3", "grfm-enterprises": "4", "extell": "11", "techsync-solutions": "5", "nandi-developers": "10", "antrix": "18", "buildx": "15", "foundation-for-excellence-ffe-": "10", "goodwork-co-work": "12", "ayur-central": "7", "zino": "11", "ready-made-solutions": "22"}};
const tiles = m => m === 'company' ? `<ul class="colist">${D.G[m].map(g => `<li><a href="#${m}/${g[0]}"><span class="plate">${D.logos[g[0]] ? `<img${g[0] === 'antrix' ? ' class="dk"' : ''} src="${D.logos[g[0]]}" alt="">` : icon(g[2])}</span><b>${g[1]}</b><span class="cnt"><strong>${g[4].length}</strong> ${g[4].length === 1 ? 'app' : 'apps'}<strong>${FLOWS[m][g[0]]}</strong> workflows</span></a></li>`).join('')}</ul>` : `<ul class="colist ics">${D.G[m].map(g => `<li><a href="#${m}/${g[0]}">${icon(g[2])}<div><b>${g[1]}</b><span class="cnt"><strong>${g[4].length}</strong> ${g[4].length === 1 ? 'app' : 'apps'}<strong>${FLOWS[m][g[0]]}</strong> workflows</span></div></a></li>`).join('')}</ul>`;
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
const uses = (m, g) => g[0] === 'adani-cement' ? `<h2 class="vh" tabindex="-1">${g[1]}</h2><div id="acase"><section class="pad" id="list"><div class="in"><h2>The ${g[4].length} apps</h2><p class="lead">Open any app to see its workflow, its rules and how it is built.</p><div class="uses">${g[4].map(i => row(`#${m}/${g[0]}/${i}`, byId[i], '')).join('')}</div>${cementFlows()}</div></section></div>` : pad(`${crumbs([['All apps', '#' + m], [g[1]]])}${m === 'company' && D.logos[g[0]] ? `<div class="plate top"><img${g[0] === 'antrix' ? ' class="dk"' : ''} src="${D.logos[g[0]]}" alt="${g[1]} logo"></div>` : ''}<h2 tabindex="-1">${g[1]}</h2><p class="lead">${g[3]}.</p>
<div class="uses">${g[4].map(i => byId[i]).map(a => row(`#${m}/${g[0]}/${a.id}`, a, m === 'company' && a.k !== 'Ready-made solution' ? '' : own(a))).join('')}</div>${g[0] === 'cement' || g[0] === 'adani-cement' ? cementFlows() : ''}`);
const key = w => {
  const has = k => w.N.some(n => n[4] === k);
  return `<div class="key"><span>Main path</span>${has('s') ? '<span class="s">Extra step</span>' : ''}${has('x') ? '<span class="x">Needs fixing</span>' : ''}${has('e') ? '<span class="e">Ends here</span>' : ''}</div>`;
};
// every client app opens with the company it was built for: logo, name and one line
const clientOf = a => D.G.company.find(c => c[0] !== 'ready-made-solutions' && c[4].includes(a.id));
const client = a => {
  const c = clientOf(a);
  return c ? `<div class="cli"><span class="plate">${D.logos[c[0]] ? `<img${c[0] === 'antrix' ? ' class="dk"' : ''} src="${D.logos[c[0]]}" alt="${c[1]} logo">` : icon(c[2])}</span><div><p class="nm">${c[4].length > 1 ? `<a href="#company/${c[0]}">${c[1]}</a>` : c[1]}</p><p>${c[3]}.</p></div></div>` : '';
};
const app = (m, g, a) => {
  const L = g[4], i = L.indexOf(a.id), go = (j, ic) => L[j] ? `<a class="btn" href="#${m}/${g[0]}/${L[j]}">${ic ? '' : icon('arrow_back')}${byId[L[j]].t}${ic ? icon('arrow_forward') : ''}</a>` : '<span></span>';
  return pad(`${crumbs([['All apps', '#' + m], ...(g[4].length < 2 ? [] : [[g[1], `#${m}/${g[0]}`]]), [a.t]])}
${client(a)}<div class="apph">${icon(a.ic)}<div><h2 tabindex="-1">${a.t}</h2>${clientOf(a) ? '' : `<h4>${own(a)}</h4>`}</div></div>${a.z ? `<div class="stats">${a.z.map(z => `<p class="status">${icon(z[0])}${z[1]}</p>`).join('')}</div>` : ''}
<div class="trio"><div><h3>The need</h3><p>${a.need}</p></div><div><h3>What I built</h3><p>${a.say}</p></div><div><h3>My part</h3><p>${a.mine}</p></div></div>
${a.res ? `<div class="resl">${icon('verified')}<p><b>Result${g[4].length > 1 && !/^Rebuilt/.test(a.res) ? ' of the whole programme' : ''}</b>${a.res}</p></div>` : ''}
${a.more.length || a.s ? `<section class="wf"><h3>More about this app</h3><div class="more" style="margin-top:10px">${a.more.map(p => `<p>${p}</p>`).join('')}${a.s ? `<p><b>Screens and reports:</b> ${a.s}.</p>` : ''}</div></section>` : ''}
${fullPage(a)}
<div class="after">${go(i - 1)}${go(i + 1, 1)}</div>`);
};
// ---- one app as a full software page: solution, workflow, system design, technical, data, pipelines, integration, AI, security, deployment
const PIC = s => s === 'App' ? 'apps' : /database/i.test(s) ? 'database' : /Pipeline|service$|Freight service|Price service/.test(s) ? 'api' : s === 'SAP' ? 'cloud' : /phone/.test(s) ? 'sms' : s === 'Maps' ? 'map' : s === 'Salesforce' ? 'cloud' : s === 'Vehicle registry' ? 'directions_car' : s === 'Other apps' ? 'widgets' : 'person';
const wrapT = (t, n) => { const o = ['']; t.split(' ').forEach(w => { const l = o[o.length - 1]; (l + ' ' + w).trim().length > n && l ? o.push(w) : o[o.length - 1] = (l + ' ' + w).trim(); }); return o; };
const low = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const list2 = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
const talk = a => {
  const S = a.F.S, M = a.F.M, n = S.length, W = Math.max(960, n * 200), col = W / n, X = i => col * (i + .5), u = 'k' + uid++;
  let y = 84; const L = M.map(([p, q, t]) => { const r = p === q ? [t] : wrapT(t, Math.floor((Math.abs(p - q) * col - 40) / 7)); y += r.length > 1 ? 66 : 50; return [p, q, t, r, y - 22]; }), H = y;
  return `<div class="board night" tabindex="0" role="region" aria-label="Diagram"><svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W * .8)}px" role="img" aria-label="System design of ${a.t}: ${M.map(m => `${S[m[0]]}${m[0] === m[1] ? '' : ' to ' + S[m[1]]}, ${low(m[2])}`).join('; ')}"><defs>${arrow(u, '#9ccaff')}</defs>
${S.map((s, i) => { const r = wrapT(s, 15), on = i === 1; return `<g data-k="w${i}"><path d="M${X(i)} 58V${H}" stroke="#ffffff40" stroke-width="1.5" stroke-dasharray="4 5"/><rect class="bx" x="${X(i) - 88}" y="4" width="176" height="54" rx="8" fill="${on ? '#fff' : '#14326a'}" stroke="#6ea6f7"/><svg x="${X(i) - 77}" y="20" width="22" height="22" fill="${on ? '#1a56c4' : '#9ccaff'}"><use href="#i-${PIC(s)}"/></svg><text class="hd"${on ? ' style="fill:#0c2a66"' : ''}>${r.map((l, j) => `<tspan x="${X(i) - 46}" y="${36 + (j - (r.length - 1) / 2) * 18}">${l}</tspan>`).join('')}</text></g>`; }).join('')}
${L.map(([p, q, t, r, yy], i) => {
  const o = `<g data-u="${i}" data-n="w${p} w${q}" data-c="${p === q ? S[p] : S[p] + ' to ' + S[q]}: ${t}">`, c = `<circle cx="${X(p)}" cy="${yy}" r="12" fill="#2467e6"/><text x="${X(p)}" y="${yy + 5}" text-anchor="middle" class="hd" style="font-size:14px">${i + 1}</text>`;
  if (p === q) { const w = t.length * 7.3 + 24, fl = X(p) + 18 + w > W; return o + `<rect x="${fl ? X(p) - 18 - w : X(p) + 18}" y="${yy - 17}" width="${w}" height="34" rx="17" fill="#14326a"/>${c}<text x="${(fl ? X(p) - 18 - w : X(p) + 18) + 12}" y="${yy + 5}">${t}</text></g>`; }
  const s = q > p ? 1 : -1;
  return o + `<path class="mv" fill="none" d="M${X(p) + 14 * s} ${yy}H${X(q) - 3 * s}" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"/>${c}<text text-anchor="middle">${r.map((l, j) => `<tspan x="${(X(p) + X(q)) / 2}" y="${yy - 9 - (r.length - 1 - j) * 17}">${l}</tspan>`).join('')}</text></g>`;
}).join('')}</svg></div>`;
};
// records of the app and how many of one belong to another
const records = a => {
  const far = l => l.length ? 1 + Math.max(...l.map(k => far(k[2]))) : 0, tight = far(a.F.D) > 3, BW = tight ? 172 : 196, BH = 52, GX = tight ? 52 : 84, GY = 16, B = [], E = []; let row = 0, deep = 0; const u = 'r' + uid++;
  const put = ([n, many, kids], lv, up) => {
    const me = {n, lv, k: B.length, kids: kids.length}; B.push(me); deep = Math.max(deep, lv); if (up) E.push([up, me, many]);
    if (!kids.length) me.r = row++; else { const c = kids.map(k => put(k, lv + 1, me)); me.r = (c[0].r + c[c.length - 1].r) / 2; }
    return me;
  };
  a.F.D.forEach(t => put(t, 0));
  const W = (deep + 1) * BW + deep * GX + 24, H = row * (BH + GY) + 8, bx = b => 12 + b.lv * (BW + GX), by = b => 8 + b.r * (BH + GY);
  return `<div class="board night" tabindex="0" role="region" aria-label="Diagram"><svg viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * 1.05)}px;min-width:${Math.round(W * (tight ? .76 : .82))}px" role="img" aria-label="Main records of ${a.t}: ${E.map(e => `each ${low(e[0].n)} has ${e[2] ? 'one or more of' : 'one'} ${low(e[1].n)}`).join('; ')}">
${E.map(([p, c, many], i) => { const x = bx(p) + BW, y = by(p) + BH / 2, X = bx(c), Y = by(c) + BH / 2, m = x + GX / 2 - 8; return `<g data-u="${i}" data-n="b${p.k} b${c.k}" data-c="${p.n} and ${low(c.n)}: ${many ? 'one to many' : 'one to one'}"><path class="mv" d="M${x} ${y}H${m}V${Y}H${X}" fill="none" stroke="#9ccaff" stroke-width="2"/><path d="${many ? `M${X - 13} ${Y}L${X} ${Y - 8}M${X - 13} ${Y}L${X} ${Y + 8}` : `M${X - 10} ${Y - 7}V${Y + 7}`}" stroke="#9ccaff" stroke-width="2" fill="none"/></g>`; }).join('')}
${B.map(b => { const r = wrapT(b.n, tight ? 16 : 19), top = !b.lv; return `<g class="nd" data-k="b${b.k}"><rect class="bx" x="${bx(b)}" y="${by(b)}" width="${BW}" height="${BH}" rx="8" fill="${top ? '#fff' : '#14326a'}" stroke="${top ? '#fff' : '#6ea6f7'}" stroke-width="1.4"/><svg x="${bx(b) + 11}" y="${by(b) + 16}" width="20" height="20" fill="${top ? '#1a56c4' : '#9ccaff'}"><use href="#i-table_rows"/></svg><text class="hd"${top ? ' style="fill:#0c2a66"' : ''}>${r.map((l, j) => `<tspan x="${bx(b) + 41}" y="${by(b) + 31 + (j - (r.length - 1) / 2) * 17}">${l}</tspan>`).join('')}</text></g>`; }).join('')}</svg></div><p class="af-key"><span><svg width="30" height="18" viewBox="0 0 30 18"><path d="M2 9H28M20 2v14" stroke="#1a56c4" stroke-width="2" fill="none"/></svg>One</span><span><svg width="30" height="18" viewBox="0 0 30 18"><path d="M2 9H28M15 9L28 1M15 9l13 8" stroke="#1a56c4" stroke-width="2" fill="none"/></svg>One or more</span></p>`;
};
const STORE = {'Request records': 'Every form value, the present stage and the replies from other systems', 'Activity logs': 'Who did what, when, and the result', 'Master data': 'Approved records that other apps also use', Documents: 'Uploaded files and the PDFs the app makes', 'Reporting tables': 'A flat copy of each record, for lists and reports', Proposals: 'Rates that wait for approval', 'Dated rates': 'Approved rates with their dates', 'Route geometry': 'Road routes, kept after the first look-up', 'Price requests': 'Requested prices with their approvals and files', 'Price master': 'Prices in force, with dates that never overlap', 'SAP batches': 'What was sent to SAP, and its reply'};
// stages beside the main path, read from the workflow drawing itself
const detours = w => {
  const at = (x, y) => w.N.find(n => x >= n[0] - 8 && x <= n[0] + n[2] + 8 && y >= n[1] - 8 && y <= n[1] + n[3] + 8), nm = n => n[5].join(' ');
  return w.N.filter(n => n[4] !== 'm').map(n => {
    const from = [], to = [];
    w.E.forEach(([p]) => { const s = at(p[0], p[1]), t = at(p[p.length - 2], p[p.length - 1]); if (t === n && s && s !== n) from.push('“' + low(nm(s)) + '”'); if (s === n && t && t !== n) to.push('“' + low(nm(t)) + '”'); });
    return [nm(n), from.length ? list2([...new Set(from)]) : '', to.length ? list2([...new Set(to)]) : ''];
  });
};
const links = a => {
  if (a.T.uses.length) return a.T.uses.map((x, i) => [a.T.ext[i][0], ...x]);
  const o = [], y = a.y.map(v => v[1]), v = a.v.map(x => x[1]).join();
  if (y.includes('Maps')) o.push(['map', 'Maps', 'Out, with reply', 'Gives the location and the distance', 'Map service']);
  if (/One-time/.test(v)) o.push(['sms', 'Phone messages', 'Out', 'Carries the one-time password', 'Message service']);
  if (/mail/i.test(v)) o.push(['mail', 'E-mail', 'Out', /document|quotation/i.test(v) ? 'Sends alerts and documents' : 'Sends alerts to the next person', 'E-mail service']);
  if (y.includes('Employee database')) o.push(['badge', 'Employee database', 'Out, with reply', 'Gives the employee and the manager', 'Database']);
  if (y.includes('Shared project database')) o.push(['database', 'Shared project database', 'Out, with reply', 'Gives projects, phases and towers', 'Database']);
  if (y.includes('Reporting database')) o.push(['table_chart', 'Reporting database', 'Out', 'Receives a copy of each record for reports', 'Copy of each record']);
  return o;
};
const wires = (a, L) => {
  const W = 940, G = 84, H = L.length * G + 12, u = 'w' + uid++;
  return `<div class="board night" tabindex="0" role="region" aria-label="Diagram"><svg viewBox="0 0 ${W} ${H}" style="max-width:${W}px;min-width:700px" role="img" aria-label="Systems connected to ${a.t}: ${L.map(l => l[1] + ', ' + low(l[3])).join('; ')}"><defs>${arrow(u, '#9ccaff')}</defs>
<g data-k="app"><rect class="bx" x="8" y="8" width="220" height="${H - 16}" rx="10" fill="#fff" stroke="#fff"/><svg x="105" y="${H / 2 - 36}" width="26" height="26" fill="#1a56c4"><use href="#i-${a.ic}"/></svg><text class="hd" text-anchor="middle" style="fill:#0c2a66">${wrapT(a.t, 24).map((l, j) => `<tspan x="118" y="${H / 2 + 14 + j * 18}">${l}</tspan>`).join('')}</text></g>
${L.map(([ic, n, dir, what, how], i) => { const y = 10 + i * G + 36, two = dir !== 'Out'; return `<g data-u="${i}" data-n="app s${i}" data-c="${n}: ${what}"><path class="mv" d="M232 ${two ? y - 7 : y}H${W - 266}" stroke="#9ccaff" stroke-width="2" fill="none" marker-end="url(#${u})"/>${two ? `<path d="M${W - 262} ${y + 9}H238" stroke="#9ccaff" stroke-width="2" stroke-dasharray="6 4" fill="none" marker-end="url(#${u})"/>` : ''}<text x="${(232 + W - 262) / 2}" y="${two ? y - 17 : y - 10}" text-anchor="middle">${how}</text></g><g data-k="s${i}"><rect class="bx" x="${W - 260}" y="${y - 28}" width="252" height="58" rx="8" fill="#14326a" stroke="#6ea6f7"/><svg x="${W - 246}" y="${y - 10}" width="22" height="22" fill="#9ccaff"><use href="#i-${ic}"/></svg><text class="hd" x="${W - 212}" y="${y + 6}">${n}</text></g>`; }).join('')}</svg></div>
<ol class="walk">${L.map((l, i) => `<li><span class="n">${i + 1}</span><p><b>${l[1]}</b><br>${l[3]}.</p></li>`).join('')}</ol>`;
};
const rowP = l => `<ol class="pipe night af-pipe" style="--n:${l.length}">${l.map(([ic, t, d]) => `<li>${icon(ic)}<b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;
const defs = l => `<dl class="af-defs">${l.map(([a, b, ic]) => `<div><dt>${ic ? icon(ic) : ''}${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const READS = a => {
  const v = a.v.map(x => x[1]).join();
  if (/AI help centre/.test(v)) return ['AI finds the answer to a question, inside the same app.', [['forum', 'Question', 'Asked in plain words'], ['search', 'Search', 'AI looks for the answer'], ['smart_toy', 'Answer', 'Shown in the app'], ['support_agent', 'A person', 'Foundation staff help with the rest']]];
  if (/Number plate/.test(v)) return ['AI reads the number plate, the vehicle registry confirms it, and a person decides.', [['photo_camera', 'Photo', 'The number plate'], ['smart_toy', 'AI reads', 'The registration number'], ['directions_car', 'Registry', 'Confirms the vehicle'], ['person', 'Person', 'Corrects or accepts'], ['database', 'Saved', 'On the truck record']]];
  if (!/Document reading/.test(v)) return null;
  const tax = a.T.ext.some(b => /Tax|GST/.test(b[1].join(' ')));
  return [`AI reads the document, ${tax ? 'an official source confirms it, ' : 'the app checks it, '}and a person decides.`, [['upload_file', 'Upload', 'A photo or a PDF'], ['document_scanner', 'AI reads', 'Fills the fields of the form'], tax ? ['receipt_long', 'Official source', 'Confirms the number and the name'] : ['rule', 'Checks', 'Tests the format and the rules'], ['person', 'Person', 'Corrects or accepts'], ['database', 'Saved', 'With the document beside it']]];
};
const LOGO = {React: 'react', Go: 'go', MongoDB: 'mongodb', PostgreSQL: 'postgresql', Python: 'python', SAP: 'sap', 'Node.js': 'nodejs'};
const sec = (id, t, p, body) => `<section class="af" id="s-${id}"><h2>${t}</h2><p class="lead sml">${p}</p>${body}</section>`;
const fullPage = (a, solo) => {
  const F = a.F, L = links(a), ai = READS(a), T = a.T, own = clientOf(a), sideAll = a.w.flatMap(w => detours(w)), many = a.w.length > 1, cross = (T.cross.find(c => c[0] === 'Security') || [0, []])[1];
  const parts = [
    ['solution', 'Solution', 'Solution architecture', 'The whole app on one page, from the people who use it down to the records it keeps.', `<div class="gap">${solution(a)}</div>`],
    ['workflow', 'Workflow', 'Workflow', `Every request follows ${many ? 'one of these paths' : 'this path'}. It can move only along the lines drawn here.`, a.w.map(w => {
      const d = detours(w);
      return `<section class="wf">${many ? `<h3>${w.n}</h3>` : ''}<div class="pane${w.W > 600 ? ' wide' : ''}" style="--d:${Math.max(400, Math.round(w.W * 1.1) + 48)}px"><div><div class="board night" tabindex="0" role="region" aria-label="Diagram">${workflow(w)}</div>${w.N.length > w.L.length ? key(w) : ''}</div><ol class="steps">${w.L.map((t, k) => `<li data-i="${k}"><span class="n">${k + 1}</span><div><b>${t}</b><p>${w.D[k]}</p></div></li>`).join('')}</ol></div>${d.length ? `<h4 class="af-h">When it leaves the main path</h4>${defs(d.map(([n, f, t]) => [n, t ? `${f ? `Can happen after ${f}, and leads` : 'Leads'} to ${t}.` : `${f ? `Can happen after ${f}. ` : ''}The request ends here.`]))}` : ''}</section>`;
    }).join('') + (a.r.length ? `<section class="wf rul"><h3>Rules built in</h3><ul>${a.r.map(r => `<li>${r}</li>`).join('')}</ul></section>` : '')],
    ['system', 'System design', 'System design', 'One real task, from the first click to the finished record.', talk(a) + (Object.keys(T.note).length ? facts(T.note) : '')],
    ['technical', 'Technical', 'Technical architecture', `The running parts${a.id === 'price' ? ' and what each one does' : ', what each is built with'}, and the path of one request.`, `<ul class="tech">${T.stack.map(t => `<li>${LOGO[t] ? `<i class="tl l-${LOGO[t]}"></i>` : ''}${t}</li>`).join('')}</ul>${technical(T, 'Technical architecture of ' + a.t)}`],
    ['data', 'Data', 'Data architecture', 'The main records, how they belong together, and where each kind of data is kept.', records(a) + `<h4 class="af-h">Where it is kept</h4>` + defs(T.data.map(b => { const n = b[1].join(' '), db = /PostgreSQL|MongoDB|storage/i.test(b[2]) ? b[2].split(',')[0] : ''; return [n, STORE[n] + '.' + (db ? ` <b>${db}</b>` : ''), b[0]]; }))],
    ['pipelines', 'Pipelines', 'Pipelines', 'Work the app does by itself, so that nobody has to remember it.', `<div class="af-pp">${F.P.map(([n, w, d, r]) => `<section><h3>${n}</h3><dl><div><dt>Starts when</dt><dd>${w}</dd></div><div><dt>Does</dt><dd>${d}</dd></div><div><dt>Result</dt><dd>${r}</dd></div></dl></section>`).join('')}</div>`],
    ['integration', 'Integration', 'Integration', L.length ? 'The systems this app talks to. A dashed line is the reply.' : 'This app works on its own. Its data comes from its own users, and no outside system is connected.', L.length ? wires(a, L) : ''],
    ...(ai ? [['ai', 'AI', 'AI in this app', ai[0], rowP(ai[1])]] : []),
    ['security', 'Security', 'Security', 'What each group may do, and what the app checks before it saves anything.', `<h4 class="af-h">Who can do what</h4>${defs(a.u.map((u, i) => [u, F.R[i] + '.', 'person']))}<h4 class="af-h">What is checked</h4>` + rowP([['login', 'Sign-in', 'With the person’s own account'], ['badge', 'Role', 'Decides the lists, forms and buttons'], ...(cross.includes('One-time passwords') || L.some(l => l[1] === 'Phone messages') ? [['sms', 'One-time password', 'Confirms an outside person’s phone']] : cross.includes('Role scope') || cross.includes('Market scope') ? [['map', 'Area', 'Only their own places']] : []), ['rule', 'Stage', 'A step opens only at its own stage'], ['history', 'Log', 'Who did it, when, and the result']])],
    ['deployment', 'Deployment', 'Deployment', 'How a change to this app reaches its users.', rowP([['design_services', 'Build', 'My team builds the change'], ['science', 'Dev', 'My team tests it'], ['how_to_reg', 'QA', 'Users test and approve it'], ['rocket_launch', 'Production', 'After a backup of the app'], ['monitoring', 'Support', 'Logs, alerts and fixes']]) + `<h4 class="af-h">What is tested for this app</h4>` + defs([
      ['Main path', a.w.map(w => `${many ? w.n + ': f' : 'F'}rom “${low(w.L[0])}” to “${low(w.L[w.L.length - 1])}”`).join('. ') + '.', 'account_tree'],
      ...(sideAll.length ? [['Other paths', list2([...new Set(sideAll.map(s => s[0]))].map((s, i) => i ? low(s) : s)) + '.', 'call_split']] : []),
      ['Roles', `${list2(a.u.map((s, i) => i ? low(s) : s))}. Each one sees only what it should.`, 'badge'],
      ['Pipelines', list2(F.P.map((s, i) => i ? low(s[0]) : s[0])) + ', with right and wrong data.', 'api'],
      ...((B => B.length ? [['Connections', `${list2(B)}: a good reply, a refusal and no reply.`, 'link']] : [])(L.filter(l => l[2] !== 'Out').map(l => l[1])))
    ]) + (own && GO[own[0]] ? `<p class="af-go">${icon(GO[own[0]] === 'In UAT' ? 'science' : 'rocket_launch')}<span>${GO[own[0]] === 'In UAT' ? '<b>In UAT</b> Users are testing this app now.' : `<b>${GO[own[0]]}</b> from kick-off to the first version live${own[4].length > 1 ? ', for the whole programme' : ''}.`}</span></p>` : '')]
  ];
  return `<div class="af-nav" role="navigation" aria-label="Parts of this app"><p>${parts.map(p => `<a href="#s-${p[0]}" data-go="s-${p[0]}">${p[1]}</a>`).join('')}</p></div>${parts.map(p => sec(p[0], ...p.slice(2))).join('')}`;
};
main.addEventListener('click', e => { const l = e.target.closest?.('[data-go]'); if (!l) return; e.preventDefault(); document.getElementById(l.dataset.go).scrollIntoView({behavior: 'instant'}); });
let spy = 0;
addEventListener('scroll', () => { if (spy) return; spy = requestAnimationFrame(() => {
  spy = 0; const N = main.querySelector('.af-nav'); if (!N) return;
  let on = null; main.querySelectorAll('.af').forEach(s => { if (s.getBoundingClientRect().top < 180) on = s.id; });
  N.querySelectorAll('a').forEach(l => { const y = l.dataset.go === on; if (y !== l.hasAttribute('aria-current')) { y ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); if (y) { const p = l.parentElement; p.scrollTo({left: l.offsetLeft - p.offsetLeft - 24, behavior: calm ? 'auto' : 'smooth'}); } } });
}); }, {passive: true});
const TOPICS = [['build', 'How it is built'], ['business', 'Business'], ['solution', 'Solution'], ['system', 'System design'], ['workflow', 'Workflow'], ['technical', 'Technical'], ['data', 'Data'], ['pipelines', 'Pipelines'], ['integration', 'Integration'], ['ai', 'AI'], ['security', 'Security'], ['deployment', 'Deployment']];
const topicOf = (a, b) => { const k = (/^v[12]$/.test(a || '') ? b || '' : a || '').replace(/^app-/, ''); return k === 'ai-list' ? 'ai' : Object.hasOwn(PANES, k) ? k : 'build'; };
const plainList = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const lay = (t, note, body, k = '') => `<div class="ly ${k}"><div><h3>${t}</h3><p>${note}</p></div>${plainList(body)}</div>`;
const lays = l => `<div class="lys">${l.map(x => lay(...x)).join('')}</div>`;
const rowsT = (head, rows) => `<table class="chg${head.length < 3 ? ' duo' : ''}"><thead><tr>${head.map((h, i) => i ? `<th scope="col">${h}</th>` : `<td></td>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td data-h="${head[i]}">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
const head2 = (t, p) => `<h2>${t}</h2><p class="lead sml">${p}</p>`;
const more = (t, body) => `<section class="wf"><h2>${t}</h2>${body}</section>`;
const four = l => `<ul class="four">${l.map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join('')}</ul>`;
const fold = (id, t, p, body) => `<section class="dp1"${id ? ` id="${id}"` : ''}><h3>${t}</h3><p>${p}</p><div class="fb">${body}</div></section>`;
const dia = (h, who, msgs) => `<div class="board night" tabindex="0" role="region" aria-label="Diagram">${sequence(who, msgs, 'Steps, ' + h + ': ' + msgs.map(m => m[2]).join(', then '))}</div>`;
const pipe = l => `<ol class="pipe night" style="--n:${l.length}">${l.map(([ic, t, d]) => `<li>${icon(ic)}<b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;
const STDFLOW = {n: 'Standard workflow', W: 900, H: 330, L: ['Submitted', 'Checked', 'Approved', 'Sent to SAP', 'Completed'], D: ['A user fills the form and sends it.', 'Someone checks the details, or sends it back to be corrected.', 'The right person approves. Large requests go to one more approver.', 'The approved record goes to SAP, which returns a code.', 'The record is closed and everyone involved is told.'],
  N: [[10, 130, 152, 56, 'm', ['Submitted'], 'send'], [192, 130, 152, 56, 'm', ['Checked'], 'fact_check'], [374, 130, 152, 56, 'm', ['Approved'], 'how_to_reg'], [556, 130, 152, 56, 'm', ['Sent to SAP'], 'database'], [738, 130, 152, 56, 'm', ['Completed'], 'task_alt'],
    [192, 20, 152, 46, 's', ['Sent back'], 0], [374, 20, 152, 46, 's', ['Next approver'], 0], [374, 256, 152, 46, 'e', ['Rejected'], 0], [556, 256, 152, 46, 'x', ['Error to fix'], 0]],
  E: [[[162, 158, 192, 158], 1], [[344, 158, 374, 158], 1], [[526, 158, 556, 158], 1], [[708, 158, 738, 158], 1], [[268, 130, 268, 66], 0], [[192, 43, 86, 43, 86, 130], 0], [[430, 130, 430, 66], 0], [[470, 66, 470, 130], 0], [[450, 186, 450, 256], 0], [[612, 186, 612, 256], 0], [[652, 256, 652, 186], 0]]};
const PIPES = () => {
  const step = 'Right after', p = (t, w, start, gets, does, back, fail) => [t, w, [['Starts when', start], ['Receives', gets], ['Does', does], ['Returns', back], ['If it fails', fail]]];
  return [
    p('1. Find a supplier', 'Read', 'The user types in the supplier field', 'A few letters and the user’s area', 'Searches active suppliers in the master data', 'Name, SAP code and address', 'The list stays empty and the user can try again'),
    p('2. Check the tax number', 'Check', 'A new supplier’s tax number is entered', 'The tax number', 'Tests the format, looks for a duplicate, then asks the official source', 'Valid or not, with the official name', 'The form shows the reason and cannot be submitted'),
    p('3. Check the budget', 'Check', 'The requester submits', 'Department, amount and month', 'Adds open requests and compares the total with the budget', 'Within budget, or how much is over', 'The request is saved as a draft'),
    p('4. Find the approver', 'Read', step + ' the request is submitted', 'Department, amount and place', 'Reads the role list, then checks who is away', 'The approver for this step', 'The request goes to an admin list'),
    p('5. Create the supplier', 'Write', step + ' finance approves a new supplier', 'Supplier details and documents', 'Saves it in staging, sends it to SAP, then moves it to the master', 'The SAP supplier code', 'It waits in an error stage and can be sent again'),
    p('6. Create the order', 'Exchange', step + ' the final approval', 'Request number, supplier code, items and cost centre', 'Checks it was not sent before, matches the fields and sends it to SAP', 'The order number', 'SAP’s message is shown and the purchase team corrects it'),
    p('7. Receive the delivery', 'Exchange', 'SAP reports that goods arrived', 'Order number, items and quantity', 'Finds the request and compares the quantity', 'Received in full or in part', 'It is logged for the purchase team to match by hand'),
    p('8. Remind approvers', 'On a schedule', 'Every morning', 'Nothing', 'Finds requests that have waited too long', 'One e-mail for each approver', 'It is logged, and the next run includes them')
  ];
};
const PANES = {
pipelines: () => head2('Pipelines in an app', 'The app decides when to call a pipeline. The pipeline decides what happens to the data.') + dia('Saving a new customer', [['account_tree', 'App'], ['api', 'Pipeline'], ['database', 'Master data'], ['database', 'SAP']], [[0, 1, 'Sends the form'], [1, 1, 'Checks required fields'], [1, 2, 'Looks for a duplicate'], [2, 1, 'None found'], [1, 3, 'Sends it to SAP'], [3, 1, 'Customer code'], [1, 2, 'Saves record and code'], [1, 0, 'Answer for the user']]) + more('Four kinds of pipeline', four([['Read', 'Brings a list or one record.'], ['Check', 'Says yes or no, with the reason.'], ['Write', 'Creates or changes a record.'], ['Exchange', 'Sends to or receives from another system.']])) + more('What pipelines do in my apps', rowsT(['', 'What it does', 'Example'], [['Check values', 'Refuses a wrong value before any work starts', 'Required fields, length, format'], ['Check identity numbers', 'Tests the format of official numbers', 'PAN, Aadhaar, DIGIPIN'], ['Look for duplicates', 'Searches the existing records', 'Same tax number, same mobile'], ['Ask another service', 'Gets an official answer', 'Tax and bank checks'], ['Apply rules', 'Changes or fills values by condition', 'Approver by amount and place'], ['Take different paths', 'New and existing records are handled differently', 'Create or update in SAP'], ['Work on data', 'Reads and writes the shared records', 'Customer, vendor, truck'], ['Read with AI', 'Takes details from a document', 'PAN card, quotation'], ['Tell others', 'Sends the result to other systems and people', 'SAP, e-mail, SMS'], ['Run on time', 'Starts by itself on a schedule', 'Reminders, expiry checks']])) + more('Every pipeline in the purchase approval app', `<p class="lead sml">A made-up app, with eight pipelines.</p><div class="pps">${PIPES().map(([t, p, b]) => `<section><h3>${t}</h3><p>${p}</p><dl>${b.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl></section>`).join('')}</div>`),
system: () => (head2('System design of an app', 'What happens between a click and a finished record.') + dia('One request, from click to result', [['laptop_mac', 'User'], ['account_tree', 'App'], ['api', 'Pipeline'], ['database', 'SAP']], [[0, 1, 'Submits a step'], [1, 1, 'Checks role and form'], [1, 1, 'Saves the new stage'], [1, 2, 'Calls the pipeline'], [2, 3, 'Sends the record'], [3, 2, 'Code or error'], [2, 1, 'Saves the answer'], [1, 0, 'Shows the next stage']])) + more('What I plan for in every app', rowsT(['', 'What can go wrong', 'How the app is designed'], [['Other system is down', 'SAP does not answer', 'The record is already saved, and waits in an error stage to be sent again'], ['Duplicate record', 'The same customer is entered twice', 'Tax number and other key fields are checked before saving'], ['Long work', 'A step has many jobs', 'Only the jobs the user needs run at once. The rest run in the background'], ['Long lists', 'Thousands of records', 'A list opens page by page, with only the records for that role'], ['No approver', 'A person has left or is on leave', 'Approvers come from a list of roles, and can be passed on for fixed dates']])) + more('Designing for growth', rowsT(['', 'The choice', 'How I decide'], [['Structure', 'One program or separate services', 'One program is simple to run. Separate services are easier to grow.'], ['More users', 'A bigger machine or more copies', 'More copies when the load goes up and down'], ['Background work', 'Inside the app or in a queue', 'A queue, when the work must survive a restart'], ['Many apps', 'Own data or shared master', 'Requests stay with the app. Customers and vendors are shared.'], ['Failure', 'What stops, and what goes on', 'One failed part should not stop the others']])),
build: () => head2('How an app is built', 'Eight steps, shown with a made-up purchase approval app.') + `<ol class="bld">${([['Understand the process', 'I map who does what, the rules and the exceptions.', 'Staff ask for a purchase. A manager and finance approve it.'], ['Draw the workflow', 'Each stage and decision becomes a step.', 'Requested, manager approved, finance approved, ordered.'], ['Build the forms', 'Every step gets its fields and checks.', 'Item, quantity, price and supplier. A price is required.'], ['Set the roles', 'Who can start, see, approve and send back.', 'Requester, manager and finance.'], ['Connect the systems', 'After a step, a pipeline sends the record to the other system.', 'The approved request creates an order in SAP.'], ['Add AI where it helps', 'A single step can ask AI to read a document.', 'AI reads the price from the supplier’s quotation.'], ['Add lists, reports and alerts', 'Each role sees its own work.', 'The manager gets an alert and a list of open requests.'], ['Test and release', 'The app is tested in each environment before it goes live.', 'One department first, then the whole company.']]).map(([a, b, c], i) => `<li><i>${i + 1}</i><div><b>${a}</b><p>${b}</p></div><p class="eg"><span>Example</span>${c}</p></li>`).join('')}</ol>` + more('What changes and what stays', `<div class="two"><div><h3>Changes with every app</h3>${plainList(['The workflow', 'Forms and rules', 'Roles and approvers', 'Which systems it connects to', 'Lists and reports'])}</div><div class="same2"><h3>Stays the same</h3>${plainList(['How people sign in', 'How access is checked', 'How data is stored', 'How systems are connected', 'How it is tested and released'])}</div></div>`) + more('How I would build custom software', `<p class="lead sml">The same thinking applies when an app is written in code. I would design the solution and the integration, and review that the developers’ work follows the planned architecture.</p><div class="two"><div><h3>First, the base under the app</h3>${plainList(['Sign-in and roles', 'A database design that can grow', 'Pipelines to other systems', 'A queue for background work', 'Logs, backup and recovery', 'Dev, QA and production'])}</div><div class="same2"><h3>Then, the app on top</h3>${plainList(['The business process', 'Workflow and approvals', 'Forms and their checks', 'What each role can see and do', 'What happens when a step fails', 'Reports, alerts and AI help'])}</div></div>`),
business: () => head2('Business architecture', 'The process comes first. Every app I design follows this path.') + pipe([['edit_document', 'Request', 'Someone needs something'], ['fact_check', 'Check', 'Are the details right?'], ['how_to_reg', 'Approve', 'The right person decides'], ['database', 'Record', 'SAP and the app agree'], ['query_stats', 'Follow up', 'Reports, reminders, renewals']]) + more('What I ask before designing', rowsT(['', 'The question', 'What it decides'], [['People', 'Who starts it, who approves it and who only looks?', 'Roles and access'], ['Process', 'Where does it start and end, and what sends it back?', 'Workflow'], ['Rules', 'What must never be allowed?', 'Checks in the form and the pipeline'], ['Records', 'Which system holds the final record?', 'Data and integration'], ['Result', 'What should be faster or more accurate afterwards?', 'Reports and targets']])),
solution: () => head2('Solution architecture', 'The whole picture in five layers.') + lays([
  ['People', 'Who uses the app', ['Field teams', 'Office teams', 'Approvers', 'Customers and partners']],
  ['Business app', 'The part made for this client', ['Workflow', 'Forms', 'Rules', 'Roles', 'Lists', 'Reports']],
  ['Shared services', 'Used by every app', ['Approvals', 'Documents', 'Alerts', 'Files', 'Sign-in and roles'], 'mid'],
  ['Integration', 'How it talks to other systems', ['Pipelines', 'Live checks', 'Call backs', 'Schedules']],
  ['Data and systems', 'Where the records live', ['Request records', 'Master data', 'SAP', 'Tax and bank checks', 'E-signing', 'AI document reading']]
]) + more('Design decisions I make', rowsT(['', 'What it gives', 'What it costs'], [['Build on a low-code platform', 'Forms, stages and approvals change without writing code', 'Bound to what the platform can do'], ['Keep integration outside the app', 'One pipeline can serve many apps', 'Two things to release instead of one'], ['Save in the app first, then send to SAP', 'No work is lost when SAP is down', 'Records can differ until the retry succeeds'], ['Hold a new record until SAP returns a code', 'The master holds only records that exist in SAP', 'One more table to watch'], ['Find approvers from a list of roles and places', 'People can change without touching any app', 'Every app depends on that list being right'], ['Write code only for heavy calculations', 'Pricing and map work run fast', 'Needs developers to change']])),
workflow: () => head2('Workflow architecture', 'The part that changes most from app to app. These are the pieces every workflow is made of.') + `<div class="board night" tabindex="0" role="region" aria-label="Diagram">${workflow(STDFLOW)}</div>` + more('Rules inside a workflow', four([['Who can act', 'Each step is open only to the role or person it belongs to.'], ['What must be true', 'A step cannot be completed until its checks pass.'], ['Where it goes next', 'Amount, place or type decides the next approver.'], ['What happens after', 'Alerts, documents and SAP updates run on their own.']])) + more('What happens after a step', `<p class="lead sml">The user does nothing more. The rest runs on its own.</p>${pipe([['task_alt', 'Step completed', 'The app saves the record'], ['database', 'SAP updated', 'A pipeline sends the record'], ['task_alt', 'Reply saved', 'The SAP code is kept'], ['mail', 'Alert sent', 'The next person is told']])}`) + more('Changes and failures', four([['A new version', 'An open request should finish on the workflow it started with.'], ['Retry', 'A short technical fault is tried again.'], ['Error stage', 'A refused record waits in its own stage until it is corrected.'], ['History', 'Every step is kept, with who and when.']])),
technical: () => head2('Technical architecture', 'The working parts, what each is built with, and the path of one request.') + `<div class="gap">${technical(D.REF, 'Technical architecture of an app')}</div>`,
data: () => head2('Data architecture', 'New records and SAP changes reach the same master data by two separate paths.') + `<div class="gap">${dataView()}</div>` + more('What is stored where', rowsT(['', 'What it holds', 'Where'], [['Request record', 'Form values, stage and every reply from another system', 'MongoDB'], ['Staging', 'A new record, until SAP returns its code', 'PostgreSQL'], ['Master data', 'Approved records that every app shares', 'PostgreSQL'], ['Reference lists', 'Roles, places and options', 'PostgreSQL'], ['Logs', 'Who did what and when', 'PostgreSQL']])),
integration: () => head2('Integration architecture', 'An app never talks to SAP by itself. A pipeline checks, sends and records every call.') + dia('Creating a record in SAP', [['account_tree', 'App'], ['api', 'Pipeline'], ['database', 'Database'], ['database', 'SAP']], [[0, 1, 'Sends the record'], [1, 1, 'Checks data and rules'], [1, 2, 'Saves it in staging'], [1, 3, 'Asks SAP to create it'], [3, 1, 'Code or error'], [1, 2, 'Moves it to the master'], [1, 0, 'Result for the user']]) + more('Four ways the systems connect', rowsT(['', 'How it works', 'Used for'], [['Live check', 'The app asks the other system while the form is open', 'Tax and bank details, duplicates'], ['Send after save', 'The stage is saved, then a job sends the record', 'New records in SAP'], ['Call back', 'The other system answers when it is ready', 'Signed agreements, SAP approvals'], ['Schedule', 'A job picks up what is waiting', 'SAP changes, reminders, expiry checks']])),
ai: () => head2('AI architecture', 'AI reads the document, an official source confirms it, and a person decides.') + dia('When AI checks a document', [['laptop_mac', 'User'], ['api', 'Pipeline'], ['smart_toy', 'AI'], ['receipt_long', 'Official source']], [[0, 1, 'Uploads a document'], [1, 2, 'Asks AI to read it'], [2, 1, 'Details from the document'], [1, 3, 'Checks the number'], [3, 1, 'Official record'], [1, 1, 'Compares both'], [1, 0, 'Shows differences'], [0, 0, 'Confirms or corrects']]) + more('Rules I follow', four([['AI reads', 'It takes details from documents and photos.'], ['A source confirms', 'Numbers are checked with the official record.'], ['A person decides', 'The user confirms or corrects every value.'], ['Work goes on', 'If AI is not available, the user types the details.']])) + more('When an AI agent does a task', dia('When an AI agent does a task', [['smart_toy', 'AI agent'], ['menu_book', 'Knowledge'], ['how_to_reg', 'Approver'], ['account_tree', 'Workflow']], [[0, 0, 'Picks up a task'], [0, 1, 'Asks for the facts'], [1, 0, 'Facts, with the source'], [0, 0, 'Decides what to do'], [0, 2, 'Asks, if above its limit'], [2, 0, 'Approves or refuses'], [0, 3, 'Completes the step'], [3, 0, 'Step recorded']])) + more('Where AI works in an app', rowsT(['', 'What AI does', 'Who decides'], [['Reads', 'Takes details from documents and photos', 'The user confirms'], ['Answers', 'Explains data and errors in plain words', 'The user, with only the data they can access'], ['Suggests', 'Works out the next step', 'The user or approver'], ['Acts', 'An agent completes a task', 'A person approves anything above a set limit']])) + `<div class="acts2"><a href="./#ai">See how I use AI in apps${icon('chevron_right')}</a></div>`,
security: () => head2('Security architecture', 'Access is checked at every step, and every change leaves a record.') + pipe([['login', 'Sign in', 'With the person’s own account'], ['badge', 'Role', 'What this role may open'], ['map', 'Area', 'Only their own region or team'], ['rule', 'Checks', 'Bad data is refused'], ['history', 'Record', 'Who, when, old and new value']]) + more('Rules I design with', four([['The right approver', 'People approve only for their own area. They can pass this on for fixed dates.'], ['Outside people', 'Customers take part with a one-time code or a signing link.'], ['A record of changes', 'Old and new values are kept for master data.'], ['Only what is needed', 'Each list shows a person the records they work on, and no more.']])),
deployment: () => head2('Deployment architecture', 'An app moves from one environment to the next, and each one has its own test.') + pipe([['design_services', 'Build', 'My team builds the app'], ['science', 'Dev', 'My team tests it'], ['how_to_reg', 'QA', 'Users test and approve it'], ['rocket_launch', 'Production', 'One group first, then everyone'], ['monitoring', 'Support', 'Logs, alerts and fixes']]) + more('How I plan the release', four([['One group first', 'A state, a plant or a department uses it before everyone else.'], ['Backup', 'The app is backed up before a production release.'], ['Going back', 'It can be restored from that backup.'], ['Support', 'My team watches the logs and fixes what users report.']]))
};
const T3 = (h, rows) => rowsT(['', ...h], rows);
const DEEP = {
business: () => [['The example, step by step', 'Who does what in a purchase approval', T3(['Who', 'What they decide'], [['Request', 'Requester', 'What is needed, how many and by when'], ['Check', 'Department head', 'Is it needed, and is there budget?'], ['Approve', 'Finance', 'Price, supplier and cost centre'], ['Order', 'Purchase team', 'Nothing new. The order goes to SAP'], ['Receive', 'Requester', 'Did the right goods arrive?']])],
  ['Exceptions to settle early', 'These change the design more than the main path', T3(['Question', 'Usual answer'], [['Urgent request', 'Can a step be skipped?', 'No. It gets a shorter time limit and an alert'], ['Changed price', 'Is approval needed again?', 'Yes, above an agreed difference'], ['Cancelled request', 'Who can cancel, and until when?', 'The requester, until the order is in SAP'], ['Old records', 'Do they come into the new app?', 'Open ones do. Closed ones stay for reference']])],
  ['How success is measured', 'Agreed before the build starts', T3(['Measure', 'Where it comes from'], [['Speed', 'Days from request to order', 'Time stamps on each stage'], ['Quality', 'Requests sent back', 'Send-back reasons'], ['Use', 'Requests made outside the app', 'Orders in SAP with no request number']])]],
solution: () => [['Where each rule belongs', 'The same rule in the wrong place causes most faults', T3(['Example', 'Why there'], [['Form', 'Quantity must be above zero', 'The user sees it at once'], ['Workflow', 'Above a set amount, finance must approve', 'It decides who acts next'], ['Pipeline', 'The supplier must be active', 'It protects the data, whichever app calls'], ['SAP', 'The cost centre must be open', 'SAP owns that record']])],
  ['Build, reuse or connect', 'How each need is met', T3(['Choice', 'Reason'], [['Approval flow', 'Build', 'Different for every client'], ['Sign-in, alerts, files', 'Reuse', 'The same everywhere'], ['Supplier list', 'Connect to the master', 'It must not be copied'], ['E-signing, tax checks', 'Connect to a service', 'They need an official source'], ['Heavy calculation', 'Write code', 'Too slow as a workflow step']])],
  ['Questions about size and use', 'These shape the design before any screen', T3(['Question', 'What it changes'], [['Users', 'How many at the busiest hour?', 'Hosting and list design'], ['Records', 'How many each month, and kept how long?', 'Indexes and archive'], ['Place', 'Office, plant or field?', 'Desktop or mobile first'], ['Dependence', 'Can work go on if SAP is down?', 'Waiting stages and retry']])]],
system: () => [['Kinds of failure', 'Each one needs a different answer', T3(['What the app does', 'What the user sees'], [['Wrong data', 'Stops before saving', 'The field and the reason'], ['Refused by SAP', 'Keeps the record in an error stage', 'SAP’s message, and a way to correct it'], ['No answer', 'Keeps the record and offers a retry', 'The record is saved and waiting'], ['Answer lost on the way', 'Checks if the record exists before sending again', 'One record, not two'], ['Mail or alert failed', 'Logs it and carries on', 'Nothing. The step is complete']])],
  ['What must finish at once', 'And what can wait', T3(['When', 'Reason'], [['Checks', 'While the user waits', 'They must be able to correct it'], ['Saving the stage', 'While the user waits', 'Nothing may be lost'], ['SAP call', 'At once if the next step needs the code', 'The code is shown on the record'], ['E-mail, PDF, reports', 'In the background', 'Nobody is waiting for them']])],
  ['Keeping it fast', 'What usually slows an app down', T3(['Cause', 'Design'], [['Lists', 'All records loaded together', 'One page at a time, with filters'], ['Forms', 'Too many live checks', 'Check when the field is complete, not on each key'], ['Records', 'Files and history kept inside', 'Files and logs stored separately'], ['Reports', 'Run on live records', 'Summary tables or a set time']])]],
workflow: () => [['Stages of the example', 'Purchase approval, stage by stage', T3(['Who acts', 'Where it can go'], [['Draft', 'Requester', 'Submitted'], ['Submitted', 'Department head', 'Finance check, sent back or rejected'], ['Finance check', 'Finance', 'Approved, sent back or rejected'], ['Approved', 'System', 'Ordered, or SAP error'], ['SAP error', 'Purchase team', 'Corrected and sent again'], ['Ordered', 'Requester', 'Received'], ['Received', 'Nobody', 'Closed']])],
  ['Who approves', 'Set in a table, so a change needs no new design', T3(['Approver', 'If that person is away'], [['Small amount', 'Department head', 'The person they named for those dates'], ['Medium amount', 'Department head, then finance', 'Same rule for both'], ['Large amount', 'Both, then a director', 'A second director'], ['No approver found', 'Goes to an admin list', 'The request never disappears']])],
  ['Inside one step', 'What happens from opening the form to the next stage', T3(['What runs', 'If it fails'], [['Open', 'Known values are filled in', 'The user types them'], ['Submit', 'Role and field checks', 'The form stays open'], ['Before saving', 'A pipeline can check and refuse', 'The step is stopped with a message'], ['Save', 'Values and the new stage', 'The user is told'], ['After saving', 'The record goes to SAP and alerts go out', 'The next stage is an error stage']])],
  ['Send back, reject and cancel', 'Three actions that look alike', T3(['What it means', 'What is kept'], [['Send back', 'Correct it and submit again', 'The same record, with the reason'], ['Reject', 'The decision is no', 'The record is closed'], ['Cancel', 'No longer needed', 'The record is closed, with who and when']])]],
technical: () => [['The path of one click', 'From the form to the database', T3(['Part', 'Work done'], [['1', 'Browser', 'Checks the form and sends it'], ['2', 'App', 'Confirms the login and the role'], ['3', 'App', 'Saves the values and moves the stage'], ['4', 'App', 'Starts the work that follows this step'], ['5', 'Pipeline', 'Checks the caller, the data and the rules'], ['6', 'Pipeline', 'Reads and writes the master data'], ['7', 'App', 'Saves the answer and shows the next screen']])],
  ['How a live look-up works', 'For example, choosing a supplier', T3(['What happens', 'Why'], [['Type', 'The user enters a few letters', 'The full list is never loaded'], ['Search', 'Only active suppliers for that area', 'Wrong choices are not offered'], ['Select', 'Address and tax number fill in', 'Nobody types them again'], ['Save', 'The supplier’s key is kept, not only the name', 'The link survives a name change']])],
  ['When code is the better choice', 'Where low-code should stop', T3(['Low-code', 'Code'], [['Forms and approvals', 'Best choice', 'Slow to change'], ['Rules on one record', 'Best choice', 'Not needed'], ['Thousands of rows at once', 'Too slow', 'Best choice'], ['Maps and special screens', 'Limited', 'Best choice']])]],
data: () => [['Tables in the example', 'How a purchase request is stored', T3(['What it holds', 'Linked to'], [['Request', 'Number, date, requester, amount, stage', 'Department'], ['Request items', 'Item, quantity, price', 'Request'], ['Approvals', 'Who, decision, reason, time', 'Request'], ['Documents', 'Type, file, uploaded by', 'Request'], ['Supplier', 'Name, tax number, SAP code, status', 'Used by many apps'], ['SAP exchange', 'What was sent, the answer, the time', 'Request']])],
  ['Who owns each field', 'One owner stops two systems from fighting', T3(['Owner', 'Rule'], [['Supplier name', 'SAP', 'The app shows it and does not change it'], ['Request stage', 'App', 'SAP never sees it'], ['Order number', 'SAP', 'Saved in the app when SAP returns it'], ['Approver', 'Role list', 'Read at the moment of approval, then kept']])],
  ['Rules that keep data clean', 'Used in the form and in the pipeline', T3(['Rule', 'Example'], [['Unique', 'One record for each real thing', 'One tax number, one supplier'], ['Complete', 'Required fields depend on the case', 'Import papers only for foreign suppliers'], ['Same format', 'Codes chosen from a list', 'State code, not a typed name'], ['Never deleted', 'Marked as closed', 'Old requests still open correctly']])],
  ['Making records ready for reports', 'So a report does not slow the app', T3(['How', 'Result'], [['Live record', 'Kept as one full record', 'Easy to add a field'], ['List copy', 'A flat copy is made after each step', 'Lists and filters stay fast'], ['Shared data', 'Saved in PostgreSQL by the pipeline', 'Other apps and reports can use it']])]],
pipelines: () => [['A request and its answer', 'Checking a supplier, in the example', T3(['Sent to the pipeline', 'Sent back'], [['Tax number', 'As typed by the user', 'Valid or not'], ['Name', 'As typed by the user', 'The official name'], ['Already exists', '', 'Yes, with the SAP code'], ['Result', '', 'Success, or a message the user can act on']])],
  ['Checks, in order', 'Quick ones first, so a bad request ends early', T3(['Check', 'If it fails'], [['1', 'Is the caller allowed?', 'Refused'], ['2', 'Are all fields there, in the right format?', 'The missing field is named'], ['3', 'Does the record already exist?', 'The existing one is returned'], ['4', 'Do the business rules allow it?', 'The rule is explained'], ['5', 'Does the other system accept it?', 'Its message is saved and shown']])],
  ['Inside the pipeline', 'The five parts, and what each one contains', T3(['What it contains', 'Example'], [['Request', 'Field names and types', 'Tax number, text, required'], ['Checks', 'Simple conditions', 'Amount above zero'], ['Rules', 'Business conditions', 'Supplier not blocked'], ['Script', 'Code that reads and writes data', 'Find, save, send to SAP'], ['Answer', 'The reply, and calls to others', 'Code for the app']])],
  ['Safe to run twice', 'A repeated call must not create a second record', T3(['Design', 'Example'], [['Before sending', 'Look for the request number', 'Already sent? Return the saved code'], ['While sending', 'Mark the record as in progress', 'A second click waits'], ['After sending', 'Save the answer before anything else', 'A later fault cannot lose the code']])]],
integration: () => [['Matching the fields', 'A part of the example, agreed with the SAP team', T3(['In SAP', 'Rule'], [['Request number', 'Reference', 'Sent as it is, used to find the order again'], ['Supplier', 'Vendor code', 'Code, never the name'], ['Quantity', 'Quantity and unit', 'Unit changed to the SAP unit'], ['Needed by', 'Delivery date', 'SAP date format'], ['Department', 'Cost centre', 'Looked up in a list']])],
  ['Errors from the other system', 'Sorted by who can fix them', T3(['Example', 'Who fixes it'], [['Data', 'The cost centre is closed', 'The user or purchase team'], ['Set-up', 'The supplier is not open for this plant', 'The master data team'], ['Access', 'The login was refused', 'The SAP team'], ['Connection', 'No answer in time', 'Sent again from the error stage']])],
  ['What to agree before the build', 'Most delays come from these', T3(['Question', 'Why it matters'], [['Owner', 'Which system creates the number?', 'Stops duplicates'], ['Timing', 'Live, or a few times a day?', 'Decides the design'], ['Volume', 'How many calls in the busiest hour?', 'Limits on both sides'], ['Testing', 'Is there a test system with real-like data?', 'Faults are found before users see them'], ['Changes', 'Who tells whom before a field changes?', 'Avoids sudden failures']])],
  ['Finding differences', 'Two systems will not always agree', T3(['Check', 'Action'], [['Missing', 'Approved in the app, not in SAP', 'Send again'], ['Different', 'A value was changed on one side', 'The owner’s value wins'], ['Extra', 'In SAP with no request', 'Report it']])]],
ai: () => [['Reading a document, in detail', 'A supplier’s quotation, in the example', T3(['What happens', 'Safeguard'], [['Upload', 'PDF or photo', 'File type and size are checked'], ['Read', 'AI returns named fields', 'Only the fields that were asked for'], ['Check', 'Totals and formats are tested', 'Quantity times price must match'], ['Compare', 'Official or master record', 'Differences are marked'], ['Confirm', 'The user accepts or corrects', 'The final value is the user’s']])],
  ['When AI is wrong or unavailable', 'The work must go on', T3(['What the app does', 'Result'], [['Cannot read it', 'Leaves the field empty', 'The user types it'], ['Not sure', 'Marks the field', 'The user looks twice'], ['No answer', 'Tries another AI model, then opens the normal form', 'No step depends only on AI']])],
  ...([])],
security: () => [['Who can do what', 'Roles in the example', rowsT(['', 'Requester', 'Department head', 'Finance', 'Admin'], [['Create a request', 'Yes', 'Yes', 'No', 'No'], ['See requests', 'Own', 'Own department', 'All', 'All'], ['Approve', 'No', 'Own department', 'Yes', 'No'], ['Change after approval', 'No', 'No', 'No', 'No'], ['Change roles', 'No', 'No', 'No', 'Yes']])],
  ['Checks in more than one place', 'Hiding a button is not security', T3(['What is checked', 'Why'], [['Screen', 'Which menus and buttons appear', 'Keeps it simple for the user'], ['List', 'Which records are sent', 'Others’ data never reaches the screen'], ['Step', 'Role and stage, again', 'Stops a copied link'], ['Pipeline', 'The caller and the data', 'Protects the shared records']])],
  ['Conflicts to avoid', 'One person should not control everything', T3(['Rule', 'Example'], [['Own request', 'Nobody approves their own', 'A head’s request goes one level up'], ['Two hands', 'Create and pay are separate', 'Requester and finance'], ['Leavers', 'Access ends with the job', 'Open approvals move to the next person']])]],
deployment: () => [['What is tested, and by whom', 'Before users see it', T3(['Who', 'What they look for'], [['Each step', 'My team', 'Every field, role and message'], ['Integration', 'My team and the SAP team', 'Success, refusal and no answer'], ['Full process', 'Users', 'Their real cases, from start to end'], ['Access', 'My team', 'What each role must not see'], ['Load', 'My team', 'The busiest hour']])],
  ['What moves with a release', 'And what stays in its place', T3(['Moves', 'Stays'], [['Design', 'Workflow, forms, lists', ''], ['Pipelines', 'Flows and scripts', ''], ['Settings', '', 'Addresses and keys, different in each place'], ['Data', '', 'Test records never go to production'], ['Lists', 'New options', 'Roles and people of that place']])],
  ['Go-live day', 'In order', T3(['Work', 'Ready when'], [['1', 'Back up the current design', 'It can be restored'], ['2', 'Release the pipelines, then the app', 'A test call works'], ['3', 'Load roles and master data', 'Each approver is found'], ['4', 'Run one real case', 'It reaches SAP'], ['5', 'Open it to the first group', 'They finish a request alone'], ['6', 'Watch the logs', 'No unknown errors']])],
  ['Changing a live app', 'Open requests must not break', T3(['Safe', 'Needs a plan'], [['Form', 'A new optional field', 'A new required field'], ['Workflow', 'A new alert', 'Removing a stage that has open requests'], ['Pipeline', 'A new version beside the old one', 'Changing what an existing one returns']])]]
};
const deeper = id => DEEP[id] ? `<section class="wf deep"><h2>In more detail</h2><p class="lead sml">Most of these use the purchase approval example.</p>${DEEP[id]().map(([t, p, b]) => `<section class="dp1"><h3>${t}</h3><p>${p}</p><div class="fb">${b}</div></section>`).join('')}</section>` : '';
const architecture = (gi, ai) => {
  const id = topicOf(gi, ai), nx = TOPICS[TOPICS.findIndex(t => t[0] === id) + 1];
  return `<header class="pad night slim"><div class="in"><h1 tabindex="-1">Application architecture and system design</h1><p class="lead">How I design a business application, from the process to the go-live. One made-up purchase approval app is used as the example.</p></div></header>
<section class="pad arch"><div class="in"><div class="tp" role="navigation" aria-label="Topics"><p>${TOPICS.map(([k, n]) => `<a href="#architecture/${k}"${k === id ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</p><label>Topic<select onchange="location.hash=this.value">${TOPICS.map(([k, n]) => `<option value="#architecture/${k}"${k === id ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="pn">${PANES[id]()}${deeper(id)}<div class="nxt">${nx ? `<a href="#architecture/${nx[0]}">Next: ${nx[1]}${icon('arrow_forward')}</a>` : `<a href="#industry">See the apps I have built${icon('arrow_forward')}</a>`}<button type="button" onclick="document.querySelector('.tp').scrollIntoView()">All topics</button></div></div></div></section>`;
};
// how the cement apps work together, shown with those apps
const cementFlows = () => `<section class="wf" id="flows"><h2>How these apps work together</h2><p class="lead sml">Places and roles come first. Customers, vendors and warehouses build on them, then trucks, order release and freight rates. Select an app to open it.</p><div class="board night" tabindex="0" role="region" aria-label="Diagram" style="margin-top:20px">${chain(D.chainW)}</div><div class="folds">${fold('', 'Creating a customer in SAP', 'The new customer waits until SAP returns its code', dia('Creating a customer in SAP', [['bolt', 'App'], ['api', 'Integration service'], ['database', 'PostgreSQL'], ['swap_horiz', 'SAP PI'], ['database', 'SAP']], [[0, 1, 'Sends the customer'], [1, 1, 'Checks the data and rules'], [1, 2, 'Saves it in staging'], [1, 3, 'Publishes the message'], [3, 4, 'Creates the customer'], [4, 3, 'Customer code'], [3, 1, 'Code or error'], [1, 2, 'Moves it to the master'], [1, 0, 'Result']]))}${fold('', 'When a customer changes in SAP', 'Both sides are compared until they agree', '<p>The timestamp shows that the second message is the service’s own update, so the loop does not start again.</p>' + dia('When a customer changes in SAP', [['database', 'SAP'], ['table_rows', 'IDoc queue'], ['schedule', 'Sync service'], ['database', 'Master data'], ['map', 'Places and roles'], ['admin_panel_settings', 'Admin']], [[0, 1, 'IDoc for the change'], [2, 1, 'Scheduled job picks it up'], [2, 0, 'Asks for the full record'], [0, 2, 'Complete master record'], [2, 3, 'Compare and refresh'], [2, 4, 'Checks the other values'], [4, 2, 'Correct sales area and codes'], [2, 3, 'Saves the corrections'], [2, 0, 'Sends the correction'], [0, 1, 'Second IDoc'], [2, 2, 'Compares the timestamp'], [2, 1, 'All correct, cycle ends'], [2, 5, 'If not, flags for action']]))}</div></section>`;
// where data rests and how it moves
const dataView = () => {
  const u = 'd' + uid++, N = [
    ['edit_document', 'App form', 'User input', 10, 40], ['database', 'Request record', 'Form and stage', 220, 40, 1], ['database', 'Staging', 'Waits for SAP', 430, 40, 1], ['database', 'Master data', 'One shared source', 640, 130, 2], ['apps', 'All apps', 'Look-ups and lists', 850, 40],
    ['database', 'SAP', 'System of record', 10, 220], ['table_rows', 'Waiting list', 'Changes from SAP', 220, 220, 1], ['data_object', 'SAP reply', 'Full record', 430, 220, 1], ['query_stats', 'Reports', 'Read only views', 850, 130], ['history', 'Change logs', 'Old and new values', 850, 220, 1],
    ['map', 'Reference lists', 'Roles and places', 640, 310, 1]];
  const E = [[0, 1, 'Submit'], [1, 2, 'Approve'], [2, 3, 'SAP code'], [3, 4], [3, 8], [3, 9], [5, 6, 'Change'], [6, 7, 'Fetch'], [7, 3, 'Split'], [10, 3]];
  const UN = [0, 1, 2, 7, 7, 7, 3, 4, 5, 6], SAY = ['A form becomes a request record', 'After approval, the record waits in staging', 'SAP returns a code, and the record moves to master data', 'A change in SAP joins a waiting list', 'The full record is fetched from SAP', 'It is split up and saved in the same master data', 'Reference lists supply roles and places', 'Apps, reports and change logs use the master data'];
  const w = 156, h = 56, m = i => [N[i][3], N[i][4] + h / 2];
  const P = E.map(([a, b]) => { const [ax, ay] = m(a), [bx, by] = m(b); return a === 10 ? `M${ax + w / 2} ${ay - h / 2}V${by + h / 2 + 5}` : ay === by ? `M${ax + w} ${ay}H${bx - 5}` : `M${ax + w} ${ay}H${ax + w + (bx - ax - w) / 2}V${by + (a === 2 ? -12 : a === 7 ? 12 : 0)}H${bx - 5}`; });
  return `<div class="board night" tabindex="0" role="region" aria-label="Diagram"><svg viewBox="0 0 1016 378" style="max-width:1016px;min-width:820px" role="img" aria-label="Data flow: a form becomes a request record, then a staging row, then master data once SAP returns the code. SAP changes arrive as IDocs through their own queue and go straight to the master data."><defs>${arrow(u, '#9ccaff')}</defs><text class="hd" x="10" y="24" style="fill:#8fc0ff">New record, from an app</text><text class="hd" x="10" y="204" style="fill:#8fc0ff">Change, from SAP</text>
${P.map((d, i) => `<g data-u="${UN[i]}" data-n="n${E[i][0]} n${E[i][1]}" data-c="${SAY[UN[i]]}"><path class="mv" d="${d}" fill="none" stroke="#9ccaff" stroke-width="2" marker-end="url(#${u})"/>${E[i][2] ? `<text class="sm" text-anchor="middle" style="fill:#fff" x="${N[E[i][0]][3] + w + 27}" y="${m(E[i][0])[1] + (E[i][0] === 2 ? -9 : E[i][0] === 7 ? 19 : -9)}"${E[i][0] === 2 ? ' dx="6"' : ''}>${E[i][2]}</text>` : ''}</g>`).join('')}
${N.map(([ic, t, s, x, y, k], i) => `<g class="nd" data-k="n${i}"><rect class="bx" x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${k === 2 ? '#fff' : k ? '#0f3f8f' : '#14326a'}" stroke="${k === 2 ? '#fff' : '#6ea6f7'}" stroke-width="1.3"/><svg x="${x + 9}" y="${y + 18}" width="20" height="20" fill="${k === 2 ? '#1a56c4' : '#9ccaff'}"><use href="#i-${ic}"/></svg><text class="hd" x="${x + 36}" y="${y + 24}"${k === 2 ? ' style="fill:#0c2a66"' : ''}>${t}</text><text class="sm" x="${x + 36}" y="${y + 42}"${k === 2 ? ' style="fill:#3a5078"' : ''}>${s}</text></g>`).join('')}</svg></div>`;
};

// diagrams play one step at a time: one thing lit, one short caption
let quiet = false, live = null, players = [], watch = null;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
const unitsOf = el => {
  if (!el.matches('.board')) return [...el.children].map(c => {
    const b = c.querySelector('b,h3'), p = c.querySelector('span:not(.n),p');
    return {els: [c], cap: b.textContent + (p ? ': ' + p.textContent : '')};
  });
  const out = [];
  el.querySelectorAll('[data-u]').forEach(g => {
    const u = out[+g.dataset.u] ||= {els: [], rides: [], cap: ''};
    u.els.push(g); if (g.dataset.c) u.cap = el.closest('.pane') ? g.dataset.c.split(': ')[0] === 'Other paths' ? g.dataset.c : g.dataset.c.split(': ')[0] : g.dataset.c;
    (g.dataset.n || '').split(' ').filter(Boolean).forEach(k => { const n = el.querySelector(`[data-k="${k}"]`); if (n && !u.els.includes(n)) u.els.push(n); });
    const mv = g.querySelector('.mv'); if (mv) u.rides.push([mv, 0, mv.getTotalLength()]);
  });
  const rail = el.querySelector('.rail');
  if (rail) {
    const T = rail.getTotalLength(), pts = []; for (let l = 0; l <= T; l += 5) pts.push([l, rail.getPointAtLength(l)]);
    let at = 0;
    el.querySelectorAll('.nd[data-m]').forEach((n, i) => {
      const [x, y] = n.dataset.m.split(',').map(Number); let best = 1e9, to = at;
      pts.forEach(([l, p]) => { const d = Math.hypot(p.x - x, p.y - y); if (l >= at && d < best) { best = d; to = l; } });
      if (i) out[i].rides.push([rail, at, to]); at = to;
    });
  }
  return out.filter(Boolean);
};
const player = el => {
  const U = unitsOf(el); if (U.length < 2) return null;
  const N = U.length - (/^Other paths/.test(U.at(-1).cap) ? 1 : 0), all = [...new Set(U.flatMap(u => u.els))], svg = el.matches('.board') && el.querySelector('svg');
  const list = [...(el.nextElementSibling?.matches('.walk') ? el.nextElementSibling.children : el.closest('.pane')?.querySelectorAll('.steps li') || [])];
  const bar = document.createElement('div'); bar.className = 'pl';
  bar.innerHTML = `<button type="button" class="go1" aria-label="Play the steps">${PLAY}</button><p class="plc"><span class="now">Shown in ${N} steps</span>${U.map((u, i) => `<span>${i < N ? `<b>${i + 1} of ${N}</b>` : ''} ${u.cap}</span>`).join('')}<span>That is all ${N} steps</span></p><button type="button" aria-label="Previous step">${icon('arrow_back')}</button><button type="button" aria-label="Next step">${icon('arrow_forward')}</button>`;
  el.before(bar);
  const [b0, b1, b2] = bar.querySelectorAll('button'), caps = [...bar.querySelectorAll('.plc span')], capBox = bar.querySelector('.plc');
  let i = -1, timer = 0, raf = 0, balls = [];
  const p = {el, vis: false, done: false};
  const clear = () => { clearTimeout(timer); cancelAnimationFrame(raf); balls.forEach(b => b.remove()); balls = []; };
  const say = n => caps.forEach((c, j) => c.classList.toggle('now', j === n));
  const face = on => { b0.innerHTML = on ? PAUSE : PLAY; b0.setAttribute('aria-label', on ? 'Pause' : p.done ? 'Play the steps again' : 'Play the steps'); };
  const ride = u => {
    if (calm || !svg || !u.rides?.length) return;
    balls = u.rides.map(() => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 6); c.setAttribute('fill', '#fff'); svg.append(c); return c; });
    const t0 = performance.now(), long = Math.max(...u.rides.map(r => r[2] - r[1])), ms = Math.min(1500, 650 + long * 1.4);
    const f = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k * k * (3 - 2 * k);
      u.rides.forEach(([path, a, b], j) => { const q = path.getPointAtLength(a + (b - a) * e); balls[j].setAttribute('cx', q.x); balls[j].setAttribute('cy', q.y); });
      if (k < 1) raf = requestAnimationFrame(f); else { balls.forEach(b => b.remove()); balls = []; }
    };
    f(t0);
  };
  const show = n => {
    clear(); i = n; const past = new Set(U.slice(0, n).flatMap(u => u.els)), cur = new Set(U[n].els);
    all.forEach(e => { e.classList.toggle('now', cur.has(e)); e.classList.toggle('dm', !cur.has(e) && !past.has(e)); });
    list.forEach((e, j) => e.classList.toggle('now', j === n));
    say(n + 1); ride(U[n]);
    if (svg && el.scrollWidth > el.clientWidth + 4) {
      const R = el.getBoundingClientRect(), bs = U[n].els.map(e => e.getBoundingClientRect()), l = Math.min(...bs.map(b => b.left)), r = Math.max(...bs.map(b => b.right));
      el.scrollTo({left: el.scrollLeft + (r - l > R.width ? l - R.left - 16 : (l + r) / 2 - R.left - R.width / 2), behavior: calm ? 'auto' : 'smooth'});
    }
  };
  const reset = n => { clear(); i = -1; all.forEach(e => e.classList.remove('now', 'dm')); list.forEach(e => e.classList.remove('now')); say(n); };
  const wait = () => { timer = setTimeout(() => { if (i + 1 < U.length) { show(i + 1); wait(); } else { p.done = true; reset(U.length + 1); live = null; face(false); timer = setTimeout(next, 1500); } }, i < 0 ? 900 : Math.min(5200, 1700 + U[i].cap.length * 32)); };
  p.run = () => { if (live && live !== p) live.hold(); live = p; capBox.removeAttribute('aria-live'); face(true); wait(); };
  p.hold = () => { clear(); if (live === p) live = null; face(false); };
  p.end = clear;
  b0.onclick = () => { if (live === p) { quiet = true; p.hold(); } else { quiet = false; p.done = false; p.run(); } };
  const by = d => () => { quiet = true; if (live) live.hold(); capBox.setAttribute('aria-live', 'polite'); const n = i < 0 ? (d > 0 ? 0 : U.length - 1) : i + d; if (n < 0 || n >= U.length) { reset(n < 0 ? 0 : U.length + 1); } else show(n); };
  b1.onclick = by(-1); b2.onclick = by(1);
  return p;
};
// only one diagram moves at a time, and only while it is on screen
const next = () => { if (live || quiet || calm) return; const p = players.find(p => p.vis && !p.done); if (p) p.run(); };
const animate = () => {
  players.forEach(p => p.end()); live = null; watch?.disconnect();
  watch = new IntersectionObserver(es => {
    es.forEach(e => { const p = players.find(p => p.el === e.target); if (!p) return; p.vis = e.isIntersecting && (e.intersectionRatio >= .4 || e.intersectionRect.height > innerHeight * .4); if (!p.vis && live === p) p.hold(); });
    next();
  }, {threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]});
  const els = [...main.querySelectorAll('.board,.pipe,.lys,.bld,.layers')];
  players = []; 
  // a diagram inside a closed section is prepared when it opens
  const make = e => { const p = player(e); if (p) { players.push(p); players.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1); watch.observe(e); } };
  els.forEach(e => { const d = e.closest('details:not([open])'); d ? d.addEventListener('toggle', () => e.previousElementSibling?.matches('.pl') || make(e)) : make(e); });
};

let first = true;
let was = '';
const route = () => {
  let [m, gi, ai] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (m === 'app' && byId[gi]) { ai = gi; m = 'industry'; gi = D.G.industry.find(g => g[4].includes(ai))[0]; }
  const g = WAYS[m] && D.G[m].find(x => x[0] === gi);
  // one main page for each client: an app or an industry that belongs to one client opens on that client's page
  if (WAYS[m] && m !== 'company' && ai && byId[ai] && clientOf(byId[ai])) { location.replace(`#company/${clientOf(byId[ai])[0]}/${ai}`); return; }
  if (m === 'industry' && g && !ai) { const c = [...new Set(g[4].map(i => clientOf(byId[i])?.[0]))]; if (c.length === 1 && c[0]) { location.replace(`#company/${c[0]}`); return; } }
  if (g && !ai && g[4].length < 2) { location.replace(`#${m}/${gi}/${g[4][0]}`); return; } // one app: no page in between
  const a = g && g[4].includes(ai) && byId[ai];
  main.innerHTML = m === 'architecture' ? architecture(gi, ai) : a ? app(m, g, a) : g ? uses(m, g) : groups(WAYS[m] ? m : 'industry');
  if (document.getElementById('acase')) window.adaniCase(document.getElementById('acase'), D.logos['adani-cement']);
  document.title = (a ? a.t : g ? g[1] : m === 'architecture' ? 'Architecture' : 'Business apps') + ' | Akshay Gaikwad';
  document.querySelectorAll('nav [data-m]').forEach(n => (n.dataset.m === 'architecture') === (m === 'architecture') ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'));
  const here = m === 'architecture' ? 'arch' : !g ? 'start' : '', stay = here && was === here;
  was = here;
  const box = document.getElementById('q');
  if (box) box.addEventListener('input', () => search(box.value, WAYS[m] ? m : 'industry'));
  if (!stay) scrollTo({top: 0, behavior: 'instant'});
  if (m === 'architecture') {
    if (/^v[12]$/.test(gi || '')) history.replaceState(null, '', '#architecture/' + topicOf(gi, ai)); // links from before
    const top = main.querySelector('.tp').parentElement.getBoundingClientRect().top + scrollY - 53;
    scrollTo({top: stay && gi ? Math.min(scrollY, top) : 0, behavior: 'instant'});
  }
  if (!first) (stay && [...main.querySelectorAll('.sw [aria-current],.tp a[aria-current]')].pop() || main.querySelector('h1,h2')).focus({preventScroll: true});
  if (ai === 'flows') document.getElementById('flows')?.scrollIntoView({behavior: 'instant'});
  animate();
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
addEventListener('hashchange', route);
route();
})();
