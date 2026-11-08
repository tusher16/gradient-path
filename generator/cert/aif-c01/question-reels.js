// Turns question-reels-data.js + questions.js into the question reels feed, in the shape the shared
// reels player reads (topics, motion, segs) plus the stage markup for each reel.
//
// A reel is seven beats on one stage. Each beat is one player step:
//   0 scenario  the stem, with the deciding phrases lighting up as they are read
//   1 decode    what the question is really asking; the diagram starts
//   2 options   every option, in a fixed shuffled order with letters
//   3 think     a silent 5-second countdown (the player's gap step); a tap skips it
//   4 answer    the right option(s) and the mechanism
//   5.. cross out one wrong option per step: why it fails here, and when it WOULD be right
//   last        the exam rule (the player's hook step)
//
// The diagram is chosen by the question's kind: choice, pipeline, metric, layers, contrast.
// Every scene ends in an option strip: one chip per option, wrong ones struck out one at a time
// as their reason is spoken.
const crypto = require('crypto');

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const W = 440, CW = 7.7;            // stage width; width of one character at 14px IBM Plex Sans (a safe over-estimate)
const L = (i) => String.fromCharCode(65 + i);
const hash = (s) => parseInt(crypto.createHash('sha1').update(s).digest('hex').slice(0, 8), 16);
const A = (t, o) => `--t:${t}${o ? `;--o:${(+o).toFixed(2)}s` : ''}`;
const SET_NAME = { P: 'Practice', A: 'Mock A', B: 'Mock B' };
const SET_ORDER = ['P', 'A', 'B'];
const GENERIC = /\b(not suitable|not appropriate|not the best|not applicable|not relevant|is incorrect|is wrong|does not fit|doesn.t fit|not correct|isn.t suitable|not ideal|not the right)\b/i;
const STOP = new Set('this that with from have will your their they them what when where which while about into than then also only does done more most such each very been being were would could should model models'.split(' '));
const words = (t) => (t.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || []).filter((w) => !STOP.has(w));

