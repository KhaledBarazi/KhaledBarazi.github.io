/* Portfolio of Khaled Barazi. Each study is one object: text, files, a small chart and a calculator. */

const $ = s => document.querySelector(s), main = $('#content')
const num = (x, d = 1) => x.toFixed(d).replace('-', '−')
const signed = (x, d = 1) => (x > 0 ? '+' : '') + num(x, d)

/* ---------- Data ---------- */
const PROVINCES = [["PEI", "May 2003", 3650, 27.32, 23.7, 7436, 20.91, 17.07], ["NB", "Oct 2004", 9909, 25.92, 22.49, 15435, 22.14, 18.43], ["MB", "Oct 2004", 16068, 24.04, 19.48, 21660, 21.77, 17.45], ["SK", "Jan 2005", 15551, 25.88, 21.37, 22987, 23.57, 19.06], ["NL", "Jun 2005", 9316, 26.25, 22.1, 7858, 23.34, 19.06], ["QC", "Jun 2006", 82262, 26.99, 22.06, 45910, 23.33, 18.73], ["ON", "Jun 2006", 131646, 23.3, 18.96, 86050, 19.96, 16], ["NS", "Dec 2006", 16598, 24.73, 20.49, 9858, 22.14, 18.33], ["AB", "Jan 2008", 42315, 25.79, 21.17, 11600, 22.76, 17.72], ["BC", "Apr 2008", 52421, 20.38, 15.94, 15019, 17.14, 13.22]]          // name, ban date, n before, current %, daily %, n after, current %, daily %
const MOMENTUM = [[3, 0, 4, 0.8, 0.45], [3, 0, 6, 0.93, 0.4], [3, 0, 9, 0.88, 0.44], [3, 1, 4, 0.58, 0.24], [3, 1, 6, 0.69, 0.28], [3, 1, 9, 0.7, 0.31], [6, 0, 4, 0.64, 0.41], [6, 0, 6, 0.68, 0.45], [6, 0, 9, 0.83, 0.46], [6, 1, 4, 0.41, 0.44], [6, 1, 6, 0.45, 0.48], [6, 1, 9, 0.52, 0.55], [9, 0, 4, 0.55, 0.55], [9, 0, 6, 0.71, 0.67], [9, 0, 9, 0.82, 0.64], [9, 1, 4, 0.55, 0.54], [9, 1, 6, 0.64, 0.61], [9, 1, 9, 0.69, 0.67], [12, 0, 4, 0.59, 0.61], [12, 0, 6, 0.74, 0.57], [12, 0, 9, 0.76, 0.63], [12, 1, 4, 0.52, 0.53], [12, 1, 6, 0.57, 0.67], [12, 1, 9, 0.59, 0.6]]           // look back, skip, funds held, Sharpe before 2015, Sharpe after
const OFFERS = [['Short window, 2x', 2196, 187, -.22, -2.82, 2.37], ['Short window, 4x', 2298, 287, .57, -1.99, 3.13], ['Short window, 6x', 1565, 235, -.15, -3.03, 2.73], ['Long window, 2x', 2357, 330, 2.32, -.20, 4.84], ['Long window, 4x', 2306, 411, 1.11, -1.43, 3.65], ['Long window, 6x', 1493, 327, 2.57, -.32, 5.47]]
const BUYERS = { Microsoft: [195.88, 135.92, 64.5], Alphabet: [179.55, 159.80, 265.1], Meta: [133.09, 104.44, 82.4], Amazon: [168.30, 215.19, 114.2], Oracle: [51.28, 94.45, 34.7], IBM: [15.83, 1.18, 11.1] }

/* ---------- Valuation models (match the Excel files) ---------- */
const GROWTH = [[65, 35, 25, 15, 12, 10, 8, 7, 6, 5], [85, 45, 30, 20, 15, 12, 10, 8, 6, 5], [20, 15, 12, 10, 9, 8, 7, 6, 5, 4]]
const MARGIN = [64.5, 63.3, 61.1, 59, 57, 55, 53, 51, 49, 47], TAX = [18, 19, 20, 21, 21, 21, 21, 21, 21, 21]
const CAPEX = [3, 2.8, 2.5, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8], CAPITAL = [17, 16, 15, 14, 14, 14, 14, 14, 14, 14]
const NV = { base: 400.201, mix: [211.152, 170.192, 28.493], stub: 57.8157, years: 41 / 365, assets: 109.0981, shares: 24.186, wacc: .131524988 }

