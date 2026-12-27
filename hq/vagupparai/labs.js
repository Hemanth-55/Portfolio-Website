// Vagupparai playgrounds: one small interactive per lesson. Plain JS, canvas and SVG, no libraries.
// Every number that isn't maths is a teaching example and says so on screen.
const C = { ink: '#FFF3EA', mute: '#B79AA6', line: 'rgba(255,220,210,.14)', gold: '#FFC857', rose: '#FF3D7F', teal: '#2EC4B6', sky: '#5FD1FF', lav: '#B9A3FF', coral: '#FF7A5C', panel: 'rgba(255,255,255,.04)' };
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'on') Object.entries(v).forEach(([ev, f]) => e.addEventListener(ev, f)); else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v) } kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e };
const note = t => h('p', { className: 'lab-note' }, t);
const slider = (label, min, max, step, val, fmt, on) => { const out = h('output', {}, fmt(val)); const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label, on: { input: () => { out.textContent = fmt(+inp.value); on(+inp.value) } } }); return h('label', { className: 'ctl' }, h('span', {}, label), inp, out) };
const btn = (t, on, cls = '') => h('button', { type: 'button', className: 'chip ' + cls, on: { click: on } }, t);
// a canvas that keeps itself sharp and redraws on resize
function plot(el, ratio, draw) { const cv = h('canvas', { className: 'plot' }); el.append(cv); let W = 0, H = 0;
  const paint = () => { const w = cv.clientWidth || 600, dpr = Math.min(2, devicePixelRatio || 1); W = w; H = Math.round(w * ratio); cv.width = w * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); draw(x, W, H) };
  new ResizeObserver(paint).observe(cv); requestAnimationFrame(paint); return { cv, paint, size: () => [W, H] } }
const axes = (x, W, H, p = 34) => { x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(p, 8); x.lineTo(p, H - p); x.lineTo(W - 8, H - p); x.stroke() };
const txt = (x, s, px, py, col = C.mute, f = '12px JetBrains Mono, monospace', al = 'left') => { x.fillStyle = col; x.font = f; x.textAlign = al; x.fillText(s, px, py) };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647; // repeatable noise

