// Fit test for the Trial Game screen (the only screen you play on).
// Builds a normal early game (2 opponents) and a crowded late game (8 opponents with long names,
// round 9, big scores, big turn total, hundreds of rolls in the dice stats) and checks, at
// 393x659 (iPhone, WebKit), 320x568, 659x393 (sideways), 1280x800 and 1440x900:
//   - the round, every player's score, the turn total and the Roll/Bank buttons are all on screen
//     at once (no page scrolling needed to decide)
//   - those numbers are >= 12 px; names are not cut off; buttons >= 36 px tall
//   - no sideways page scroll, no console errors
// Usage: node tests/fit-ui.mjs [baseUrl] [shotDir]   (serve the repo folder first)
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
const require = createRequire(join(homedir(), '.claude', 'tools', 'package.json'));
const { webkit, devices } = require('playwright');

const base = process.argv[2] || 'http://127.0.0.1:8905/';
const shotDir = process.argv[3] || '';
if (shotDir) mkdirSync(shotDir, { recursive: true });

const SIZES = [
  { name: 'iphone-393x659', w: 393, h: 659, mobile: true },
  { name: 'small-320x568', w: 320, h: 568, mobile: true },
  { name: 'sideways-659x393', w: 659, h: 393, mobile: true },
  { name: 'laptop-1280x800', w: 1280, h: 800 },
  { name: 'laptop-1440x900', w: 1440, h: 900 },
];

const sp = (name, i) => ({
  id: i, name, maxPop: 40 + i, milestone: 10 * i, color: `hsl(${(i * 137.5) % 360}, 70%, 50%)`,
  weights: { placement: 0.25, rollCount: 0.25, double: 0.25, total: 0.25 }, threshold: 50,
  genome: { weights: { placement: 0.25, rollCount: 0.25, double: 0.25, total: 0.25 }, threshold: 50, species: name, speciesId: i, generation: 1 },
});
const LONG = ['Species_10427', 'Species_20893', 'Species_31588', 'Species_47002', 'Species_58316', 'Species_69941', 'Species_70125', 'Species_88870'];
const STATES = {
  normal: { species: ['Origin', 'Species_3'].map(sp), setup: null },
  crowded: {
    species: LONG.map(sp),
    setup: () => {
      trialGame.round = 9;
      trialGame.turnTotal = 1234;
      trialGame.rollCount = 14;
      trialGame.lastRoll = '6, 6 (DOUBLE!)';
      const big = [2480, 3115, 1990, 4062, 2777, 3501, 1208, 2950, 3333];
      trialGame.players.forEach((p, i) => { trialGame.scores[p.id] = big[i]; trialGame.roundStartScores[p.id] = big[i]; });
      trialGame.banked = new Set(['ai_1', 'ai_4']);
      for (let k = 0; k < 600; k++) { const a = 1 + (k % 6), b = 1 + ((k * 5) % 6); trackDiceRoll(a, b); }
      updateTrialDisplay();
    },
  },
};

const browser = await webkit.launch({ headless: true });
let fails = 0;
try {
  for (const size of SIZES) {
    for (const [stateName, st] of Object.entries(STATES)) {
      const ctx = await browser.newContext(size.mobile
        ? { ...devices['iPhone 15'], viewport: { width: size.w, height: size.h }, screen: { width: size.w, height: size.h } }
        : { viewport: { width: size.w, height: size.h } });
      await ctx.addInitScript((data) => { try { localStorage.setItem('bankSpecies', data); } catch {} }, JSON.stringify(st.species));
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e.message)));
      await page.goto(base, { waitUntil: 'load' });
      await page.click('.tab:nth-child(3)');
      for (const name of st.species.map((s) => s.name)) await page.click(`#trial-species-list button:has-text("${name}")`);
      await page.click('#trial-start-btn');
      if (st.setup) await page.evaluate(st.setup);
      await page.waitForTimeout(150);
      const m = await page.evaluate(() => {
        const vw = innerWidth, vh = innerHeight;
        const box = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height }; };
        const inView = (el) => { const r = box(el); return r.top >= -0.5 && r.bottom <= vh + 0.5 && r.left >= -0.5 && r.right <= vw + 0.5; };
        const fs = (el) => parseFloat(getComputedStyle(el).fontSize);
        const out = { problems: [], overflowX: document.documentElement.scrollWidth - vw };
        const need = [
          ['round', document.getElementById('trial-round')],
          ['turn total', document.getElementById('trial-turn-total')],
          ['Roll button', document.querySelector('#trial-playing button')],
          ['Bank button', document.getElementById('trial-bank-btn')],
          ...[...document.querySelectorAll('#trial-scoreboard .score, #trial-scoreboard > div > p:first-of-type')].map((el, i) => ['score ' + i, el]),
        ];
        if (!document.querySelector('#trial-scoreboard .score, #trial-scoreboard > div > p:first-of-type')) out.problems.push('scoreboard scores not found (.score)');
        for (const [n, el] of need) {
          if (!el) { out.problems.push(n + ' missing'); continue; }
          if (!inView(el)) out.problems.push(`${n} off screen (top ${Math.round(box(el).top)}, bottom ${Math.round(box(el).bottom)}, vh ${vh})`);
          if (fs(el) < 12) out.problems.push(`${n} font ${fs(el)}px < 12`);
        }
        for (const el of document.querySelectorAll('#trial-scoreboard .pname, #trial-scoreboard h3')) {
          if (el.scrollWidth > el.clientWidth + 1) out.problems.push(`name "${el.textContent}" cut off`);
          if (fs(el) < 10) out.problems.push(`name font ${fs(el)}px < 10`);
          if (el.getBoundingClientRect().height > fs(el) * 2) out.problems.push(`name "${el.textContent}" wraps onto 2 lines`);
        }
        for (const el of [document.querySelector('#trial-playing button'), document.getElementById('trial-bank-btn'), document.querySelector('#trial-game .card button, #trial-game button')]) {
          if (el && box(el).h < 36) out.problems.push(`button "${el.textContent.trim()}" only ${Math.round(box(el).h)}px tall`);
        }
        if (out.overflowX > 0) out.problems.push(`sideways scroll ${out.overflowX}px`);
        out.rows = [...document.querySelectorAll('#trial-scoreboard > *')].reduce((s, el) => s.add(Math.round(el.getBoundingClientRect().top)), new Set()).size;
        out.bankBottom = Math.round(box(document.getElementById('trial-bank-btn')).bottom);
        return out;
      });
      if (errors.length) m.problems.push('console errors: ' + errors.join(' | '));
      if (shotDir) await page.screenshot({ path: join(shotDir, `${stateName}-${size.name}.png`) });
      const ok = m.problems.length === 0;
      if (!ok) fails++;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${stateName} ${size.name}: score rows ${m.rows}, Bank bottom ${m.bankBottom}/${size.h}${ok ? '' : '\n   - ' + m.problems.join('\n   - ')}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