function nvidia(cashGrowth = .15, share = .33, marginChange = -.025, wacc = NV.wacc) {
  const total = NV.mix.reduce((a, b) => a + b), start = NV.mix.map(x => x / total * NV.base)
  const ceiling = 728.097 * (1 + cashGrowth) ** 4.25 * share
  let low = -.5, high = 3
  for (let i = 0; i < 60; i++) {
    const s = (low + high) / 2, reach = GROWTH[0].slice(0, 4).reduce((x, g) => x * (1 + g * s / 100), start[0])
    reach < ceiling ? low = s : high = s
  }
  let sales = start, plant = 19.405, working = 73.846, value = NV.stub / (1 + wacc) ** NV.years, path = [NV.base], profit, t
  for (let i = 0; i < 10; i++) {
    sales = sales.map((x, j) => x * (1 + GROWTH[j][i] * low / 100))
    const all = sales.reduce((a, b) => a + b), spend = all * CAPEX[i] / 100, need = all * CAPITAL[i] / 100
    profit = all * (MARGIN[i] / 100 + marginChange) * (1 - TAX[i] / 100); t = i + 1 + NV.years
    value += (profit + plant / 5 - spend - need + working) / (1 + wacc) ** t
    plant = .8 * plant + spend; working = need; path.push(all)
  }
  value += profit * 1.035 * (1 - .035 / .3) / (wacc - .035) / (1 + wacc) ** t
  return { price: (value + NV.assets) / NV.shares, path, ceiling }
}

function rbc(margin, losses, cost, roe) {
  let loans = 1128693, assets = 2582924, equity = 133811, total = 0
  for (let n = 1; n <= 10; n++) {
    const L = 1128693 * 1.055 ** n, A = L + 1454231 * 1.05 ** n
    const interest = 35010 * (1 + margin / 154) * (A + assets) / (2582924 + 2325006)
    const fees = [[5535, 1.045], [1271, 1.05], [18937, 1.065], [1356, 1.04], [10854, 1.05], [-767, 1]].reduce((s, [b, g]) => s + b * g ** n, 0)
    const profit = ((interest + fees) * (1 - 38682 / 72196) - (loans + L) * losses / 20000) * .78 - 558
    const need = 133811 + .133 * 792193 * (1.055 ** n - 1)
    total += (profit + equity - need) / (1 + cost) ** n; loans = L; assets = A; equity = need
  }
  return (total + equity * (roe - .035) / (cost - .035) / (1 + cost) ** 10) / 1376.206
}

/* ---------- Drawing ---------- */
const bars = (rows, max, unit = '', d = 1) => `<div class=bars>${rows.map(([k, v]) => `<div><span>${k}</span><i style="width:${Math.max(0, 100 * v / max)}%"></i><b>${num(v, d)}${unit}</b></div>`).join('')}</div>`
const lines = (series, max, h = 126) => `<svg aria-hidden=true viewBox="0 0 440 ${h}">${series.map(([v, c]) => `<polyline fill="none" stroke="${c}" stroke-width="2.8" points="${v.map((y, i) => `${i * 440 / (v.length - 1)},${h - 6 - y / max * (h - 14)}`).join(' ')}"/>`).join('')}</svg>`
function columns(rows, d = 0) {
  const top = Math.max(...rows.map(r => r[1])), w = 440 / rows.length
  return `<svg aria-hidden=true viewBox="0 0 440 126">${rows.map(([k, v], i) => { const h = 74 * v / top, x = w * (i + .5); return `<rect x="${x - w * .32}" y="${106 - h}" width="${w * .64}" height="${h}" rx="2" fill="${i === rows.length - 1 ? '#85e1bf' : '#4b9e91'}"/><text x="${x}" y="${99 - h}" text-anchor="middle" fill="currentColor" font-size="13">${num(v, d)}</text><text x="${x}" y="122" text-anchor="middle" fill="currentColor" font-size="12">${k}</text>` }).join('')}</svg>`
}

/* ---------- Studies ---------- */
const range = (label, min, max, value, step = 1) => ({ label, min, max, value, step })
const pick = (label, options, value = 0) => ({ label, options, value })
const XLS = f => [f, 'Excel model'], CODE = ['Research_Code.zip', 'Code']