module.exports = function questionReels({ QUESTIONS, TOPICS, DATA, GLYPHS, ZONES, DOMAINS }) {
  const errors = [];
  const topicById = new Map(TOPICS.map((t) => [t.id, t]));
  const svcById = new Map(ZONES.flatMap((z) => z.services).map((x) => [x.id, x]));
  const shortName = (n) => n.replace(/^(?:Amazon|AWS) /, '').replace(/ \(.*\)$/, '').toLowerCase();
  const autoGlyph = (label) => {
    const l = label.toLowerCase(); let best = null;
    for (const x of svcById.values()) { const n = shortName(x.name); if (n.length > 3 && l.includes(n) && (!best || n.length > best[0])) best = [n.length, x]; }
    return best ? best[1].g[best[1].g.length - 1] : null;
  };
  const complete = DATA.status === 'complete';
  const stress = DATA.stress || [];
  // while the feed is in progress every question that has an entry is built and checked; 'complete' requires all of them
  const wanted = (q) => complete || DATA.pilot.includes(q.id) || (DATA.reels[q.id] && !stress.includes(q.id)) || (process.env.QR_STRESS && stress.includes(q.id));
  const qs = QUESTIONS.filter(wanted).map((q) => ({ ...q, d: topicById.get(q.t).d }))
    .sort((a, b) => SET_ORDER.indexOf(a.set) - SET_ORDER.indexOf(b.set) || a.d - b.d);
  for (const id of Object.keys(DATA.reels)) if (!QUESTIONS.some((q) => q.id === id)) errors.push(`question-reels-data: "${id}" is not a question id`);

  // ---------- small SVG pieces ----------
  const glyph = (id, x, y, cls) => `<g transform="translate(${x} ${y}) scale(.9)" class="gq ${cls}">${GLYPHS[id]}</g>`;
  // An option strip: one chip per option, in letter order. All appear at the answer beat (4);
  // the right ones are teal, each wrong one is struck out at its own beat (5 + wrong index).
  const strip = (items, y0, label) => {
    // two columns when every label is short, one full-width column when any is long
    const two = items.every((it) => it.label.length <= 21 && !it.g), colW = two ? 216 : W, ROWH = 36, STEP = 44;
    let out = '';
    items.forEach((it, i) => {
      const gw = it.g ? 26 : 0, need = Math.ceil(it.label.length * CW) + 46 + gw;
      if (need > colW) errors.push(`${label}: chip "${it.label}" is wider than its column`);
      const x = two ? (i % 2) * (W - colW) : 0, y = y0 + (two ? Math.floor(i / 2) : i) * STEP;
      out += `<g class="a g" style="${A(4, i * 0.12)}"><rect class="bx${it.right ? ' m' : ''}" x="${x}" y="${y}" width="${colW}" height="${ROWH}" rx="18"/>` +
        `<circle class="${it.right ? 'dot m' : 'dot'}" cx="${x + 20}" cy="${y + 18}" r="11"/><text class="bdg mid" x="${x + 20}" y="${y + 22.2}">${it.letter}</text>` +
        (it.g ? glyph(it.g, x + 38, y + 6, it.right ? 'out' : 'dim') : '') +
        `<text class="chp${it.right ? ' lb m' : ''}" x="${x + 38 + gw}" y="${y + 23}">${esc(it.label)}</text></g>`;
      if (!it.right) out += `<path class="ln s strike a d" pathLength="1" style="${A(5 + it.wi)}" d="M${x + 8} ${y + 18}L${x + colW - 8} ${y + 18}"/>`;
    });
    const rows = two ? Math.ceil(items.length / 2) : items.length;
    return { svg: out, bottom: y0 + (rows - 1) * STEP + ROWH };
  };
  const arrowDown = (x, y1, y2, t, o) => `<path class="ln a d" pathLength="1" style="${A(t, o)}" d="M${x} ${y1}V${y2}M${x - 6} ${y2 - 8}L${x} ${y2}L${x + 6} ${y2 - 8}"/>`;

  // ---------- scenes: each returns { svg, h } ----------
  const SCENES = {
    // the question's words flow to one option; look-alikes are struck out
    choice(fig, strp, label) {
      let x = 0, y = 24, out = `<text class="lbx a" style="${A(1)}" x="0" y="12">the question says</text>`;
      fig.need.forEach((w, i) => {
        const cw = Math.ceil(w.length * CW) + 28;
        if (cw > W) errors.push(`${label}: need chip "${w}" is wider than the stage`);
        if (x && x + cw > W) { x = 0; y += 44; }
        out += `<g class="a g" style="${A(1, i * 0.25)}"><rect class="bx s" x="${x}" y="${y}" width="${cw}" height="36" rx="18"/><text class="chp mid" x="${x + cw / 2}" y="${y + 23}">${esc(w)}</text></g>`;
        x += cw + 8;
      });
      const top = y + 36;
      out += arrowDown(220, top + 8, top + 42, 1, fig.need.length * 0.25);
      const s = strp(top + 58);
      return { svg: out + s.svg, h: s.bottom + 4 };
    },
    // steps assemble in order; the failure point is marked
    pipeline(fig, strp, label) {
      const RH = 40, GAP = 14; let y = 0, out = '', ys = [];
      fig.steps.forEach((st, i) => {
        if (st.length * 8.2 + 60 > W) errors.push(`${label}: step "${st}" is too long`);
        const o = i * 0.4;
        ys.push(y);
        out += `<g class="a g" style="${A(1, o)}"><rect class="bx" x="0" y="${y}" width="${W}" height="${RH}" rx="10"/><circle class="dot m" cx="22" cy="${y + 20}" r="11"/>` +
          `<text class="bdg mid" x="22" y="${y + 24.2}">${i + 1}</text><text class="rowt" x="44" y="${y + 25.5}">${esc(st)}</text></g>`;
        y += RH;
        const extra = i === fig.fail ? 24 : 0;
        if (i < fig.steps.length - 1) { out += arrowDown(22, y + extra + 1, y + extra + GAP, 1, o + 0.2); }
        if (i === fig.fail) {
          const fo = fig.steps.length * 0.4;
          out += `<rect class="qfail a g" style="${A(1, fo)}" x="-2" y="${ys[i] - 2}" width="${W + 4}" height="${RH + 4}" rx="11"/>` +
            `<text class="note a" style="${A(1, fo + 0.2)}" x="44" y="${y + 18}">stale: ${esc(fig.note)}</text>`;
        }
        y += GAP + extra;
      });
      y -= GAP;
      (fig.ok || []).forEach((i) => {
        out += `<rect class="qok a g" style="${A(4)}" x="-2" y="${ys[i] - 2}" width="${W + 4}" height="${RH + 4}" rx="11"/>` +
          `<text class="tick a" style="${A(4)}" x="${W - 18}" y="${ys[i] + 26}">✓</text>`;
      });
      const s = strp(y + 26);
      return { svg: out + s.svg, h: s.bottom + 4 };
    },
    // numbers grow into bars; the gap is the point
    metric(fig, strp, label) {
      const X0 = 132, FULL = 250, BH = 30, STEP = 52; let out = '';
      fig.bars.forEach((b, i) => {
        const y = 8 + i * STEP, x1 = X0 + FULL * b.v / fig.max, o = i * 0.5;
        if (b.l.length * 8.4 > X0 - 8) errors.push(`${label}: bar label "${b.l}" is too long`);
        out += `<text class="rowt a" style="${A(1, o)}" x="0" y="${y + 21}">${esc(b.l)}</text>` +
          `<path class="bar${i ? ' s' : ' m'} a d" pathLength="1" style="${A(1, o)};--dur:.9s" d="M${X0} ${y + BH / 2}H${x1}"/>` +
          `<text class="val a" style="${A(1, o + 0.7)}" x="${x1 + 8}" y="${y + 22}">${b.v}${fig.unit || ''}</text>`;
      });
      const hi = fig.bars[0], lo = fig.bars[fig.bars.length - 1];
      const xh = X0 + FULL * hi.v / fig.max, xl = X0 + FULL * lo.v / fig.max, yb = 8 + fig.bars.length * STEP + 4;
      out += `<path class="ln s dash a d" pathLength="1" style="${A(4)}" d="M${xh} 8V${yb}"/><path class="ln s dash a d" pathLength="1" style="${A(4)}" d="M${xl} 8V${yb}"/>` +
        `<path class="ln s a d" pathLength="1" style="${A(4, 0.3)}" d="M${xh} ${yb}H${xl}M${xl + 7} ${yb - 5}L${xl} ${yb}L${xl + 7} ${yb + 5}"/>` +
        `<text class="lb s a" style="${A(4, 0.6)}" x="${W - 2}" y="${yb + 22}" text-anchor="end">${esc(fig.verdict)}</text>`;
      if (fig.verdict.length * 9 > W) errors.push(`${label}: verdict is too long`);
      const s = strp(yb + 46);
      return { svg: out + s.svg, h: s.bottom + 4 };
    },
    // where a control sits on the path, and what only records
    layers(fig, strp, label) {
      const NW = 82, PAD = 14, ARR = 34, GATE = 50, FLOW_Y = 84, NH = 48;
      let x = 0, out = '', pos = [];
      fig.flow.forEach((n, i) => {
        const framed = fig.frame && fig.frame.around === i, gate = (fig.gates || []).find((g) => g.after === i);
        if (framed) x += PAD;
        pos.push({ x, framed });
        x += NW + (framed ? PAD : 0);
        x += gate ? GATE : (i < fig.flow.length - 1 ? ARR : 0);
        if (gate) gate.gx = x - GATE / 2 - 4;
      });
      const off = (W - x) / 2; pos.forEach((p) => { p.x += off; }); (fig.gates || []).forEach((g) => { g.gx += off; });
      fig.flow.forEach((n, i) => {
        const p = pos[i], o = i * 0.5;
        out += `<g class="a g" style="${A(1, o)}"><rect class="bx" x="${p.x}" y="${FLOW_Y}" width="${NW}" height="${NH}" rx="10"/><text class="rowt mid" x="${p.x + NW / 2}" y="${FLOW_Y + 29}">${esc(n)}</text></g>`;
        if (i < fig.flow.length - 1) {
          const g = (fig.gates || []).find((q) => q.after === i), x1 = p.x + NW + (p.framed ? PAD : 0), x2 = pos[i + 1].x - (pos[i + 1].framed ? PAD : 0);
          out += `<path class="ln a d" pathLength="1" style="${A(1, o + 0.25)}" d="M${x1} ${FLOW_Y + NH / 2}H${x2 - 1}M${x2 - 8} ${FLOW_Y + NH / 2 - 5}L${x2 - 1} ${FLOW_Y + NH / 2}L${x2 - 8} ${FLOW_Y + NH / 2 + 5}"/>`;
          if (g) {
            if (g.sub.length * 7.2 > 140) errors.push(`${label}: gate note "${g.sub}" is too long`);
            out += `<g class="a g" style="${A(1, o + 0.5)}"><rect class="gate${[].concat(fig.ctl || []).includes('gate' + i) ? ' ctlg' : ''}" x="${g.gx}" y="${FLOW_Y - 10}" width="8" height="${NH + 20}" rx="3"/>` +
              `<text class="rowt mid" x="${g.gx + 4}" y="${FLOW_Y + NH + 38}">${esc(g.l)}</text><text class="note2 mid" x="${g.gx + 4}" y="${FLOW_Y + NH + 56}">${esc(g.sub)}</text></g>`;
          }
        }
      });
      if (fig.frame) {
        const p = pos[fig.frame.around];
        if (fig.frame.sub.length * 7.2 > W - 8) errors.push(`${label}: frame note is too long`);
        out += `<g class="a g" style="${A(1, 1.6)}"><rect class="frame" x="${p.x - PAD}" y="${FLOW_Y - 14}" width="${NW + PAD * 2}" height="${NH + 28}" rx="12"/>` +
          `<text class="rowt mid" x="${p.x + NW / 2}" y="${FLOW_Y - 42}">${esc(fig.frame.l)}</text><text class="note2 mid" x="${p.x + NW / 2}" y="${FLOW_Y - 24}">${esc(fig.frame.sub)}</text></g>`;
      }
      const sy = FLOW_Y + NH + 80;
      out += `<g class="a g" style="${A(1, 2.2)}"><rect class="bx off" x="${off}" y="${sy}" width="${x}" height="38" rx="10"/><text class="rowt mid" x="${W / 2}" y="${sy + 25}">${esc(fig.side.l)}: <tspan class="note2">${esc(fig.side.sub)}</tspan></text></g>`;
      for (const c of [].concat(fig.ctl || [])) {
        if (c === 'frame') out += `<rect class="qok a g" style="${A(4)}" x="${pos[fig.frame.around].x - PAD - 3}" y="${FLOW_Y - 17}" width="${NW + PAD * 2 + 6}" height="${NH + 34}" rx="14"/>`;
        else { const g = (fig.gates || [])[+c.slice(4)]; out += `<rect class="qok a g" style="${A(4)}" x="${g.gx - 5}" y="${FLOW_Y - 15}" width="18" height="${NH + 30}" rx="6"/>`; }
      }
      const s = strp(sy + 64);
      return { svg: out + s.svg, h: s.bottom + 4 };
    },
    // two ideas side by side; the deciding difference picks one
    contrast(fig, strp, label) {
      const CWID = 214, XB = W - CWID; let out = '';
      const cell = (side, x, i) => {
        const txt = fig[side].rows[i];
        if (txt.length * CW > CWID - 14) errors.push(`${label}: cell "${txt}" is too long for a column`);
        return `<g class="a g" style="${A(1, 0.4 + i * 0.35)}"><rect class="bx" x="${x}" y="${52 + i * 56 + 16}" width="${CWID}" height="34" rx="9"/><text class="chp mid" x="${x + CWID / 2}" y="${52 + i * 56 + 38}">${esc(txt)}</text></g>`;
      };
      ['a', 'b'].forEach((s, k) => {
        const x = k ? XB : 0;
        out += `<g class="a g" style="${A(1)}"><rect class="${k ? 'bx s' : 'bx m'}" x="${x}" y="0" width="${CWID}" height="38" rx="12"/><text class="hd mid" x="${x + CWID / 2}" y="25">${esc(fig[s].t)}</text></g>`;
      });
      fig.labels.forEach((lbl, i) => { out += `<text class="lbx mid a" style="${A(1, 0.4 + i * 0.35)}" x="${W / 2}" y="${52 + i * 56 + 10}">${esc(lbl)}</text>` + cell('a', 0, i) + cell('b', XB, i); });
      const yd = 52 + 3 * 56 + 4;
      const wx = fig.win === 'a' ? 0 : XB;
      out += `<rect class="qok a g" style="${A(4)}" x="${wx - 3}" y="-3" width="${CWID + 6}" height="${yd - 8}" rx="14"/>` +
        `<g class="a g" style="${A(4, 0.2)}"><rect class="bx m" x="0" y="${yd}" width="${W}" height="38" rx="12"/><text class="lb m mid" x="${W / 2}" y="${yd + 24}">${esc(fig.decide)}</text></g>`;
      if (fig.decide.length * 9 > W - 16) errors.push(`${label}: deciding line is too long`);
      const s = strp(yd + 60);
      return { svg: out + s.svg, h: s.bottom + 4 };
    },
  };

  // ---------- estimates of how much room each pane needs on a 375px phone ----------
  const lines = (text, cpl) => Math.max(1, Math.ceil(text.length / cpl));
  const fit = (id, name, px, max) => { if (px > max) errors.push(`${id}: ${name} needs about ${Math.round(px)}px on a phone, room for ${max}`); };

  const reels = [];
  const counts = {};
  qs.forEach((q) => { counts[q.set] = (counts[q.set] || 0) + 1; });
  const seen = {};
  qs.forEach((q) => {
    const e = DATA.reels[q.id], id = q.id;
    if (!e) { errors.push(`${id}: no reel in question-reels-data.js`); return; }
    seen[q.set] = (seen[q.set] || 0) + 1;
    const multi = q.right.length > 1, nw = q.wrong.length;

    // ----- validation of the teaching text -----
    if (!Array.isArray(e.decide) || !e.decide.length || e.decide.length > 4) errors.push(`${id}: decide needs 1 to 4 phrases`);
    const lowQ = q.q.toLowerCase(), spans = [];
    for (const ph of e.decide || []) {
      const at = lowQ.indexOf(ph.toLowerCase());
      if (at < 0) errors.push(`${id}: deciding phrase "${ph}" is not in the question`); else spans.push([at, at + ph.length]);
    }
    spans.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < spans.length; i++) if (spans[i][0] < spans[i - 1][1]) errors.push(`${id}: deciding phrases overlap`);
    if (!e.decode || e.decode.length < 50 || e.decode.length > 280) errors.push(`${id}: decode needs 50 to 280 characters`);
    const whys = [].concat(e.why || []);
    if (whys.length !== q.right.length) errors.push(`${id}: needs ${q.right.length} "why" ${q.right.length > 1 ? 'entries (one per right option)' : 'text'}, has ${whys.length}`);
    whys.forEach((w) => { if (w.length < 50 || w.length > 300) errors.push(`${id}: a "why" needs 50 to 300 characters`); });
    if (!Array.isArray(e.rs) || e.rs.length !== q.right.length || e.rs.some((r) => !r || r.length > 60)) errors.push(`${id}: rs needs one short label per right option`);
    if (!Array.isArray(e.no) || e.no.length !== nw) errors.push(`${id}: "no" needs ${nw} entries, one per wrong option`);
    (e.no || []).forEach((n, i) => {
      const opt = q.wrong[i] || '';
      if (!n || !n.s || !n.why || !n.when) { errors.push(`${id}: wrong option ${i + 1} needs s, why and when`); return; }
      if (n.s.length > 28) errors.push(`${id}: wrong option ${i + 1} label "${n.s}" is over 28 characters`);
      if (n.why.length < 40 || n.why.length > 260) errors.push(`${id}: wrong option ${i + 1} "why" needs 40 to 260 characters`);
      if (n.when.length < 14 || n.when.length > 200) errors.push(`${id}: wrong option ${i + 1} "when" needs 14 to 200 characters`);
      if (/^(it|this|that)\b/i.test(n.when)) errors.push(`${id}: wrong option ${i + 1} "when" must not start with it/this/that`);
      if (GENERIC.test(n.why) || GENERIC.test(n.when)) errors.push(`${id}: wrong option ${i + 1} reason is generic ("${(n.why.match(GENERIC) || n.when.match(GENERIC))[0]}")`);
      const mine = new Set([...words(opt), ...words(n.s)]), said = words(n.why + ' ' + n.when);
      if (mine.size && ![...mine].some((w) => said.some((s) => s.startsWith(w.slice(0, 5)) || w.startsWith(s.slice(0, 5)))) && !/\d/.test(n.why))
        errors.push(`${id}: wrong option ${i + 1} reason never mentions anything from the option ("${n.s}")`);
    });
    if (!e.rule || e.rule.length < 12 || e.rule.length > 110) errors.push(`${id}: rule needs 12 to 110 characters`);
    const scene = e.scene || { type: 'choice', fig: { need: e.decide || [] } };   // default: the deciding phrases flow to the options
    if (!SCENES[scene.type]) { errors.push(`${id}: unknown scene type`); return; }

    // ----- option order: fixed per question, letters follow it -----
    const opts = [...q.right.map((text, ri) => ({ text, right: true, ri, label: (e.rs || [])[ri] })),
      ...q.wrong.map((text, wi) => ({ text, right: false, wi, label: ((e.no || [])[wi] || {}).s }))]
      .sort((a, b) => hash(id + '|' + a.text) - hash(id + '|' + b.text));
    opts.forEach((o, i) => { o.letter = L(i); });
    const letterOfWrong = (wi) => opts.find((o) => !o.right && o.wi === wi).letter;
    const letterOfRight = (ri) => opts.find((o) => o.right && o.ri === ri).letter;
    const label = id;

    // ----- diagram -----
    const fig = scene.fig;
    const svcOf = (sid) => { const x = svcById.get(sid); if (!x) errors.push(`${id}: unknown service ${sid}`); return x ? x.g[x.g.length - 1] : null; };
    const stripItems = opts.map((o) => {
      let g = null;
      if (scene.type === 'choice') {
        if (fig.noGlyph) g = null;
        else if (fig.svc) g = svcOf(o.right ? fig.svc.r[o.ri] : fig.svc.w[o.wi]);
        else g = autoGlyph(o.label || '');       // a service name in the label gets its picture from services.js
      }
      return { letter: o.letter, label: o.label || '', right: o.right, wi: o.wi, g };
    });
    const dia = SCENES[scene.type](fig, (y) => strip(stripItems, y, label), label);
    if (dia.h > 560) errors.push(`${id}: diagram is ${dia.h} tall, over 560`);

    // ----- the stem, with the deciding phrases marked -----
    let stem = '', cur = 0;
    for (const [a, b] of spans) {
      stem += esc(q.q.slice(cur, a)) + `<mark class="kw a" style="${A(0, Math.min(14, a * 0.062))}">${esc(q.q.slice(a, b))}</mark>`;
      cur = b;
    }
    stem += esc(q.q.slice(cur));

    // ----- spoken text (also the captions) -----
    const optsSaid = 'The options. ' + opts.map((o) => `${o.letter}. ${o.text}`).join(' ');
    const rightSaid = multi
      ? `The answers are ${opts.filter((o) => o.right).map((o) => o.letter).join(' and ')}. ` + q.right.map((_, ri) => `${ri ? 'Second' : 'First'}, ${letterOfRight(ri)}, ${e.rs[ri]}. ${whys[ri]}`).join(' ')
      : `The answer is ${letterOfRight(0)}, ${e.rs[0]}. ${whys[0]}`;
    const noSaid = (e.no || []).map((n, wi) => `Not ${letterOfWrong(wi)}, ${n.s}. ${n.why} It would be right when ${n.when}.`);
    const steps = [q.q, e.decode, optsSaid, 'Think for five seconds.', rightSaid, ...noSaid];
    const said = [q.q, e.decode, optsSaid, '', rightSaid, ...noSaid, 'Exam rule. ' + e.rule];

    // ----- stage panes -----
    const dense = opts.reduce((s, o) => s + o.text.length, 0) > 420;   // very long option sets get a tighter style
    const optsHtml = opts.map((o, i) => `<li class="a" style="${A(2, i * 0.35)}"><span class="lt">${o.letter}</span><span class="tx">${esc(o.text)}</span></li>`).join('');
    const ansHtml = q.right.map((_, ri) => `<div class="ar a" style="${A(4, ri * 0.3)}"><span class="lt ok">${letterOfRight(ri)}</span><div><p class="at">${esc(q.right[ri])}</p><p class="aw">${esc(whys[ri])}</p></div></div>`).join('');
    const elHtml = (e.no || []).map((n, wi) => `<div class="el" data-w="${wi}" hidden><div class="eo"><span class="lt no">${letterOfWrong(wi)}</span><p class="ot">${esc(q.wrong[wi])}</p></div>` +
      `<p class="ew">${esc(n.why)}</p><p class="ee"><span class="lab">Right when</span> ${esc(n.when)}.</p></div>`).join('');
    const stage = `<div class="stage">` +
      `<section class="pn p-scn"><p class="qt">${stem}</p></section>` +
      `<section class="pn p-dec"><span class="lab">What it is really asking</span><p class="lead">${esc(e.decode)}</p></section>` +
      `<section class="pn p-opt"><ol class="ops${dense ? ' dense' : ''}">${optsHtml}</ol><button class="gapui" type="button" data-skip><span class="gbar" aria-hidden="true"></span><span class="gt">Think <b data-gapn>5</b> &middot; tap to skip</span></button></section>` +
      `<figure class="mo dia" style="--ar:${(dia.h / W).toFixed(3)}"><svg viewBox="0 0 ${W} ${dia.h}" aria-hidden="true" focusable="false">${dia.svg}</svg></figure>` +
      `<section class="pn p-ans">${ansHtml}</section>` +
      `<section class="pn p-cur">${elHtml}</section>` +
      `<section class="pn p-rule"><span class="lab">Exam rule</span><p class="hk"></p></section></div>`;

    // ----- room checks (a phone is 375 wide: about 343 inside the card) -----
    fit(id, 'the question', lines(q.q, 40) * 27, 470);
    fit(id, 'the decode text', lines(e.decode, 42) * 25 + 24, 190);
    fit(id, 'the options', opts.reduce((s, o) => s + (dense ? lines(o.text, 46) * 19 + 12 : lines(o.text, 41) * 22 + 14), 0), 440);
    fit(id, 'the answer', q.right.reduce((s, r, ri) => s + lines(r, 40) * 22 + lines(whys[ri], 44) * 21 + 16, 0), 330);
    (e.no || []).forEach((n, wi) => fit(id, `reason ${wi + 1}`, lines(q.wrong[wi], 40) * 22 + lines(n.why, 44) * 21 + lines(n.when, 36) * 21 + 24, 360));

    const t = topicById.get(q.t);
    reels.push({
      id, set: q.set, d: q.d, n: seen[q.set], total: counts[q.set], topic: q.t,
      title: `${SET_NAME[q.set]} ${seen[q.set]}: ${t.title}`, hook: e.rule, multi,
      steps, said, svc: [], stage, h: dia.h, nw, letters: opts.map((o) => o.letter),
    });
  });

  // ---------- the data the page and the player read ----------
  const topics = reels.map((r) => ({ id: r.id, title: r.title, hook: r.hook, set: r.set, d: r.d, n: r.n, total: r.total, topic: r.topic, multi: r.multi, nw: r.nw }));
  const motion = {}, segs = [], stage = {};
  reels.forEach((r) => { motion[r.id] = { h: r.h, steps: r.steps, svg: '', gap: { at: 3, secs: 5 } }; segs.push(r.said); stage[r.id] = r.stage; });
  if (complete) {
    for (const s of ['P', 'A', 'B']) {
      const need = QUESTIONS.filter((q) => q.set === s).length;
      if ((counts[s] || 0) !== need) errors.push(`set ${s}: ${counts[s] || 0} reels for ${need} questions`);
    }
  }
  return { topics, motion, segs, stage, errors, covered: reels.length, total: QUESTIONS.length, complete, SET_NAME, SET_ORDER };
};
