/* Two interactive tools: the portfolio lab and the mule ring map. Each function fills one element. */

const FUND_NAMES = { SPY: 'US large companies', IWM: 'US small companies', EFA: 'Developed markets', EEM: 'Emerging markets', VNQ: 'US property', TLT: 'Long US Treasuries', IEF: 'Mid-term US Treasuries', LQD: 'Corporate bonds', HYG: 'High-yield bonds', TIP: 'Inflation-linked bonds', GLD: 'Gold', DBC: 'Commodities' }

/* ---------- Portfolio mathematics ---------- */
const Lab = {
  months: LAB.r.map(row => row.map(x => x / 1e4)), cash: LAB.rf.map(x => x / 1e4), window: 60,
  start(year) { return (year - +LAB.first.slice(0, 4)) * 12 + (6 - +LAB.first.slice(5)) },     // June of that year

  estimate(from, to, assets) {
    const n = assets.length, T = to - from, x = []
    for (let t = from; t < to; t++) x.push(assets.map(a => this.months[t][a] - this.cash[t]))
    const mean = assets.map((_, i) => x.reduce((s, r) => s + r[i], 0) / T)
    const cov = assets.map((_, i) => assets.map((_, j) => x.reduce((s, r) => s + (r[i] - mean[i]) * (r[j] - mean[j]), 0) / (T - 1)))
    return { mean, cov, n }
  },
  project(v) {                                          // nearest point with weights >= 0 that sum to one
    const u = [...v].sort((a, b) => b - a); let sum = 0, theta = 0
    u.forEach((x, i) => { sum += x; const t = (sum - 1) / (i + 1); if (x - t > 0) theta = t })
    return v.map(x => Math.max(x - theta, 0))
  },
  solve({ mean, cov, n }, aversion, begin) {            // accelerated projected gradient
    const bound = Math.max(...cov.map(r => r.reduce((s, x) => s + Math.abs(x), 0))) * aversion
    let w = begin || Array(n).fill(1 / n), y = w, k = 1
    for (let it = 0; it < 4000; it++) {
      const next = this.project(y.map((yi, i) => yi - (aversion * cov[i].reduce((s, c, j) => s + c * y[j], 0) - mean[i]) / bound))
      const k2 = (1 + Math.sqrt(1 + 4 * k * k)) / 2, move = next.map((x, i) => x - w[i])
      const turn = move.reduce((s, m, i) => s + (y[i] - next[i]) * m, 0) > 0
      y = turn ? next : next.map((x, i) => x + (k - 1) / k2 * move[i]); k = turn ? 1 : k2; w = next
      if (it > 20 && Math.max(...move.map(Math.abs)) < 1e-9) break
    }
    return w
  },
  point({ mean, cov }, w) {
    const r = w.reduce((s, x, i) => s + x * mean[i], 0), v = w.reduce((s, x, i) => s + x * cov[i].reduce((t, c, j) => t + c * w[j], 0), 0)
    return { w, ret: r * 12, risk: Math.sqrt(v * 12), sharpe: r * 12 / Math.sqrt(v * 12) }
  },
  frontier(est, steps = 60) {
    const out = []; let w
    for (let i = 0; i < steps; i++) { w = this.solve(est, 2000 * (.4 / 2000) ** (i / (steps - 1)), w); out.push(this.point(est, w)) }
    return out
  },
  bestSharpe(est) { const f = this.frontier(est, 160); return f.reduce((a, b) => b.sharpe > a.sharpe ? b : a) },
  live(from, to, assets, w) {                           // rebalanced every month, before costs
    const x = [], total = []
    for (let t = from; t < to; t++) { const r = assets.reduce((s, a, i) => s + w[i] * this.months[t][a], 0); total.push(r); x.push(r - this.cash[t]) }
    const m = x.reduce((a, b) => a + b, 0) / x.length, sd = Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1))
    return { ret: m * 12, risk: sd * 12 ** .5, sharpe: m / sd * 12 ** .5, total }
  },
  fan(returns, years = 10, paths = 1000) {              // resample six-month blocks
    let seed = 607; const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
    const marks = Array.from({ length: years + 1 }, () => [])
    for (let p = 0; p < paths; p++) {
      let money = 10000, at = 0; marks[0].push(money)
      for (let m = 0; m < years * 12; m++) { if (m % 6 === 0) at = Math.floor(random() * returns.length); money *= 1 + returns[(at + m % 6) % returns.length]; if (m % 12 === 11) marks[(m + 1) / 12].push(money) }
    }
    return marks.map(v => { v.sort((a, b) => a - b); return [.05, .25, .5, .75, .95].map(q => v[Math.floor(q * (v.length - 1))]) })
  },
}