const STUDIES = [
  { id: 'portfolio', tag: 'Quantitative research · Python', title: 'Do optimal portfolios beat a simple split?', badge: 'New',
    desc: 'Over 88 years, the textbook optimiser expected a Sharpe ratio of 0.85 and got 0.49. Splitting the money equally got 0.57.',
    chart: () => columns([['Optimiser, expected', .85], ['Equal split', .57], ['Optimiser, delivered', .49]], 2), caption: 'Sharpe ratio · ten US industries, 1936 to 2024',
    files: [['Portfolio_Lab.pdf', 'Report'], CODE],
    learned: 'An optimiser treats past averages as facts, so it bets heavily on whatever got lucky. None of the four methods I tested reliably beat an equal split after I corrected for testing several at once.',
    method: 'Weights use only the ten years before each month, with no short selling and a 0.10% trading cost. I repeated the test on 49 industries and 12 funds. The tool here uses monthly fund returns from Yahoo Finance, five-year windows and no costs, so its figures differ from the report. In this short period the highest-Sharpe portfolio beat the equal split in 6 of 10 starting years. The long history is the better guide.',
    heading: 'Build a portfolio, then see what happened', custom: portfolioLab },

  { id: 'nvidia', tag: 'Equity research · Excel · Python', title: 'What the price of NVIDIA assumes', badge: 'Neutral',
    desc: 'After a 38% fall, is it cheap? I cap sales at what customers can afford and find $134 a share against a price of $141.',
    chart: () => columns([['Bear', 109], ['Bull', 166], ['Price', 141], ['Base', 134]]), caption: 'Value a share, US$ · December 21, 2026',
    files: [['NVDA_Research.pdf', 'Report'], XLS('NVDA_Research.xlsx'), CODE],
    learned: 'My October study found 23% upside. Most of it came from a beta I had assumed. When I measured beta, the upside fell to 6%. The report has a full page on what I got wrong.',
    method: 'Ten-year cash flow model starting from fiscal 2027 guidance without China. Hyperscale sales in fiscal 2031 equal NVIDIA’s share of what five buyers can pay from operating cash. Adjusted beta 1.83, WACC 13.2%, long-run growth 3.5%. Fines and export penalties are not included.',
    heading: 'Test the valuation', controls: [range('Yearly growth in customers’ cash (%)', 0, 35, 15), range('NVIDIA’s share of their spending (%)', 20, 45, 33), range('Change in operating margin (points)', -12, 5, -2.5, .5), range('Discount rate (%)', 10, 16, 13.15, .05)],
    run([g, s, m, w]) { const r = nvidia(g / 100, s / 100, m / 100, w === 13.15 ? NV.wacc : w / 100)
      return `<div class=big>$${num(r.price, 0)} a share</div>${signed(100 * (r.price / 141.44 - 1))}% against $141.44 on December 21, 2026${lines([[r.path, '#129574']], Math.max(...r.path))}<p>Sales go from $400bn in fiscal 2027 to $${Math.round(r.path[10]).toLocaleString()}bn in fiscal 2037. Hyperscale sales reach $${Math.round(r.ceiling)}bn in fiscal 2031.</p>` } },

  { id: 'mules', tag: 'Fraud analytics · Python', title: 'Finding money mule rings', badge: 'New',
    desc: 'Who is hiding a crime, and who just runs a savings club? A model that follows the money between accounts finds the rings, until criminals change their style.',
    chart: () => columns([['Simple rule', 19], ['Known styles', 82], ['New style', 39], ['After retraining', 87]]), caption: 'Reviews that find a mule, % · simulated networks',
    files: [['Mule_Rings.pdf', 'Report'], CODE],
    learned: 'My first simulation was too easy, and the model looked perfect. So did a public benchmark that one line of code could solve. The useful result came after I added innocent people who behave like mules.',
    method: 'All data is simulated. No real customers appear. The models trained on 8 networks and were tested once on 40 new ones, each with about 7,900 accounts. The simple rule and the retrained model are shown for comparison. Real-world accuracy would differ.',
    heading: 'Catch the rings', custom: muleMap },

  { id: 'momentum', tag: 'Quantitative research · Python · SQL', title: 'Does momentum survive the test?', badge: 'New',
    desc: 'I picked the best of 24 trading rules on data up to 2014, fixed it, and followed it for twelve years. It failed.',
    chart: () => columns([['Before 2015', .93], ['Equal weight, after', .67], ['After 2015', .40]], 2), caption: 'Sharpe ratio, after costs',
    files: [['Momentum_Backtest.pdf', 'Report'], CODE],
    learned: 'The rule that looked best early ranked 21st of 24 later. One standard check for overfitting passed it. I now trust a clean test period more than any statistic from the early sample.',
    method: '18 exchange-traded funds, monthly, 0.10% trading cost. Development 2006 to 2014, test January 2015 to November 2026. SQL builds the month-end returns. Automated tests confirm that future prices cannot change past positions.',
    heading: 'Try all 24 versions', controls: [pick('Look back', ['3 months', '6 months', '9 months', '12 months']), pick('Skip the latest month', ['No', 'Yes']), pick('Funds held', ['4', '6', '9'], 1)],
    run([a, b, c]) { const v = MOMENTUM[a * 6 + b * 3 + c], rank = 1 + MOMENTUM.filter(x => x[4] > v[4]).length, early = 1 + MOMENTUM.filter(x => x[3] > v[3]).length
      return `<div class=big>${num(v[3], 2)} before 2015, ${num(v[4], 2)} after</div>${bars([['Before 2015', v[3]], ['After 2015', v[4]], ['Equal weight', .67]], 1, '', 2)}<p>Sharpe ratios after costs. This version ranked ${early} of 24 in the early period and ${rank} of 24 in the test. Equal weight is shown for the test period.</p>` } },

  { id: 'td', tag: 'Equity research · Excel · PowerPoint', title: 'The price of a TD recovery', badge: 'Underweight',
    desc: 'Earnings may grow 9%. If TD trades like its peers a year from now, shareholders still earn less than they should require.',
    chart: () => columns([['Bear', 116.75], ['Bull', 181.34], ['Price', 154.41], ['Target', 158.52]]), caption: 'Twelve-month prices, C$ · December 17, 2026',
    files: [['TD_Memo.pdf', 'Memo'], XLS('TD_Model.xlsx'), ['TD_Pitch.pptx', 'PowerPoint'], ['TD_Pitch.pdf', 'Slides PDF']],
    learned: 'I first set the 14.5 multiple with one peer and a formula. Five peers average 14.52, and three other measures are lower. The rating depends on the multiple far more than on earnings.',
    method: 'Fiscal 2027 adjusted earnings of C$10.93 times 14.5, plus C$4.62 of dividends. More than two points below the 9.5% hurdle is Underweight. The rating holds across a normal range for the discount rate. It does not hold at today’s 15.4 multiple.',
    heading: 'Twelve-month return', controls: [range('Earnings growth (%)', -15, 25, 9, .5), range('P/E in one year', 10, 20, 14.5, .01)],
    run([g, m]) { const eps = 10.03 * (1 + g / 100), r = (eps * m + 4.62) / 154.41 - 1
      return `<div class=big>${num(100 * r)}% total return</div><p><b>${r < .075 ? 'Underweight' : r > .115 ? 'Overweight' : 'Neutral'}</b> · Neutral runs from 7.5% to 11.5%</p><p>Target C$${num(eps * m, 2)}. At this growth rate the shares need ${num((154.41 * 1.095 - 4.62) / eps, 2)} times earnings to return 9.5%.</p>` } },

  { id: 'ai', tag: 'Industry research · Python · PowerPoint', title: 'Who can fund the AI investment race?',
    desc: 'Amazon and Oracle spent $90bn more than they generated last year. Five firms have signed $1.28tn of leases that have not started.',
    chart: () => columns([['Alphabet', .7], ['Amazon', 1.0], ['Microsoft', 1.9], ['Meta', 2.7], ['Oracle', 5.1]], 1), caption: 'Leases not started, as a multiple of yearly operating cash',
    files: [['AI_Investment_Race.pdf', 'Report'], ['AI_Briefing.pptx', 'PowerPoint'], ['AI_Briefing.pdf', 'Slides PDF'], ['AI_Appendix.pdf', 'Appendix'], CODE],
    learned: 'Cash flow alone does not show who is in trouble. Adding cash, debt and signed leases separates Amazon, which can borrow easily, from Oracle, which cannot wait long.',
    method: 'Trailing four quarters to September 2026, or November 2026 for Oracle. Spending covers all property and equipment, including warehouses. Lease figures come from quarterly filings. An 18-row regression from the first version now sits in the appendix as an example of a test that fails.',
    heading: 'Funding stress test', controls: [pick('Company', Object.keys(BUYERS), 3), range('Change in operating cash (%)', -40, 50, 0), range('Change in spending (%)', -50, 100, 0)],
    run([i, a, b]) { const [name, [o, s, c]] = Object.entries(BUYERS)[i], x = o * (1 + a / 100), y = s * (1 + b / 100), gap = x - y
      return `<div class=big>US$${num(Math.abs(gap))}bn ${gap >= 0 ? 'left over' : 'short'} a year</div>${bars([['Operating cash', x], ['Spending', y]], Math.max(x, y), 'bn')}<p>${gap >= 0 ? `${name} covers its spending from operations.` : `${name}’s US$${num(c)}bn of cash and securities would cover this gap for ${num(c / -gap)} years.`}</p>` } },

  { id: 'rbc', tag: 'Equity research · Excel · Python', title: 'How long can RBC earn a premium?', badge: 'Neutral',
    desc: 'Three methods value RBC between C$237 and C$249, below the C$258 price. The gap is smaller than my doubt about the discount rate.',
    chart: () => columns([['Peer P/E', 237.15], ['Peer P/B', 249.17], ['Price', 257.67], ['Cash flow', 245.56]]), caption: 'Value a share, C$ · December 17, 2026',
    files: [['RBC_Valuation.pdf', 'Report'], XLS('RBC_Model.xlsx'), CODE],
    learned: 'A small change in beta moves the call from Overweight to Underweight. I now publish a rating only when it holds across that range. I also found that my first simulation leaned toward low values, and corrected it.',
    method: 'Ten-year model that holds back capital as loans grow and values the rest. Cost of equity 9.275%, long-run return on equity 16.5%, growth 3.5%. Peer values use the other five large Canadian banks.',
    heading: 'Value a share', controls: [range('Interest margin change (basis points)', -15, 15, 0), range('Credit losses (basis points of loans)', 20, 80, 36), range('Cost of equity (%)', 8, 12, 9.275, .025), range('Long-run return on equity (%)', 12, 20, 16.5, .1)],
    run([a, b, c, d]) { const p = rbc(a, b, c / 100, d / 100); return `<div class=big>C$${num(p, 2)} a share</div>${signed(100 * (p / 257.67 - 1))}% against C$257.67 on December 17, 2026` } },

  { id: 'smoking', tag: 'Public policy · Stata · Python', title: 'Did smoking bans change behaviour?',
    desc: 'Smoking fell in every province after its ban. Tobacco taxes rose too, which makes the credit hard to assign.',
    chart: () => columns(PROVINCES.map(p => [p[0], p[3] - p[6]]), 1), caption: 'Fall in smoking by province, points · in order of ban date',
    files: [['Canadian_Smoking_Bans.pdf', 'Report'], CODE],
    learned: 'The main estimate is a 1.07 point fall. A stricter test on the cleanest comparison gives a p-value of 0.095. The comparison provinces also raised tobacco taxes more, a fact my first version missed.',
    method: '781,303 survey responses, 623,549 in the main model, with province and survey effects. The model was estimated in Stata for the original study and not rerun for this version. The permutation test and the tax comparison are new.',
    heading: 'Compare provinces', controls: [pick('Province', PROVINCES.map(p => `${p[0]} · ${p[1]}`), 6), pick('Who counts as a smoker', ['Daily and occasional', 'Daily only'])],
    run([a, b]) { const p = PROVINCES[a]; return `<div class=big>${signed(p[6 + b] - p[3 + b], 2)} points</div>${bars([['Before', p[3 + b]], ['After', p[6 + b]]], 30, '%')}<p>${p[2].toLocaleString()} people before the ban and ${p[5].toLocaleString()} after. These are simple averages. They do not isolate the effect of the ban.</p>` } },

  { id: 'bonuses', note: true, tag: 'Labour economics · Stata · Python', title: 'Do bonuses shorten benefit use?',
    desc: 'A trial of 15,235 people tested cash bonuses for finding work quickly. The effect was too small to pay for itself.',
    chart: () => columns(OFFERS.map((o, i) => [['S2', 'S4', 'S6', 'L2', 'L4', 'L6'][i], 100 * o[2] / o[1]]), 1), caption: 'Share collecting a bonus, % · short and long windows',
    files: [['Reemployment_Bonuses.pdf', 'Report'], CODE],
    learned: 'Offers cut benefit use by 0.26 weeks, with an interval that includes zero. The trial could detect a change of about 0.6 weeks, so a large effect would have shown up.',
    method: 'Everyone offered a bonus is compared with 3,020 people who were not. Comparing only those who collected would mislead. Estimated in Stata for the original study and not rerun for this version.',
    heading: 'Would it pay for itself?', controls: [pick('Offer', OFFERS.map(o => o[0])), range('Average bonus paid ($)', 0, 900, 300, 5), range('Running cost per offer ($)', 0, 50, 0)],
    run([a, b, c]) { const o = OFFERS[a], net = b * 1777 / 12215 + c - 17.29
      return `<div class=big>$${num(Math.abs(net), 2)} net ${net >= 0 ? 'cost' : 'saving'} per offer</div><p>This uses the average across all offers: 14.5% collected, and benefits fell by $17.29. The interval on that saving runs from $92 saved to $58 lost.</p><p>In the offer you selected, ${num(100 * o[2] / o[1])}% collected. Early exit changed by ${signed(o[3], 2)} points, with an interval from ${num(o[4], 2)} to ${num(o[5], 2)}.</p>` } },

  { id: 'levels', tool: true, tag: 'Quantitative research · Python', title: 'Do chart levels hold?',
    desc: 'Traders watch support and resistance. I tested my terminal’s levels against random lines. The random lines did slightly better.',
    chart: () => columns([['Random level', 46.6], ['Chart level', 45.4]], 1), caption: 'Times a level held, % · 15 assets, ten years',
    files: [['Chart_Levels_Test.pdf', 'Report']],
    learned: 'A 45% hold rate sounds meaningful until you compare it with a random line. Every signal needs a control.',
    method: 'Levels use only the previous 250 days. A level holds if the price bounces by one average day’s range before breaking by the same amount. 95% interval for the gap: −2.6 to +0.1 points, resampling whole assets. Code is in the terminal’s GitHub repository.',
    heading: 'By type of level', controls: [pick('Level', ['Support', 'Demand', 'Resistance', 'Supply'])],
    run([i]) { const [z, r] = [[50.7, 50.5], [50.5, 52.8], [39.0, 41.5], [40.1, 40.0]][i]; return `<div class=big>${signed(z - r)} points</div>${bars([['Chart level', z], ['Random level', r]], 60, '%')}<p>A positive number means chart levels held more often than random ones.</p>` } },
]
const MAIN = STUDIES.filter(s => !s.note && !s.tool), NOTES = STUDIES.filter(s => s.note)

