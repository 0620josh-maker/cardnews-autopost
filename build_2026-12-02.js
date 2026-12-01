// 카드뉴스 2026-12-02 — "12월 분양 2만3,223가구, 작년보다 49%↑"
// node build_2026-12-02.js  → out/instagram_2026-12-02_{n}of5.png (1080x1350), out/threads_2026-12-02_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-02';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG illustrations ----------
const growSvg = (w = 760) => `
<svg viewBox="0 0 760 260" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="230" width="760" height="24" fill="${C.line}"/>
  <rect x="60" y="120" width="220" height="110" rx="14" fill="#B9C1D0"/>
  <text x="170" y="165" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">작년 12월</text>
  <text x="170" y="210" text-anchor="middle" font-size="44" font-weight="900" fill="#fff">15,625</text>
  <rect x="470" y="30" width="230" height="200" rx="14" fill="${C.red}"/>
  <text x="585" y="85" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">올해 12월 예정</text>
  <text x="585" y="140" text-anchor="middle" font-size="50" font-weight="900" fill="#fff">23,223</text>
  <text x="585" y="190" text-anchor="middle" font-size="34" font-weight="900" fill="#fff">+49%</text>
  <path d="M290 150 L440 100" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
  <path d="M452 96 L420 88 L426 122 Z" fill="${C.ink}"/>
</svg>`;

const icon = {
  apt: `<svg viewBox="0 0 64 64" width="72"><rect x="12" y="8" width="40" height="52" rx="3" fill="${C.ink}"/>${[0,1,2,3].map(r=>[0,1].map(c=>`<rect x="${20+c*16}" y="${16+r*10}" width="8" height="6" fill="#fff"/>`).join('')).join('')}</svg>`,
  pin: `<svg viewBox="0 0 64 64" width="72"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="64"><rect x="8" y="12" width="48" height="46" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M8 28 H56" stroke="${C.ink}" stroke-width="5"/><path d="M20 6 V18 M44 6 V18" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pct: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 44 L42 20" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="24" r="5" fill="${C.ink}"/><circle cx="41" cy="40" r="5" fill="${C.ink}"/></svg>`,
};