/* ---------- Portfolio lab ---------- */
function portfolioLab(root) {
  const all = LAB.names.map((_, i) => i), pct = x => num(100 * x, 1) + '%', years = Array.from({ length: 10 }, (_, i) => 2012 + i)
  root.innerHTML = `<div class=controls><label>Invest in June of <br><select id=when>${years.map(y => `<option ${y === 2021 ? 'selected' : ''}>${y}</option>`).join('')}</select></label><label>Risk: lowest to highest<input type=range id=risk min=0 max=59 step=1></label></div>
<div class=presets><button type=button class=ghost data-p=best>Highest Sharpe</button><button type=button class=ghost data-p=safe>Lowest risk</button></div>
<fieldset class=assets><legend>Funds</legend>${all.map(i => `<label><input type=checkbox value=${i} checked> ${LAB.names[i]} · ${FUND_NAMES[LAB.names[i]]}</label>`).join('')}</fieldset>
<div id=map></div><div class=verdict id=verdict aria-live=polite></div><h4>Weights</h4><div id=weights></div><h4>Ten years of possible outcomes for $10,000</h4><div id=fan></div><p class=small>Lucky and unlucky mark the best and worst 1 in 20 of 1,000 simulated paths, built from the five years before the start date. They repeat that period’s luck, good or bad.</p>`
  const q = s => root.querySelector(s); let est, line, equal, assets, chosen

  function rebuild(reset) {
    assets = [...root.querySelectorAll('.assets input:checked')].map(x => +x.value)
    if (assets.length < 2) { q('#verdict').innerHTML = '<p>Choose at least two funds.</p>'; return }
    const t = Lab.start(+q('#when').value); est = Lab.estimate(t - 60, t, assets); line = Lab.frontier(est); equal = Lab.point(est, assets.map(() => 1 / assets.length))
    if (reset) q('#risk').value = line.reduce((b, p, i) => p.sharpe > line[b].sharpe ? i : b, 0)
    draw()
  }
  function draw() {
    if (assets.length < 2) return
    chosen = line[+q('#risk').value]
    const W = 640, H = 372, singles = assets.map((a, i) => ({ name: LAB.names[a], risk: Math.sqrt(est.cov[i][i] * 12), ret: est.mean[i] * 12 }))
    const top = Math.max(...singles.map(s => s.risk)) * 1.12, rets = [...singles, ...line].map(s => s.ret), lo = Math.min(0, ...rets) - .01, hi = Math.max(...rets) + .015
    const X = r => 46 + r / top * (W - 66), Y = r => H - 58 - (r - lo) / (hi - lo) * (H - 82)
    const step = hi - lo > .22 ? .1 : .05, ticks = []; for (let v = Math.ceil(lo / step) * step; v < hi; v += step) ticks.push(v)
    const xt = []; for (let v = .05; v < top; v += .05) xt.push(v)
    const labels = [...singles.map(s => ({ name: s.name, x: X(s.risk) + 8, y: Y(s.ret) + 4 })), { name: 'Equal split', bold: true, x: X(equal.risk) + 11, y: Y(equal.ret) + 4 }].sort((a, b) => a.y - b.y)
    labels.forEach((l, i) => labels.slice(0, i).forEach(m => { if (l.y - m.y < 15 && l.x < m.x + m.name.length * 10 && m.x < l.x + l.name.length * 10) l.y = m.y + 15 }))
    q('#map').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role=img aria-label="Efficient frontier">${ticks.map(v => `<line x1=46 x2=${W - 20} y1=${Y(v)} y2=${Y(v)} stroke="var(--rule)" stroke-width="${Math.abs(v) < 1e-9 ? 1.6 : .8}"/><text x=40 y=${Y(v) + 4} text-anchor=end>${num(100 * v, 0)}%</text>`).join('')}${xt.map(v => `<text x=${X(v)} y=${H - 30} text-anchor=middle>${num(100 * v, 0)}%</text>`).join('')}<text x=${W / 2} y=${H - 6} text-anchor=middle>Risk (yearly volatility)</text><text x=0 y=14>Return above cash</text>
${singles.map(s => `<circle cx=${X(s.risk)} cy=${Y(s.ret)} r=4.5 fill="var(--soft)" opacity=.55 />`).join('')}${labels.map(l => `<text x=${l.x} y=${l.y} ${l.bold ? 'font-weight=bold' : ''}>${l.name}</text>`).join('')}
<polyline fill=none stroke="var(--accent)" stroke-width=3 points="${line.map(p => `${X(p.risk)},${Y(p.ret)}`).join(' ')}"/><rect x=${X(equal.risk) - 6} y=${Y(equal.ret) - 6} width=12 height=12 fill="#c46a1c" stroke="var(--paper)" stroke-width=2 /><circle cx=${X(chosen.risk)} cy=${Y(chosen.ret)} r=9 fill="var(--accent)" stroke="var(--paper)" stroke-width=3 /></svg>`
    const svg = q('#map svg'), pull = e => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; q('#risk').value = line.reduce((k, p, i) => (X(p.risk) - x) ** 2 + (Y(p.ret) - y) ** 2 < (X(line[k].risk) - x) ** 2 + (Y(line[k].ret) - y) ** 2 ? i : k, 0); draw() }
    svg.onclick = pull
    const t = Lab.start(+q('#when').value), mine = Lab.live(t, t + 60, assets, chosen.w), even = Lab.live(t, t + 60, assets, equal.w)
    q('#verdict').innerHTML = `<table><thead><tr><th></th><th>Sharpe expected</th><th>Sharpe delivered</th><th>Yearly return above cash</th></tr></thead><tbody><tr><td>Your portfolio</td><td>${num(chosen.sharpe, 2)}</td><td><b>${num(mine.sharpe, 2)}</b></td><td>${pct(mine.ret)}</td></tr><tr><td>Equal split</td><td>${num(equal.sharpe, 2)}</td><td><b>${num(even.sharpe, 2)}</b></td><td>${pct(even.ret)}</td></tr></tbody></table><p>Expected uses the five years before June ${q('#when').value}. Delivered is the five years after. ${mine.sharpe > even.sharpe ? 'Your portfolio came out ahead this time.' : 'The equal split came out ahead.'}</p>`
    const rows = assets.map((a, i) => [LAB.names[a], 100 * chosen.w[i]]).sort((a, b) => b[1] - a[1]).filter(r => r[1] >= .5)
    q('#weights').innerHTML = bars(rows, 100, '%', 0)
    const f = Lab.fan(Lab.live(t - 60, t, assets, chosen.w).total), max = Math.max(...f.map(v => v[4])), fx = i => 52 + i * (W - 236) / 10, fy = v => 200 - v / max * 180
    const band = (a, b, o) => `<polygon fill="var(--accent)" opacity=${o} points="${f.map((v, i) => `${fx(i)},${fy(v[a])}`).join(' ')} ${f.map((v, i) => `${fx(i)},${fy(v[b])}`).reverse().join(' ')}"/>`, money = v => '$' + Math.round(v / 1000) + 'k'
    q('#fan').innerHTML = `<svg viewBox="0 0 ${W} 226" role=img aria-label="Range of simulated outcomes">${[0, 5, 10].map(i => `<text x=${fx(i)} y=220 text-anchor=middle>${i ? 'Year ' + i : 'Start'}</text>`).join('')}<line x1=52 x2=${fx(10)} y1=${fy(10000)} y2=${fy(10000)} stroke="var(--soft)" stroke-dasharray="4 3"/><text x=46 y=${fy(10000) + 4} text-anchor=end>$10k</text>${band(0, 4, .18)}${band(1, 3, .3)}<polyline fill=none stroke="var(--accent)" stroke-width=3 points="${f.map((v, i) => `${fx(i)},${fy(v[2])}`).join(' ')}"/>${spread([[f[10][4], 'if lucky'], [f[10][2], 'in the middle'], [f[10][0], 'if unlucky']], fy).map(([y, v, l]) => `<text x=${fx(10) + 8} y=${y + 4}>${money(v)} ${l}</text>`).join('')}</svg>`
  }
  const spread = (rows, y) => { let last = -99; return rows.map(([v, l]) => { last = Math.max(y(v), last + 20); return [last, v, l] }) }
  root.oninput = e => e.target.id === 'risk' ? draw() : rebuild(true)
  root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { q('#risk').value = b.dataset.p === 'safe' ? 0 : line.reduce((k, p, i) => p.sharpe > line[k].sharpe ? i : k, 0); draw() })
  rebuild(true)
}

/* ---------- Mule ring map ---------- */
function muleMap(root) {
  root.innerHTML = `<div class=controls><label>Ring style <br><select id=net><option value=known>Styles it trained on</option><option value=new>A style it has never seen</option></select></label><label>Detector <br><select id=how><option value=5>Network model</option><option value=4>Simple rule</option><option value=6>Network model, retrained</option></select></label><label>Accounts you can review <strong id=n></strong><input type=range id=count min=10 max=150 step=5 value=100></label><label class=check><input type=checkbox id=truth checked> Reveal the real mules</label></div>
<div id=map></div><div class=legend><span><i class=hit></i>Mule, caught</span><span><i class=miss></i>Mule, missed</span><span><i class=wrong></i>Innocent, flagged</span><span><i class=rest></i>Not flagged</span></div><div id=score aria-live=polite></div>`
  const q = s => root.querySelector(s)
  function draw() {
    const net = NETWORKS[q('#net').value], k = +q('#how').value, limit = +q('#count').value, truth = q('#truth').checked; q('#n').textContent = limit
    const flagged = net.nodes.map(v => v[k] <= limit), mule = net.nodes.map(v => v[3] >= 0), at = v => [v[0], v[1] * .62]
    const caught = net.nodes.filter((_, i) => flagged[i] && mule[i]).length, rings = new Set(net.nodes.filter((_, i) => flagged[i] && mule[i]).map(v => v[3]))
    q('#map').innerHTML = `<svg viewBox="0 0 1000 620" role=img aria-label="Payment network">${net.edges.map(([a, b]) => { const [x, y] = at(net.nodes[a]), [u, v] = at(net.nodes[b]), same = truth && net.nodes[a][3] >= 0 && net.nodes[a][3] === net.nodes[b][3]; return `<line x1=${x} y1=${y} x2=${u} y2=${v} stroke="${same ? '#b4532a' : 'var(--soft)'}" stroke-width=${same ? 1.6 : .7} opacity=${same ? .55 : .16} />` }).join('')}${net.nodes.map((v, i) => { const [x, y] = at(v), kind = !flagged[i] ? (truth && mule[i] ? 'miss' : 'rest') : truth ? (mule[i] ? 'hit' : 'wrong') : 'unknown'; return `<circle class="${kind}" cx=${x} cy=${y} r=${kind === 'rest' ? 4 : 8}><title>${truth ? net.roles[v[2]] : 'Account'}${flagged[i] ? `, ranked ${v[k]} of ${net.accounts.toLocaleString()}` : ''}</title></circle>` }).join('')}</svg>`
    q('.legend').style.visibility = truth ? 'visible' : 'hidden'
    q('#score').innerHTML = truth ? `<div class=big>${caught} mules caught, ${limit - caught} innocent people flagged</div><p>${num(100 * caught / limit, 0)}% of the reviews find a mule. ${caught} of ${net.total} mules are caught, touching ${rings.size} of 10 rings. The network has ${net.accounts.toLocaleString()} accounts. The map shows only the mules and the accounts ranked highest by a detector.</p>` : `<div class=big>${limit} accounts flagged</div><p>This is what an investigator sees. Tick the box to check the answers.</p>`
  }
  root.oninput = draw; draw()
}