/* ---------- Pages ---------- */
function cards(tool = '') {
  $('#cards').innerHTML = MAIN.filter(s => !tool || s.tag.split(' · ').includes(tool)).map(s => `<a class=card href="#${s.id}"><div class="flex between tag">${s.tag}<span>${s.badge ? `<em class=badge>${s.badge}</em>` : '↗'}</span></div><h3>${s.title}</h3><p>${s.desc}</p>${s.chart()}<div class=tag>${s.caption}</div></a>`).join('')
}

function home() {
  main.innerHTML = `<div class=hero><svg aria-hidden=true class=wave viewBox="0 0 800 500" preserveAspectRatio="none">${Array.from({length:38},(_,i)=>`<path d="M 0 ${340+i*5} C 190 ${360-i*7} 380 ${5+i*13} 830 ${180-i*6}" fill="none" stroke="currentColor"/>`).join('')}</svg><div class=wrap><div><div class=eyebrow>MA Economics · University of Waterloo</div><h1>Khaled Barazi</h1><div class=intro>Economics & finance</div><p class=bio>I use financial models and econometrics to study what markets expect and how public policy changes people’s decisions.</p><div class="flex actions"><a class=cta href="#research">Explore research</a><a class=ghost href="#terminal">Explore terminal</a><a class=ghost href="Khaled_Barazi.pdf" download>Resume</a></div><div class=social><a href="https://github.com/KhaledBarazi" target="_blank" rel="noopener">GitHub ↗</a><a href="https://www.linkedin.com/in/khaled-barazi" target="_blank" rel="noopener">LinkedIn ↗</a></div><div class=available>Available for Spring 2027 co-op</div></div><img class=photo src="portrait.png" alt="Khaled Barazi"></div></div>
<section class=research id=research><div class=wrap><div class=eyebrow>Portfolio · 8 studies</div><div class="flex between"><h2>Research projects</h2><select aria-label="Filter by tool" id=filter><option value="">All tools</option><option>Excel</option><option>Python</option><option>SQL</option><option>Stata</option><option>PowerPoint</option></select></div><div class=grid id=cards></div>
<div class=notes><h3>Short note</h3>${NOTES.map(s => `<a href="#${s.id}"><b>${s.title}</b><span>${s.desc}</span></a>`).join('')}</div>
<div class=stats><div><b>88 years</b>Portfolio backtest</div><div><b>3 models</b>Live Excel valuations</div><div><b>781,303</b>Survey responses</div><div><b>40 networks</b>Held-out fraud tests</div></div></div></section>

<section id=terminal-preview class="term section"><div class="wrap grid2"><div><div class=eyebrow>Live tool</div><h2>Equity research terminal</h2><p>A web app written in Python. Search a company, fund or cryptocurrency and study it on one page with market data from Yahoo Finance.</p><ul><li>Price charts with support, resistance and trend lines</li><li>Key ratios with plain-language explanations</li><li>DCF, reverse DCF, Monte Carlo and peer comparison</li><li>Analyst forecasts checked against past outcomes</li><li>Risk measures, a strategy backtest and news</li></ul><p class=note>I test what the tool shows. Across 15 assets over ten years, its chart levels held 45.4% of the time and random levels held 46.6%. The levels describe the past. They do not predict. <a href="#levels" style="text-decoration:underline">Read the test</a></p><div class="flex actions"><a class=cta href="https://khaled-equity-terminal.streamlit.app/" target="_blank" rel="noopener">Open the terminal ↗</a><a class=ghost href="https://github.com/KhaledBarazi/equity-terminal" target="_blank" rel="noopener">View the code</a></div><small>Opens in a new tab. The free host may take a moment to wake, and market data can be delayed or unavailable.</small></div><a class=shot href="https://khaled-equity-terminal.streamlit.app/" target="_blank" rel="noopener"><img src="terminal.jpg" width="1400" height="937" loading="lazy" alt="The terminal showing Apple with key ratios and a price chart"></a></div></section>

<section id=experience class="wrap section two"><div><div class=eyebrow>Background</div><h2>Experience</h2></div><div>${[['Teaching Assistant · Business Finance','University of Waterloo','Sep 2026 – Present','I lead tutorials where students explain their calculations and interpret financial decisions.'],['Data Analyst Intern','York Region Educational Services','May 2026 – Aug 2026','I validated program records and built dashboards that helped staff compare outcomes.'],['Insurance Risk & Policy Analyst Intern','Great North SalesForce','May – Aug 2025','I compared carrier exclusions and premiums to identify gaps in client coverage.'],['Accounting Intern','HSK Tax and Accounting Services','May – Aug 2024','I reconciled accounts and traced budget variances to specific expenses.']].map(([a,b,d,p])=>`<div class=entry><small>${d}</small><br><b>${a}</b><div>${b}</div><p>${p}</p></div>`).join('')}</div></section>

<section id=about style="background:var(--paper)"><div class="wrap section two"><div><div class=eyebrow>About me</div><h2>From finance to economics</h2><p>My interest in markets led me from business finance to graduate economics. I like asking what assumptions a result depends on, then building tools that let someone else test them.</p></div><div><h3>Education</h3>${['University of Waterloo|MA Economics (Co-op) · Expected April 2028','Brock University|Honours BA Economics · 2026','Fanshawe College|Advanced Diploma, Business Finance · 2024'].map(a=>`<div class=entry><b>${a.split('|')[0]}</b><div>${a.split('|')[1]}</div></div>`).join('')}<h3>Certificate</h3><div class=entry><b>Data Analytics Certificate</b><div>Correlation One &middot; 2024</div></div></div></div></section>`
  cards(); $('#filter').onchange = e => cards(e.target.value)
}