const fmt = n => n.toLocaleString('en-US');
function bars(items, max) {
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${(it.v / max) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${fmt(it.v)}</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  return [
  // 1 HOOK
  `<div class="badge">직방 집계 · 이투데이·헤럴드 11/30</div>
   <h1 class="hook">12월 분양<br>작년보다<br><span class="red">49%</span> 늘었다</h1>
   <div class="illo">${growSvg(Math.round(820*k))}</div>
   <div class="hook-sub"><b>12월 분양 예정</b>  <span class="red">23,223가구</span> (30개 단지)</div>`,

  // 2 TOTAL + GENERAL
  `<div class="kicker">12월 전국 아파트 분양 · 단위 가구</div>
   <h2>일반분양은<br><span class="red">16.4%</span> 늘어난다</h2>
   <div class="panel">
     <div class="grp">전체 분양 <span class="red">+48.6%</span></div>
     ${bars([
       { label: '작년 12월', v: 15625, color: '#8A93A6' },
       { label: '올해 12월', v: 23223, color: C.red },
     ], 23223)}
     <div class="grp">일반분양 <span class="red">+16.4%</span></div>
     ${bars([
       { label: '작년 12월', v: 12389, color: '#8A93A6' },
       { label: '올해 12월', v: 14422, color: C.ink },
     ], 23223)}
   </div>
   <p class="body">전체 물량 증가폭이 일반분양보다 커요.</p>`,

  // 3 REGION
  `<div class="kicker">12월 분양 예정 · 권역별</div>
   <h2>10가구 중<br><span class="red">6~7가구</span>는 수도권</h2>
   <div class="panel">
     ${bars([
       { label: '수도권', v: 15650, color: C.red },
       { label: '지방', v: 7573, color: C.ink },
     ], 15650)}
     <div class="note">수도권 비중 67.4%</div>
   </div>
   <div class="facts">
     <div class="fact">${icon.pin}<div><div class="f-t">지방 물량의 약 <span class="red">3분의 2</span></div><div class="f-s">전남광주통합특별시·부산에 집중</div></div></div>
     <div class="fact">${icon.apt}<div><div class="f-t">경기 일반분양 <span class="red">전국 1위</span></div><div class="f-s">시도별 일반분양 예정 물량 기준</div></div></div>
   </div>`,

  // 4 NOV PLAN VS ACTUAL
  `<div class="kicker">그런데 11월엔 계획대로 안 됐다</div>
   <h2>11월 실제 분양은<br>계획의 <span class="red">56%</span></h2>
   <div class="panel">
     ${bars([
       { label: '11월 계획', v: 44358, color: '#8A93A6' },
       { label: '11월 실제', v: 24859, color: C.red },
     ], 44358)}
     <div class="note">단위 가구 · 60개 단지 계획 → 41개 단지 분양</div>
   </div>
   <div class="trend">
     <div class="trend-h">일부 사업장 분양 일정이 <b>연기</b>됐어요.<br>12월 물량도 <b>예정</b> 기준이라 달라질 수 있어요.</div>
   </div>`,

  // 5 CHECK + CTA
  `<div class="kicker">12월 분양 주요 단지</div>
   <div class="checks">
     <div class="chk">${icon.apt}<div><b>디에이치반포124</b> 서초 · 일반분양 1,801가구</div></div>
     <div class="chk">${icon.doc}<div><b>북서울하늘채시그니프</b> 강북 · 1,242가구</div></div>
     <div class="chk">${icon.cal}<div><b>아이파크무등산스카이포레</b> 2,299가구</div></div>
   </div>
   <div class="cta">
     <div class="cta-q">12월 청약 도전하나요?</div>
     <div class="opts"><div class="opt">① 무조건 넣는다</div><div class="opt">② 단지 보고 결정</div><div class="opt">③ 지켜본다</div></div>
     <div class="cta-s">💬 번호로 댓글 남겨주세요</div>
   </div>
   <div class="src">출처: 직방(이투데이·헤럴드경제·아시아투데이 11/30 보도) · 분양 예정 물량 기준, 일정 변동 가능 · 투자 권유 아님</div>`,
  ];
}

function html(body, n, W, H, k) {
  const s = v => `${Math.round(v * k)}px`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:${W}px;height:${H}px;background:${C.bg};font-family:'Noto Sans CJK KR','Noto Sans KR',sans-serif;color:${C.ink};overflow:hidden}
  .frame{position:absolute;inset:0;padding:${s(72)} ${s(76)} ${s(64)};display:flex;flex-direction:column;gap:${s(26)}}
  .safe{flex:1;display:flex;flex-direction:column;gap:${s(26)};justify-content:center}
  .top{display:flex;justify-content:space-between;align-items:center;font-size:${s(26)};font-weight:700;color:${C.mute}}
  .brandline{display:flex;align-items:center;gap:12px}.brandline i{width:${s(14)};height:${s(14)};background:${C.red};border-radius:50%;display:block}
  .cnt{width:${s(64)};height:${s(64)};border-radius:50%;background:${C.ink};color:#fff;display:flex;align-items:center;justify-content:center;font-size:${s(24)}}
  .red{color:${C.red}} .ink{color:${C.ink}}
  .badge{align-self:flex-start;background:${C.ink};color:#fff;font-size:${s(30)};font-weight:700;padding:${s(12)} ${s(26)};border-radius:999px}
  .hook{font-size:${s(124)};line-height:1.12;font-weight:900;letter-spacing:-2px}
  .illo{display:flex;justify-content:center}
  .hook-sub{font-size:${s(36)};font-weight:700;background:#fff;border:3px solid ${C.ink};border-radius:${s(20)};padding:${s(20)} ${s(28)};text-align:center}
  .kicker{font-size:${s(32)};font-weight:700;color:${C.red}}
  h2{font-size:${s(84)};line-height:1.18;font-weight:900;letter-spacing:-1.5px}
  .panel{background:${C.card};border-radius:${s(28)};padding:${s(40)} ${s(36)};display:flex;flex-direction:column;gap:${s(30)};box-shadow:0 6px 0 ${C.line}}
  .bar-row{display:grid;grid-template-columns:${s(200)} 1fr ${s(170)};align-items:center;gap:${s(18)}}
  .bar-label{font-size:${s(34)};font-weight:700}
  .bar-track{height:${s(56)};background:${C.soft};border-radius:${s(12)};overflow:hidden}
  .bar-fill{height:100%;border-radius:${s(12)}}
  .bar-val{font-size:${s(46)};font-weight:900;text-align:right}
  .grp{font-size:${s(34)};font-weight:900}
  .note{font-size:${s(28)};color:${C.mute};text-align:right}
  .body{font-size:${s(40)};line-height:1.5;font-weight:500}
  .duo{flex-direction:row;justify-content:space-around;align-items:flex-end;padding-bottom:${s(30)}}
  .col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:${s(16)}}
  .vb-val.red{color:${C.red}} .vb-val.ink{color:${C.ink}}
  .col-h{font-size:${s(34)};font-weight:900}
  .vbars{display:flex;gap:${s(36)};align-items:flex-end}
  .vb{display:flex;flex-direction:column;align-items:center;gap:${s(10)}}
  .vb-bar{width:${s(110)};border-radius:${s(12)} ${s(12)} 0 0}
  .vb-val{font-size:${s(38)};font-weight:900;color:${C.mute}}
  .vb-y{font-size:${s(30)};font-weight:700;color:${C.mute}}
  .facts{display:flex;flex-direction:column;gap:${s(20)}}
  .fact{display:flex;align-items:center;gap:${s(26)};background:#fff;border-radius:${s(24)};padding:${s(24)} ${s(30)}}
  .fact svg{width:${s(72)};height:${s(72)};flex:none}
  .f-t{font-size:${s(42)};font-weight:900}
  .f-s{font-size:${s(30)};color:${C.mute};margin-top:4px}
  .trend{border:3px dashed ${C.ink};border-radius:${s(24)};padding:${s(24)} ${s(28)};display:flex;flex-direction:column;gap:${s(16)}}
  .trend-h{font-size:${s(34)}}
  .trend-row{display:flex;justify-content:space-between;align-items:center}
  .tr{text-align:center}.tr-v{font-size:${s(42)};font-weight:900}.tr-m{font-size:${s(28)};color:${C.mute}}
  .tr:last-child .tr-v{color:${C.red}}
  .tr-arrow{font-size:${s(48)};color:${C.mute}}
  .checks{display:flex;flex-direction:column;gap:${s(16)}}
  .chk{display:flex;align-items:center;gap:${s(22)};font-size:${s(38)};background:#fff;border-radius:${s(22)};padding:${s(18)} ${s(26)}}
  .chk svg{width:${s(60)};height:${s(60)};flex:none}
  .cta{background:${C.ink};color:#fff;border-radius:${s(30)};padding:${s(36)};display:flex;flex-direction:column;gap:${s(20)}}
  .cta-q{font-size:${s(64)};font-weight:900}
  .opts{display:flex;flex-direction:column;gap:${s(12)}}
  .opt{background:rgba(255,255,255,.12);border-radius:${s(16)};padding:${s(14)} ${s(24)};font-size:${s(40)};font-weight:700}
  .cta-s{font-size:${s(36)};font-weight:700;color:#FFD3D3}
  .src{font-size:${s(24)};color:${C.mute};line-height:1.4}
  </style></head><body><div class="frame">
    <div class="top"><div class="brandline"><i></i>오늘의 부동산 카드</div><div class="cnt">${n}/${N}</div></div>
    <div class="safe">${body}</div>
  </div></body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const sets = [
    { name: 'instagram', W: 1080, H: 1350, k: 1 },
    { name: 'threads', W: 1080, H: 1080, k: 0.78 },
  ];
  let problems = [];
  for (const set of sets) {
    const page = await browser.newPage({ viewport: { width: set.W, height: set.H }, deviceScaleFactor: 2 });
    const list = cards(set.k);
    for (let i = 0; i < list.length; i++) {
      await page.setContent(html(list[i], i + 1, set.W, set.H, set.k), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const of = await page.evaluate(() => {
        const safe = document.querySelector('.safe').getBoundingClientRect();
        const frame = document.querySelector('.frame');
        const bad = [];
        document.querySelectorAll('.safe *').forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.width && (r.bottom > window.innerHeight - 40 || r.right > window.innerWidth - 40 || r.top < 0)) bad.push(el.className || el.tagName);
        });
        const sh = document.querySelector('.safe');
        if (sh.scrollHeight > sh.clientHeight + 2) bad.push('safe-overflow:' + (sh.scrollHeight - sh.clientHeight));
        return bad;
      });
      if (of.length) problems.push(`${set.name} ${i + 1}: ${[...new Set(of)].join(',')}`);
      const buf = await page.screenshot();
      const file = path.join(OUT, `${set.name}_${DATE}_${i + 1}of${N}.png`);
      await sharp(buf).resize(set.W, set.H).png().toFile(file);
      await sharp(buf).resize(set.W, set.H).jpeg({ quality: 92 }).toFile(file.replace('.png', '.jpg'));
    }
    await page.close();
  }
  await browser.close();
  console.log(problems.length ? 'OVERFLOW:\n' + problems.join('\n') : 'overflowCount 0');
})();