export const LABS = {
  nexttoken(el) {
    const prompt = 'Chasing 20 off the last over, the batter needs a …';
    const cand = [['boundary', 3.1], ['six', 2.8], ['big over', 2.2], ['single', 1.0], ['miracle', .6], ['nap', -1.5]];
    let T = 1, last = null;
    el.append(h('p', { className: 'lab-prompt' }, prompt));
    const p = plot(el, .42, (x, W, H) => { const z = cand.map(c => Math.exp(c[1] / T)), s = z.reduce((a, b) => a + b, 0);
      cand.forEach((c, i) => { const pr = z[i] / s, y = 14 + i * (H - 20) / cand.length, bw = (W - 170) * pr;
        txt(x, c[0], 8, y + 14, c[0] === last ? C.gold : C.ink, '13px Manrope, sans-serif'); x.fillStyle = c[0] === last ? C.gold : C.sky; x.globalAlpha = .85; x.fillRect(110, y + 3, Math.max(2, bw), 14); x.globalAlpha = 1; txt(x, (pr * 100).toFixed(1) + '%', 116 + bw, y + 15) }) });
    el.append(h('div', { className: 'row' }, slider('Temperature', .1, 3, .1, 1, v => v.toFixed(1), v => { T = v; p.paint() }),
      btn('Sample a token', () => { const z = cand.map(c => Math.exp(c[1] / T)), s = z.reduce((a, b) => a + b, 0); let r = Math.random() * s; last = cand.find((c, i) => (r -= z[i]) < 0)[0]; p.paint() })));
    el.append(note('The scores are made up to show the idea. Low temperature: the top word almost always wins. High: the odd ones get a real chance.'));
  },
  tokens(el) {
    const ta = h('textarea', { rows: 4, value: 'You are a cricket analyst. Rate this batter against left-arm spin from 1 to 10 and give one reason. Answer as JSON: {"rating": number, "reason": string}.' });
    const chips = h('div', { className: 'tok' }), info = h('p', { className: 'lab-stat' });
    const run = () => { const parts = (ta.value.match(/[A-Za-z]+|\d+|\s+|[^\sA-Za-z\d]/g) || []).flatMap(w => /^[A-Za-z]{7,}$/.test(w) ? w.match(/.{1,4}/g) : [w]).filter(w => !/^\s+$/.test(w));
      chips.replaceChildren(...parts.slice(0, 160).map((t, i) => h('span', { style: `background:hsla(${(i * 47) % 360},70%,60%,.16)` }, t)));
      info.textContent = `≈ ${parts.length} tokens · ${(parts.length / 200000 * 100).toFixed(3)}% of a 200,000-token context window`; };
    ta.addEventListener('input', run); el.append(ta, chips, info); run();
    el.append(note('A rough split for teaching: real tokenizers differ by model, but the idea is the same. Long words break into pieces.'));
  },
  rag(el) {
    const docs = [['Death overs: yorkers and wide slower balls conceded the fewest runs.', .82, .22, 'death bowling'], ['Powerplay: two fielders outside the circle; openers attack early.', .2, .3, 'powerplay'], ['Spin in the middle overs slows scoring on dry pitches.', .45, .55, 'spin middle overs'],
      ['Left-arm spin troubles right-handers when the ball turns away.', .5, .7, 'left-arm spin'], ['Ticket demand rises for weekend rivalry fixtures.', .15, .85, 'tickets demand'], ['Hamstring load spikes after back-to-back away games.', .85, .8, 'injury load'], ['The chase model uses runs needed, balls left and wickets.', .7, .45, 'chase model'], ['Dew in evening games helps the chasing side.', .62, .2, 'dew chasing']];
    const qs = [['How do we bowl at the death?', .78, .25, 'death'], ['Who struggles against spin?', .5, .64, 'spin'], ['Does the toss matter at night?', .66, .26, 'dew'], ['When do fans buy most?', .2, .8, 'tickets']];
    let q = qs[0], hybrid = true;
    const p = plot(el, .5, (x, W, H) => { const rank = docs.map(d => { let s = 1 - Math.hypot(d[1] - q[1], d[2] - q[2]); if (hybrid && d[3].includes(q[3])) s += .3; return [d, s] }).sort((a, b) => b[1] - a[1]); const top = new Set(rank.slice(0, 3).map(r => r[0]));
      docs.forEach(d => { const px = 20 + d[1] * (W - 40), py = 14 + d[2] * (H - 28); x.fillStyle = top.has(d) ? C.gold : C.mute; x.beginPath(); x.arc(px, py, top.has(d) ? 7 : 4, 0, 7); x.fill(); if (top.has(d)) { x.strokeStyle = 'rgba(255,200,87,.35)'; x.beginPath(); x.moveTo(px, py); x.lineTo(20 + q[1] * (W - 40), 14 + q[2] * (H - 28)); x.stroke() } });
      const qx = 20 + q[1] * (W - 40), qy = 14 + q[2] * (H - 28); x.fillStyle = C.rose; x.fillRect(qx - 6, qy - 6, 12, 12); txt(x, 'your question', qx + 10, qy + 4, C.rose);
      list.replaceChildren(...rank.slice(0, 3).map(([d, s], i) => h('li', {}, h('b', {}, `#${i + 1} `), d[0]))) });
    const list = h('ol', { className: 'hits' });
    el.append(h('div', { className: 'row wrap' }, ...qs.map(qq => btn(qq[0], () => { q = qq; p.paint() })), h('label', { className: 'tog' }, h('input', { type: 'checkbox', checked: true, on: { change: e => { hybrid = e.target.checked; p.paint() } } }), ' Hybrid (add keyword match)')), list);
    el.append(note('Dots are note chunks placed by meaning (a made-up 2D map; real embeddings have hundreds of dimensions). Gold = the three chunks handed to the model.'));
  },
  evals(el) {
    const set = [['Format of a T20 innings?', '20 overs', '20 overs per side'], ['Max overseas players in an IPL XI?', '4', 'Four'], ['What does LBW stand for?', 'Leg before wicket', 'leg before wicket'], ['Balls in an over?', '6', '6'],
      ['Year the IPL started?', '2008', '2008'], ['What is a maiden over?', 'An over with no runs conceded off the bat', 'No runs off the bat in the over'], ['Who decides a DRS review?', 'The fielding captain or the batter', 'The captain or batter asks for it'], ['Powerplay overs in a T20?', '6', 'The first 6']];
    let rule = 'exact';
    const out = h('div', {}), score = h('p', { className: 'lab-stat' });
    const grade = (gold, ans) => rule === 'exact' ? gold === ans : rule === 'norm' ? gold.toLowerCase().replace(/\W/g, '') === ans.toLowerCase().replace(/\W/g, '') : (() => { const g = gold.toLowerCase().replace(/four/, '4').match(/\w+/g), a = ans.toLowerCase().replace(/four/, '4').match(/\w+/g); return g.filter(w => a.includes(w)).length / g.length >= .5 })();
    const run = () => { let ok = 0; out.replaceChildren(h('table', { className: 'evt' }, h('tr', {}, h('th', {}, 'Question'), h('th', {}, 'Gold answer'), h('th', {}, 'Model answer'), h('th', {}, '')), ...set.map(([q, g, a]) => { const pass = grade(g, a); ok += pass; return h('tr', {}, h('td', {}, q), h('td', {}, g), h('td', {}, a), h('td', { className: pass ? 'ok' : 'no' }, pass ? 'pass' : 'fail')) })));
      score.textContent = `Score: ${ok}/${set.length} (${Math.round(ok / set.length * 100)}%) with the “${rule === 'exact' ? 'exact match' : rule === 'norm' ? 'normalised match' : 'key-words rubric'}” rule`; };
    el.append(h('div', { className: 'row wrap' }, btn('Exact match', () => { rule = 'exact'; run() }), btn('Normalised (ignore case)', () => { rule = 'norm'; run() }), btn('Key-words rubric', () => { rule = 'rubric'; run() })), score, out); run();
    el.append(note('Same answers, three grading rules, three scores. That is why you fix the rule before comparing models.'));
  },
  agentloop(el) {
    const steps = [['Goal', 'Coach asks: who should bat next, chasing 20 off 6 with 3 wickets left?'], ['Think', 'I need the batters still to come and how they score at the death.'], ['Tool call', 'get_batters(team="CSK", status="yet_to_bat")'], ['Observation', '[Jadeja: death SR 178], [Dube: death SR 165], [Thakur: death SR 120]'],
      ['Think', 'Compare against this bowler: he is a left-arm seamer.'], ['Tool call', 'matchup(batters=[Jadeja, Dube], bowler_type="left-arm pace")'], ['Observation', 'Dube SR 190 vs left-arm pace (52 balls); Jadeja SR 140 (31 balls)'], ['Think', 'Dube has the better matchup on a decent sample. Recommend, but the coach decides.'], ['Answer', 'Send Dube. He scores fastest against left-arm pace at the death. Waiting for the coach\'s yes.']];
    let i = 0; const log = h('ol', { className: 'loop' });
    const draw = () => { log.replaceChildren(...steps.slice(0, i + 1).map(([k, v], j) => h('li', { className: 'k-' + k.replace(' ', '').toLowerCase() + (j === i ? ' now' : '') }, h('b', {}, k), h('span', {}, v)))) };
    el.append(h('div', { className: 'row' }, btn('Next step', () => { if (i < steps.length - 1) i++; draw() }, 'pri'), btn('Restart', () => { i = 0; draw() })), log); draw();
    el.append(note('Players and numbers here are invented for teaching. Notice the loop: think, act, observe, until it can answer, and the human still decides.'));
  },
  mcp(el) {
    const tools = { search_models: [{ query: 'next batter', sport: 'cricket' }, { results: [{ id: 'next-batter-v2', name: 'Next batter (T20)', status: 'held-out tested' }] }],
      get_model: [{ id: 'next-batter-v2' }, { id: 'next-batter-v2', inputs: ['runs_needed', 'balls_left', 'wickets', 'batters_left'], output: 'probability per batter' }], app_overview: [{}, { sports: 25, models: 'see catalogue', note: 'demo catalogue' }] };
    let cur = 'search_models'; const pre = h('pre', { className: 'json' });
    const show = () => { const [a, r] = tools[cur]; pre.textContent = `// client → server\n${JSON.stringify({ jsonrpc: '2.0', method: 'tools/call', params: { name: cur, arguments: a } }, null, 2)}\n\n// server → client\n${JSON.stringify({ jsonrpc: '2.0', result: r }, null, 2)}` };
    el.append(h('div', { className: 'diagram' }, h('div', { className: 'box' }, 'AI app', h('small', {}, 'MCP client')), h('div', { className: 'wire' }, '⇄'), h('div', { className: 'box gold' }, 'Cric Secrets', h('small', {}, 'MCP server'))),
      h('div', { className: 'row wrap' }, ...Object.keys(tools).map(k => btn(k, () => { cur = k; show() }))), pre); show();
    el.append(note('Simplified messages in the shape MCP uses (JSON-RPC). Tool names match your site\'s connector; the values are examples.'));
  },
  patterns(el) {
    const P = { 'Prompt chaining': [['In', 'Draft', 'Check', 'Polish', 'Out']], Routing: [['In', 'Router'], ['Router', 'Batting'], ['Router', 'Bowling'], ['Router', 'Fielding']], Parallel: [['In', 'A'], ['In', 'B'], ['In', 'C'], ['A', 'Merge'], ['B', 'Merge'], ['C', 'Merge']],
      'Orchestrator–workers': [['In', 'Orchestrator'], ['Orchestrator', 'Worker 1'], ['Orchestrator', 'Worker 2'], ['Orchestrator', 'Worker 3'], ['Worker 1', 'Orchestrator'], ['Worker 2', 'Orchestrator'], ['Worker 3', 'Orchestrator']], 'Evaluator–optimiser': [['In', 'Writer'], ['Writer', 'Evaluator'], ['Evaluator', 'Writer'], ['Evaluator', 'Out']] };
    const POS = { In: [.06, .5], Out: [.94, .5], Draft: [.27, .5], Check: [.5, .5], Polish: [.73, .5], Router: [.3, .5], Batting: [.75, .2], Bowling: [.75, .5], Fielding: [.75, .8], A: [.42, .2], B: [.42, .5], C: [.42, .8], Merge: [.8, .5], Orchestrator: [.35, .5], 'Worker 1': [.78, .18], 'Worker 2': [.78, .5], 'Worker 3': [.78, .82], Writer: [.35, .5], Evaluator: [.68, .5] };
    let cur = 'Prompt chaining', t0 = performance.now(), raf;
    const p = plot(el, .45, () => {}); const cv = p.cv;
    const frame = now => { const [W, H] = p.size(); const x = cv.getContext('2d'); const dpr = cv.width / W; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      const edges = P[cur].flatMap(e => e.length > 2 ? e.slice(1).map((n, i) => [e[i], n]) : [e]); const nodes = [...new Set(edges.flat())];
      const at = n => { const w = Math.max(54, n.length * 7.5 + 16) / 2 + 3; return [Math.min(W - w, Math.max(w, POS[n][0] * W)), POS[n][1] * H] }; const k = ((now - t0) / 1400) % 1;
      edges.forEach(([a, b], i) => { const [x1, y1] = at(a), [x2, y2] = at(b), back = edges.some(([c, d]) => c === b && d === a) && i % 2; const bend = back ? 26 : 0; x.strokeStyle = C.line; x.lineWidth = 2; x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - bend, x2, y2); x.stroke();
        const kk = (k + i * .13) % 1, qx = (1 - kk) ** 2 * x1 + 2 * (1 - kk) * kk * (x1 + x2) / 2 + kk ** 2 * x2, qy = (1 - kk) ** 2 * y1 + 2 * (1 - kk) * kk * ((y1 + y2) / 2 - bend) + kk ** 2 * y2; x.fillStyle = C.gold; x.beginPath(); x.arc(qx, qy, 3.5, 0, 7); x.fill() });
      nodes.forEach(n => { const [px, py] = at(n), w = Math.max(54, n.length * 7.5 + 16); x.fillStyle = '#1C1020'; x.strokeStyle = n === 'Orchestrator' || n === 'Router' || n === 'Evaluator' ? C.lav : C.line; x.lineWidth = 1.5; x.beginPath(); x.roundRect ? x.roundRect(px - w / 2, py - 14, w, 28, 10) : x.rect(px - w / 2, py - 14, w, 28); x.fill(); x.stroke(); txt(x, n, px, py + 4, C.ink, '12px Manrope, sans-serif', 'center') });
      raf = requestAnimationFrame(frame) };
    raf = requestAnimationFrame(frame); el.addEventListener('lab:close', () => cancelAnimationFrame(raf));
    el.prepend(h('div', { className: 'row wrap' }, ...Object.keys(P).map(k => btn(k, () => { cur = k }))));
    el.append(note('Gold dots are pieces of work moving through each design. Same job, different shapes.'));
  },
  cost(el) {
    let req = 20000, share = 70, tokens = 1500;
    const out = h('div', { className: 'kpis' });
    const run = () => { const big = 3, small = .25; // dollars per million tokens: illustrative only
      const all = req * 30 * tokens / 1e6 * big, mix = req * 30 * tokens / 1e6 * (share / 100 * small + (1 - share / 100) * big);
      out.replaceChildren(h('div', {}, h('small', {}, 'All on the big model'), h('b', {}, '$' + Math.round(all).toLocaleString()), h('span', {}, 'per month')), h('div', {}, h('small', {}, 'With routing'), h('b', { className: 'good' }, '$' + Math.round(mix).toLocaleString()), h('span', {}, `saves ${Math.round((1 - mix / all) * 100)}%`)), h('div', {}, h('small', {}, 'Avg wait (illustrative)'), h('b', {}, (share / 100 * .6 + (1 - share / 100) * 2.4).toFixed(1) + ' s'), h('span', {}, 'per request'))) };
    el.append(slider('Requests per day', 1000, 100000, 1000, req, v => v.toLocaleString(), v => { req = v; run() }), slider('Share sent to the small model', 0, 95, 5, share, v => v + '%', v => { share = v; run() }), slider('Tokens per request', 300, 6000, 100, tokens, v => v.toLocaleString(), v => { tokens = v; run() }), out); run();
    el.append(note('Example prices: big model $3 and small model $0.25 per million tokens. Real prices differ by provider and change often; the shape of the saving is the lesson.'));
  },
  overfit(el) {
    const r = rnd(7), f = x => Math.sin(x * 2.6) * .8, tr = Array.from({ length: 11 }, (_, i) => { const x = i / 10 * 2 - 1 + (r() - .5) * .08; return [x, f(x) + (r() - .5) * .6] }), te = Array.from({ length: 30 }, () => { const x = r() * 2 - 1; return [x, f(x) + (r() - .5) * .5] });
    let deg = 3;
    const fit = d => { const n = d + 1, A = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0); tr.forEach(([x, y]) => { for (let i = 0; i < n; i++) { b[i] += y * x ** i; for (let j = 0; j < n; j++) A[i][j] += x ** (i + j) } }); for (let i = 0; i < n; i++) A[i][i] += 1e-9;
      for (let c = 0; c < n; c++) { let p = c; for (let r2 = c + 1; r2 < n; r2++) if (Math.abs(A[r2][c]) > Math.abs(A[p][c])) p = r2; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r2 = c + 1; r2 < n; r2++) { const k = A[r2][c] / A[c][c]; for (let j = c; j < n; j++) A[r2][j] -= k * A[c][j]; b[r2] -= k * b[c] } }
      const w = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * w[j]; w[i] = s / A[i][i] } return x => w.reduce((s, c, i) => s + c * x ** i, 0) };
    const mse = (g, d) => d.reduce((s, [x, y]) => s + (g(x) - y) ** 2, 0) / d.length;
    const errs = Array.from({ length: 10 }, (_, i) => { const g = fit(i + 1); return [mse(g, tr), mse(g, te)] }), EM = Math.max(...errs.flat()), sc = e => Math.sqrt(e / EM);
    const p = plot(el, .5, (x, W, H) => { const L = W * .58, g = fit(deg), X = v => 10 + (v + 1) / 2 * (L - 20), Y = v => H / 2 - v * H * .32;
      x.strokeStyle = C.line; x.strokeRect(4, 4, L - 8, H - 8); te.forEach(([a, b]) => { x.fillStyle = 'rgba(95,209,255,.55)'; x.beginPath(); x.arc(X(a), Y(b), 3, 0, 7); x.fill() }); tr.forEach(([a, b]) => { x.fillStyle = C.gold; x.beginPath(); x.arc(X(a), Y(b), 4, 0, 7); x.fill() });
      x.strokeStyle = C.rose; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 200; i++) { const v = -1 + i / 100, yy = Math.max(-1.6, Math.min(1.6, g(v))); i ? x.lineTo(X(v), Y(yy)) : x.moveTo(X(v), Y(yy)) } x.stroke();
      const ox = L + 20, ow = W - ox - 8, ph = H - 60, X2 = i => ox + 10 + i / 9 * (ow - 20), Y2 = e => H - 26 - sc(e) * ph; axes(x, W, H - 18, ox);
      [[0, C.gold], [1, C.sky]].forEach(([k, col]) => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); errs.forEach((e, i) => i ? x.lineTo(X2(i), Y2(e[k])) : x.moveTo(X2(i), Y2(e[k]))); x.stroke(); errs.forEach((e, i) => { x.fillStyle = col; x.beginPath(); x.arc(X2(i), Y2(e[k]), 3, 0, 7); x.fill() }) });
      const px = X2(deg - 1); x.strokeStyle = C.rose; x.beginPath(); x.moveTo(px, 18); x.lineTo(px, H - 26); x.stroke();
      txt(x, '● train error', ox + 6, 14, C.gold); txt(x, '● test error', ox + 112, 14, C.sky); txt(x, 'complexity →', W - 8, H - 6, C.mute, '12px JetBrains Mono, monospace', 'right') });
    el.append(slider('Model complexity (polynomial degree)', 1, 10, 1, deg, v => v, v => { deg = v; p.paint() }));
    el.append(note('Gold dots train the curve; blue dots are new data it never saw. Push complexity up: the curve bends to hit every gold dot and misses the blue ones.'));
  },
  gd(el) {
    let lr = .1, w = -2.6, path = [w]; const L = v => (v - .8) ** 2 + .15 * Math.sin(3 * v), dL = v => 2 * (v - .8) + .45 * Math.cos(3 * v);
    const p = plot(el, .48, (x, W, H) => { const X = v => 20 + (v + 3.5) / 7 * (W - 40), Y = v => H - 20 - v / 14 * (H - 40); x.strokeStyle = C.teal; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 300; i++) { const v = -3.5 + i / 300 * 7; i ? x.lineTo(X(v), Y(L(v))) : x.moveTo(X(v), Y(L(v))) } x.stroke();
      path.forEach((v, i) => { if (Math.abs(v) > 3.5) return; x.fillStyle = i === path.length - 1 ? C.gold : 'rgba(255,200,87,.35)'; x.beginPath(); x.arc(X(v), Y(L(v)), i === path.length - 1 ? 7 : 4, 0, 7); x.fill(); if (i) { x.strokeStyle = 'rgba(255,200,87,.35)'; x.beginPath(); x.moveTo(X(path[i - 1]), Y(L(path[i - 1]))); x.lineTo(X(v), Y(L(v))); x.stroke() } });
      txt(x, `step ${path.length - 1} · weight ${w.toFixed(2)} · loss ${Math.abs(w) > 3.5 ? 'flew off the chart' : L(w).toFixed(3)}`, 20, 20, C.ink) });
    el.append(h('div', { className: 'row wrap' }, slider('Learning rate', .01, 1.1, .01, lr, v => v.toFixed(2), v => { lr = v }), btn('Take a step', () => { w = w - lr * dL(w); path.push(w); p.paint() }, 'pri'), btn('Ten steps', () => { for (let i = 0; i < 10; i++) { w = w - lr * dL(w); path.push(w) } p.paint() }), btn('Reset', () => { w = -2.6; path = [w]; p.paint() })));
    el.append(note('Try 0.05 (slow and steady), 0.3 (quick) and 1.0 (bounces past the bottom). That jump is why the learning rate matters.'));
  },
  trees(el) {
    const r = rnd(11), data = Array.from({ length: 60 }, (_, i) => { const x = i / 59; return [x, (x < .35 ? .2 : x < .7 ? .75 : .45) + Math.sin(x * 9) * .08 + (r() - .5) * .22] });
    let rounds = 1;
    const boost = n => { const pred = data.map(() => data.reduce((s, d) => s + d[1], 0) / data.length), stumps = [];
      for (let k = 0; k < n; k++) { const res = data.map((d, i) => d[1] - pred[i]); let best = null; for (let s = 1; s < data.length; s++) { const th = data[s][0], L = res.slice(0, s), R = res.slice(s), mL = L.reduce((a, b) => a + b, 0) / L.length, mR = R.reduce((a, b) => a + b, 0) / R.length, e = L.reduce((a, b) => a + (b - mL) ** 2, 0) + R.reduce((a, b) => a + (b - mR) ** 2, 0); if (!best || e < best.e) best = { th, mL, mR, e } }
        stumps.push(best); data.forEach((d, i) => pred[i] += .5 * (d[0] < best.th ? best.mL : best.mR)) } return pred };
    const p = plot(el, .45, (x, W, H) => { const X = v => 14 + v * (W - 28), Y = v => H - 14 - v * (H - 28), pred = boost(rounds);
      data.forEach(([a, b]) => { x.fillStyle = 'rgba(46,196,182,.7)'; x.beginPath(); x.arc(X(a), Y(b), 3.5, 0, 7); x.fill() });
      x.strokeStyle = C.gold; x.lineWidth = 2.5; x.beginPath(); data.forEach(([a], i) => { i ? x.lineTo(X(a), Y(pred[i])) : x.moveTo(X(a), Y(pred[i])) }); x.stroke();
      const err = data.reduce((s, d, i) => s + (d[1] - pred[i]) ** 2, 0) / data.length; txt(x, `${rounds} small tree${rounds > 1 ? 's' : ''} · training error ${err.toFixed(4)}`, 16, 20, C.ink) });
    el.append(slider('Boosting rounds (trees)', 1, 120, 1, rounds, v => v, v => { rounds = v; p.paint() }));
    el.append(note('Each round adds one tiny tree (a single split) that fixes what is still wrong. Past a point it starts tracing the noise, which is where early stopping helps.'));
  },
  calib(el) {
    let over = 0; const r = rnd(5), base = Array.from({ length: 800 }, () => { const t = r(); return [t, r() < t ? 1 : 0] });
    const p = plot(el, .62, (x, W, H) => { const S = Math.min(W * .55, H - 30), ox = 40, oy = 10; const pr = base.map(([t, y]) => { const lg = Math.log(t / (1 - t)) * (1 + over); return [1 / (1 + Math.exp(-lg)), y] });
      x.strokeStyle = C.line; x.strokeRect(ox, oy, S, S); x.setLineDash([4, 4]); x.beginPath(); x.moveTo(ox, oy + S); x.lineTo(ox + S, oy); x.stroke(); x.setLineDash([]);
      x.strokeStyle = C.gold; x.lineWidth = 2.5; x.beginPath(); let first = true; for (let b = 0; b < 10; b++) { const bin = pr.filter(([q]) => q >= b / 10 && q < (b + 1) / 10); if (bin.length < 5) continue; const mp = bin.reduce((s, q) => s + q[0], 0) / bin.length, my = bin.reduce((s, q) => s + q[1], 0) / bin.length, px = ox + mp * S, py = oy + S - my * S; first ? x.moveTo(px, py) : x.lineTo(px, py); first = false } x.stroke();
      for (let b = 0; b < 10; b++) { const bin = pr.filter(([q]) => q >= b / 10 && q < (b + 1) / 10); if (bin.length < 5) continue; const mp = bin.reduce((s, q) => s + q[0], 0) / bin.length, my = bin.reduce((s, q) => s + q[1], 0) / bin.length; x.fillStyle = C.gold; x.beginPath(); x.arc(ox + mp * S, oy + S - my * S, 4, 0, 7); x.fill() }
      txt(x, 'predicted →', ox + S, oy + S + 16, C.mute, '12px JetBrains Mono, monospace', 'right'); txt(x, 'happened', ox - 34, oy + 12);
      const brier = pr.reduce((s, [q, y]) => s + (q - y) ** 2, 0) / pr.length; const kx = ox + S + 24; txt(x, 'Brier score', kx, oy + 30); txt(x, brier.toFixed(4), kx, oy + 62, C.ink, '28px Manrope, sans-serif'); txt(x, over > 0 ? 'over-confident' : over < 0 ? 'under-confident' : 'well calibrated', kx, oy + 92, over === 0 ? C.teal : C.coral) });
    el.append(slider('Confidence (0 = honest)', -.8, 1.5, .1, over, v => (v > 0 ? '+' : '') + v.toFixed(1), v => { over = +v.toFixed(1); p.paint() }));
    el.append(note('800 simulated forecasts. Dashed line = perfect. Make the model over-confident and the gold curve tips away from the diagonal and the Brier score gets worse.'));
  },
  issuetree(el) {
    const T = { t: 'Why are ticket sales down 15%?', k: [{ t: 'Fewer fans want to come (demand)', k: [{ t: 'Prices rose faster than value' }, { t: 'Team form and star players' }, { t: 'Matchday experience: travel, food, queues' }, { t: 'Competition: TV, streaming, other events' }] }, { t: 'Fewer tickets to sell (supply)', k: [{ t: 'Fewer home matches this season' }, { t: 'Seats removed or held back' }] }, { t: 'Fans buy but don\'t show up', k: [{ t: 'Resale and no-show rates' }] }] };
    const mark = {}, cyc = ['open', 'likely', 'ruled out'];
    const node = (n, d = 0) => { const kids = n.k ? h('ul', {}, ...n.k.map(c => node(c, d + 1))) : null; const st = mark[n.t] || 'open';
      const li = h('li', { className: 'it-' + st.replace(' ', '') }, h('button', { type: 'button', on: { click: () => { mark[n.t] = cyc[(cyc.indexOf(st) + 1) % 3]; draw() } } }, n.t, !n.k && d ? h('em', {}, st) : null), kids); return li };
    const box = h('div', { className: 'tree' }), draw = () => box.replaceChildren(h('ul', {}, node(T)));
    el.append(box); draw(); el.append(note('Tap a leaf to mark it likely or ruled out, as the evidence comes in. Demand, supply, attendance: no overlaps, no gaps.'));
  },
  pyramid(el) {
    const story = ['We looked at all 14 home matches this season.', 'Our attendance was lower on weekday evenings.', 'Prices were raised in the summer.', 'Fans in surveys mentioned travel and the late finish times.', 'Other clubs moved weekday games earlier.', 'So maybe we should consider some changes to scheduling and price.'];
    const pyr = [['Answer', 'Move weekday kick-offs to 7 PM and cut weekday prices 10%: we expect about 2,000 more fans a match (estimate).'], ['Reason 1', 'Weekday evenings drive most of the drop.'], ['Reason 2', 'Fans name the late finish and travel as the main reasons.'], ['Reason 3', 'Clubs that moved earlier recovered attendance.']];
    let mode = 'story'; const box = h('div', { className: 'pyr' });
    const draw = () => box.replaceChildren(...(mode === 'story' ? story.map(s => h('p', {}, s)) : pyr.map(([k, v]) => h('div', { className: 'pl ' + (k === 'Answer' ? 'top' : '') }, h('b', {}, k), h('span', {}, v)))));
    el.append(h('div', { className: 'row' }, btn('As a story (data first)', () => { mode = 'story'; draw() }), btn('As a pyramid (answer first)', () => { mode = 'pyr'; draw() }, 'pri')), box); draw();
    el.append(note('Same facts. The pyramid lets a busy reader stop after one line and still know what to do. The numbers are examples.'));
  },
  sizing(el) {
    const A = { pop: [335, 'US population (millions)'], share: [0.6, '% of people who play cricket at least casually'], bats: [0.5, 'Bats bought per player per year'], price: [120, 'Average bat price ($)'] };
    const out = h('div', { className: 'kpis' });
    const run = () => { const players = A.pop[0] * 1e6 * A.share[0] / 100, units = players * A.bats[0], val = units * A.price[0];
      out.replaceChildren(h('div', {}, h('small', {}, 'Players'), h('b', {}, Math.round(players).toLocaleString())), h('div', {}, h('small', {}, 'Bats a year'), h('b', {}, Math.round(units).toLocaleString())), h('div', {}, h('small', {}, 'Market size'), h('b', { className: 'good' }, '$' + (val / 1e6).toFixed(1) + 'M')));
    };
    el.append(...Object.entries(A).map(([k, [v, label]]) => slider(label, k === 'pop' ? 300 : k === 'share' ? .1 : k === 'bats' ? .1 : 40, k === 'pop' ? 345 : k === 'share' ? 3 : k === 'bats' ? 2 : 400, k === 'pop' ? 1 : k === 'price' ? 5 : .1, v, x => (k === 'price' ? '$' : '') + (+x).toLocaleString(), x => { A[k][0] = x; run() })), out); run();
    el.append(note('Every starting value here is a made-up assumption for practice. In a top-down chain each step multiplies, so the least certain step (here, how many people play) deserves real data first.'));
  },
  story(el) {
    const parts = [['Decision', 'Who should bat at number 5?'], ['Data', 'Strike rates by phase for every top-order batter.'], ['Logic', 'Our number 5 usually arrives in overs 7–15, when spin bowls most.'], ['Recommendation', 'Promote our best player of spin to 5.'], ['Impact', 'About 6 more runs a match (illustrative), worth a few extra wins a season.']];
    let order = [3, 0, 4, 1, 2]; const box = h('ol', { className: 'story' }), msg = h('p', { className: 'lab-stat' });
    const draw = () => { box.replaceChildren(...order.map((p, i) => h('li', {}, h('b', {}, parts[p][0]), h('span', {}, parts[p][1]), h('div', { className: 'mv' }, btn('↑', () => { if (i) { [order[i - 1], order[i]] = [order[i], order[i - 1]]; draw() } }), btn('↓', () => { if (i < 4) { [order[i + 1], order[i]] = [order[i], order[i + 1]]; draw() } })))));
      msg.textContent = order.join() === '0,1,2,3,4' ? 'That\'s it: decision → data → logic → recommendation → impact.' : 'Put the five in the order a decision maker needs them.' };
    el.append(msg, box); draw();
  },
  revenue(el) {
    const S = [['Top European football club', [44, 40, 16, 0]], ['IPL franchise', [65, 25, 8, 2]], ['NFL team', [60, 20, 15, 5]]];
    const keys = [['Media', C.sky], ['Commercial', C.gold], ['Matchday', C.rose], ['Other', C.mute]];
    const p = plot(el, .42, (x, W, H) => { const bh = (H - 40) / S.length; S.forEach(([n, v], i) => { const y = 10 + i * bh; txt(x, n, 6, y + 14, C.ink, '13px Manrope, sans-serif'); let px = 6; v.forEach((p2, k) => { const w = (W - 12) * p2 / 100; x.fillStyle = keys[k][1]; x.globalAlpha = .85; x.fillRect(px, y + 22, w, bh - 34); x.globalAlpha = 1; if (p2 >= 8) txt(x, p2 + '%', px + 6, y + 22 + (bh - 34) / 2 + 4, '#140812', '12px JetBrains Mono, monospace'); px += w }) });
      keys.forEach(([k, c], i) => { x.fillStyle = c; x.fillRect(6 + i * 110, H - 16, 10, 10); txt(x, k, 22 + i * 110, H - 7) }) });
    el.append(note('Rough, illustrative shapes to show the structure, not audited figures for any club. Real splits vary a lot by club and season.'));
  },
  leagues(el) {
    const rows = [['Who can join the top league?', 'Fixed franchises; expansion by owners', 'Anyone, through promotion', 'Franchises bought in a tender'], ['How players arrive', 'Draft, then free agency', 'Transfers, free agency, academies', 'Auction, retention, uncapped Indian talent'], ['Spending limits', 'Salary caps or luxury tax', 'UEFA squad-cost rules; no cap', 'Fixed auction purse'],
      ['Biggest money', 'National media deals', 'Media, commercial, UEFA prizes', 'Central media rights'], ['What a bad season costs', 'Little; better draft pick', 'Relegation risk', 'Little; no relegation'], ['Season shape', 'Long regular season, playoffs', 'League table, cups, Europe', 'Short league, playoffs']];
    let sel = [true, true, true]; const box = h('div', {});
    const draw = () => { const cols = ['US leagues', 'European football', 'IPL (India)']; box.replaceChildren(h('table', { className: 'cmp' }, h('tr', {}, h('th', {}, ''), ...cols.map((c, i) => sel[i] ? h('th', {}, c) : null)), ...rows.map(r => h('tr', {}, h('td', {}, r[0]), ...r.slice(1).map((v, i) => sel[i] ? h('td', {}, v) : null))))) };
    el.append(h('div', { className: 'row wrap' }, ...['US', 'Europe', 'India'].map((k, i) => h('label', { className: 'tog' }, h('input', { type: 'checkbox', checked: true, on: { change: e => { sel[i] = e.target.checked; draw() } } }), ' ' + k))), box); draw();
    el.append(note('A simplified map. Leagues differ inside each system (for example NBA soft cap vs NFL hard cap).'));
  },
  auction(el) {
    const pool = [['Star opener (overseas)', 2, true, 'bat'], ['Indian all-rounder', 2, false, 'ar'], ['Death bowler (overseas)', 1.5, true, 'bowl'], ['Uncapped spinner', .3, false, 'bowl'], ['Wicket-keeper', 1, false, 'wk'], ['Young Indian pacer', .5, false, 'bowl'], ['Finisher (overseas)', 1.5, true, 'bat'], ['Indian top-order bat', 1, false, 'bat']];
    let purse = 120, squad = [], i = 0, bid = pool[0][1], rival = 0; const box = h('div', {}), log = h('ul', { className: 'alog' });
    const next = () => { i++; if (i < pool.length) { bid = pool[i][1]; rival = pool[i][1] * (2 + Math.random() * 6) } draw() };
    const draw = () => { const over = squad.filter(s => s[2]).length; if (i >= pool.length) { box.replaceChildren(h('p', { className: 'lab-stat' }, `Auction over: ${squad.length} bought, ₹${purse.toFixed(1)} crore left.`)); return } const [n, base, os] = pool[i];
      box.replaceChildren(h('div', { className: 'lot' }, h('small', {}, `Lot ${i + 1} of ${pool.length}${os ? ' · overseas' : ''}`), h('b', {}, n), h('span', {}, `Base ₹${base} cr · current bid ₹${bid.toFixed(2)} cr`)),
        h('div', { className: 'row wrap' }, btn('Raise ₹0.5 cr', () => { if (bid + .5 > purse) return; bid += .5; if (bid > rival) { purse -= bid; squad.push(pool[i]); log.prepend(h('li', {}, `Bought ${n} for ₹${bid.toFixed(2)} cr`)); next() } else draw() }, 'pri'), btn('Let it go', () => { log.prepend(h('li', {}, `${n} went to a rival for ₹${Math.max(bid, rival).toFixed(2)} cr`)); next() })),
        h('div', { className: 'kpis' }, h('div', {}, h('small', {}, 'Purse left'), h('b', {}, '₹' + purse.toFixed(1) + ' cr')), h('div', {}, h('small', {}, 'Squad'), h('b', {}, squad.length)), h('div', {}, h('small', {}, 'Overseas'), h('b', { className: over > 8 ? 'bad' : '' }, over + ' / 8')))) };
    i = -1; rival = 0; next(); el.append(box, log);
    el.append(note('A teaching game. The ₹120 crore purse and the limit of 8 overseas players in a squad follow recent IPL rules; rival bids here are random.'));
  },
  tracking(el) {
    let v = 38, ang = 32, drag = true;
    const p = plot(el, .45, (x, W, H) => { const sim = d => { let px = 0, py = 1.2, vx = v * Math.cos(ang * Math.PI / 180), vy = v * Math.sin(ang * Math.PI / 180), pts = [[0, 1.2]], k = d ? .0075 : 0; while (py > 0 && pts.length < 2000) { const sp = Math.hypot(vx, vy); vx -= k * sp * vx * .01; vy -= (9.81 + k * sp * vy) * .01; px += vx * .01; py += vy * .01; pts.push([px, py]) } return pts };
      const a = sim(false), b = sim(true), maxX = 140, X = m => 10 + m / maxX * (W - 20), Y = m => H - 20 - m / 45 * (H - 30);
      x.strokeStyle = C.line; x.beginPath(); x.moveTo(0, H - 20); x.lineTo(W, H - 20); x.stroke(); x.fillStyle = 'rgba(46,196,182,.2)'; x.fillRect(X(65), H - 22, X(80) - X(65), 4); txt(x, 'boundary 65–80 m', X(65), H - 6, C.teal);
      [[a, 'rgba(255,243,234,.35)', 'no air'], [b, C.gold, 'with drag']].forEach(([pts, col, lab]) => { if (lab === 'with drag' && !drag) return; x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); pts.forEach(([m, n], j) => j ? x.lineTo(X(m), Y(n)) : x.moveTo(X(m), Y(n))); x.stroke(); const end = pts[pts.length - 1]; txt(x, `${lab}: ${end[0].toFixed(0)} m`, Math.min(X(end[0]) - 60, W - 130), Y(0) - 8, col) }) });
    el.append(slider('Ball speed off the bat (m/s)', 20, 50, 1, v, x => x, x => { v = x; p.paint() }), slider('Launch angle (°)', 5, 60, 1, ang, x => x + '°', x => { ang = x; p.paint() }), h('label', { className: 'tog' }, h('input', { type: 'checkbox', checked: true, on: { change: e => { drag = e.target.checked; p.paint() } } }), ' Air drag'));
    el.append(note('Simple physics: gravity plus air drag on a cricket ball (spin and wind left out). Notice drag lowers the best angle below 45°.'));
  },
  winprob(el) {
    let runs = 20, balls = 6, wk = 3;
    const wp = (r, b, w) => { if (r <= 0) return 1; if (b <= 0 || w <= 0) return 0; const need = r / b * 6, z = 2.1 - .55 * need + .32 * w - .05 * Math.max(0, r - 30) * (b < 30 ? 1 : 0); return 1 / (1 + Math.exp(-z)) };
    const out = h('div', { className: 'kpis' });
    const p = plot(el, .46, (x, W, H) => { const cols = 20, rows = 12, cw = (W - 50) / cols, ch = (H - 30) / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const b = (i + 1) * 6 / cols * 4, r = (rows - j) * 60 / rows, q = wp(r, b, wk); x.fillStyle = `hsla(${q * 150},75%,${30 + q * 20}%,.9)`; x.fillRect(40 + i * cw, 6 + j * ch, cw - 1, ch - 1) }
      const ix = 40 + (balls / 24) * (W - 50) - cw / 2, iy = 6 + (1 - runs / 60) * (H - 30); x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(Math.max(44, ix), Math.min(H - 26, iy), 7, 0, 7); x.stroke();
      txt(x, 'runs', 2, 14); txt(x, 'balls left →', W - 8, H - 6, C.mute, '12px JetBrains Mono, monospace', 'right');
      out.replaceChildren(h('div', {}, h('small', {}, 'Toy win probability'), h('b', { className: 'good' }, Math.round(wp(runs, balls, wk) * 100) + '%')), h('div', {}, h('small', {}, 'Required rate'), h('b', {}, (runs / balls * 6).toFixed(1)))) });
    el.append(slider('Runs needed', 1, 60, 1, runs, v => v, v => { runs = v; p.paint() }), slider('Balls left', 1, 24, 1, balls, v => v, v => { balls = v; p.paint() }), slider('Wickets in hand', 1, 10, 1, wk, v => v, v => { wk = v; p.paint() }), out);
    el.append(note('A hand-made teaching formula, not trained on data and not your next-batter model. Green = the chase is on, red = slipping away.'));
  },
  xg(el) {
    let shots = [];
    const p = plot(el, .62, (x, W, H) => { x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.strokeRect(6, 6, W - 12, H - 12); const gx = W / 2; x.strokeRect(gx - W * .22, 6, W * .44, H * .3); x.strokeRect(gx - W * .1, 6, W * .2, H * .11); x.fillStyle = '#fff'; x.fillRect(gx - W * .06, 2, W * .12, 5);
      shots.forEach(s => { x.fillStyle = `rgba(255,200,87,${.25 + s.q * .75})`; x.beginPath(); x.arc(s.x, s.y, 5 + s.q * 14, 0, 7); x.fill(); txt(x, s.q.toFixed(2), s.x + 10, s.y + 4, C.ink) });
      txt(x, `shots ${shots.length} · total xG ${shots.reduce((a, s) => a + s.q, 0).toFixed(2)}`, 12, H - 14, C.ink) });
    p.cv.addEventListener('click', e => { const b = p.cv.getBoundingClientRect(), [W, H] = p.size(), px = e.clientX - b.left, py = e.clientY - b.top, dx = (px - W / 2) / W * 68, dy = (py - 6) / H * 52, dist = Math.hypot(dx, dy), ang = Math.abs(Math.atan2(7.32 * dy, dx * dx + dy * dy - (7.32 / 2) ** 2)); const q = Math.min(.95, Math.max(.01, 1 / (1 + Math.exp(-(-1.2 + 1.6 * ang - .11 * dist))))); shots.push({ x: px, y: py, q }); p.paint() });
    el.append(btn('Clear shots', () => { shots = []; p.paint() }));
    el.append(note('Tap the pitch to shoot (goal at the top). A toy model using only distance and angle; real xG models add body part, assist type, defenders and more.'));
  },
  pricing(el) {
    let price = 60, demand = 1; const cap = 40000;
    const sold = pr => Math.min(cap, Math.round(cap * demand * 1.25 * Math.exp(-pr / 55)));
    const out = h('div', { className: 'kpis' });
    const p = plot(el, .45, (x, W, H) => { const X = v => 34 + v / 200 * (W - 44), Y = v => H - 24 - v / 3.5e6 * (H - 34); axes(x, W, H, 34); let best = [0, 0]; x.strokeStyle = C.gold; x.lineWidth = 2; x.beginPath(); for (let pr = 5; pr <= 200; pr += 1) { const rv = pr * sold(pr); if (rv > best[1]) best = [pr, rv]; pr === 5 ? x.moveTo(X(pr), Y(rv)) : x.lineTo(X(pr), Y(rv)) } x.stroke();
      x.fillStyle = C.teal; x.beginPath(); x.arc(X(best[0]), Y(best[1]), 5, 0, 7); x.fill(); txt(x, `peak $${best[0]}`, X(best[0]) + 8, Y(best[1]) - 6, C.teal); x.fillStyle = C.rose; x.beginPath(); x.arc(X(price), Y(price * sold(price)), 7, 0, 7); x.fill();
      txt(x, 'revenue', 4, 14); txt(x, 'ticket price →', W - 8, H - 6, C.mute, '12px JetBrains Mono, monospace', 'right');
      out.replaceChildren(h('div', {}, h('small', {}, 'Tickets sold'), h('b', {}, sold(price).toLocaleString()), h('span', {}, `${Math.round(sold(price) / cap * 100)}% full`)), h('div', {}, h('small', {}, 'Revenue'), h('b', { className: 'good' }, '$' + (price * sold(price) / 1e6).toFixed(2) + 'M'))) });
    el.append(slider('Ticket price ($)', 5, 200, 1, price, v => '$' + v, v => { price = v; p.paint() }), slider('Match demand (rivalry, weather, form)', .5, 1.8, .05, demand, v => v.toFixed(2) + '×', v => { demand = v; p.paint() }), out);
    el.append(note('An invented demand curve for a 40,000-seat stadium. Notice how a big match moves the best price up, and how the revenue peak often leaves seats empty.'));
  },
};