/* The Terminal tab opens this page */
function terminal() {
  main.innerHTML = `<article class="wrap project term"><div class=eyebrow>Live tool · Python</div><h1>Equity research terminal</h1><p class=bio>Search a company, fund or cryptocurrency and study it on one page, with market data from Yahoo Finance.</p>
<div class="flex actions"><a class=cta href="https://khaled-equity-terminal.streamlit.app/" target="_blank" rel="noopener">Open the terminal ↗</a><a class=ghost href="https://github.com/KhaledBarazi/equity-terminal" target="_blank" rel="noopener">View the code</a></div>
<a class=shot href="https://khaled-equity-terminal.streamlit.app/" target="_blank" rel="noopener"><img src="terminal.jpg" width="1400" height="937" alt="The terminal showing Apple with key ratios and a price chart"></a>
<h3>What it does</h3><ul><li>Price charts with support, resistance and trend lines, from hourly to daily</li><li>Key ratios with plain-language explanations</li><li>DCF, reverse DCF, Monte Carlo and peer comparison</li><li>Analyst forecasts checked against past outcomes</li><li>Risk measures, a strategy backtest and news</li></ul>
<h3>Does it predict prices?</h3><p>No, and I tested it. Across 15 assets over ten years, its chart levels held 45.4% of the time and random levels held 46.6%. The levels describe the past.</p><p><a href="#levels">Read the test →</a></p>
<small>The terminal opens in a new tab. The free host may take a moment to wake, and market data can be delayed or unavailable. Not investment advice.</small></article>`
}

function project(s) {
  const next = STUDIES[(STUDIES.indexOf(s) + 1) % STUDIES.length]
  main.innerHTML = `<article class="wrap project"><a href="#${s.tool ? 'terminal' : 'research'}">← ${s.tool ? 'Terminal' : 'All research'}</a><div class=eyebrow>${s.tag}</div><h1>${s.title}</h1><p class=bio>${s.desc}</p>
<div class="flex actions">${s.files.map(([f, l], i) => `<a class=${i ? 'ghost' : 'cta'} download href="${f}">${l}</a>`).join('')}</div>
${s.custom ? `<div class=panel><h3>${s.heading}</h3><div id=tool></div></div>` : `<form class=panel><div class="flex between"><h3>${s.heading}</h3><button type=reset class=ghost>Reset</button></div><div class=controls>${s.controls.map(c => `<label>${c.label} ${c.options ? `<br><select>${c.options.map((o, j) => `<option value="${j}" ${j === c.value ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<strong></strong><input type=range min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">`}</label>`).join('')}</div><div id=result aria-live=polite></div></form>`}
<h3>What I learned</h3><p>${s.learned}</p><details><summary>Method and limits</summary><p>${s.method}</p>${/research|Equity/.test(s.tag) && s.id !== 'mules' ? '<small>Student work. Not investment advice.</small>' : ''}</details><p><a href="#${next.id}">Next: ${next.title} →</a></p></article>`
  if (s.custom) return s.custom($('#tool'))
  const update = () => {
    const values = [...main.querySelectorAll('form input, form select')].map(el => { if (el.type === 'range') el.previousElementSibling.textContent = el.value.replace('-', '−'); return +el.value })
    $('#result').innerHTML = s.run(values)
  }
  $('form').oninput = update; $('form').onreset = () => setTimeout(update); update()
}

/* ---------- Menu, theme, routing ---------- */
function menu(open) { $('nav').classList.toggle('open', open); $('.menu').setAttribute('aria-expanded', open) }
$('.menu').onclick = () => menu(!$('nav').classList.contains('open'))
$('nav').addEventListener('click', e => { if (e.target.closest('a')) menu(false) })
function theme(dark) { document.body.classList.toggle('dark', dark); $('.theme').textContent = dark ? '☀' : '☾'; try { localStorage.mode = dark ? 'dark' : 'light' } catch {} }
try { theme(localStorage.mode === 'dark') } catch {}
$('.theme').onclick = () => theme(!document.body.classList.contains('dark'))

function route() {
  const key = location.hash.slice(1), study = STUDIES.find(s => s.id === key)
  menu(false)
  if (study) project(study); else if (key === 'terminal') terminal(); else if (!$('#cards')) home()
  document.title = (study ? study.title : key === 'terminal' ? 'Terminal' : 'Economics & Finance') + ' | Khaled Barazi'
  document.querySelectorAll('nav .links a').forEach(a => a.toggleAttribute('aria-current', key === 'terminal' && a.hash === '#terminal'))
  const target = key && document.getElementById(key)
  target ? target.scrollIntoView() : scrollTo(0, 0)
}
window.onhashchange = route; route()
