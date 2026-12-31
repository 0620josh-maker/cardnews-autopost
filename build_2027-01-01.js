// 카드뉴스 2027-01-01 — 1월 보금자리론 금리 동결(5.00~5.30%)
// node build.js  → out/instagram_2026-11-18_{n}of5.png (1080x1350), out/threads_2026-11-18_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2027-01-01';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG illustrations ----------
const stairs = (w = 760) => {
  const months = ['1월','2월','4월','5월','7월','11월'];
  return `<svg viewBox="0 0 760 300" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="262" width="760" height="10" fill="${C.line}"/>
  ${months.map((m,i)=>{const h=50+i*32, x=20+i*122, y=262-h, last=i===5;
    return `<rect x="${x}" y="${y}" width="104" height="${h}" rx="10" fill="${last?C.red:C.ink}"/>
    <text x="${x+52}" y="${y-12}" text-anchor="middle" font-size="30" font-weight="900" fill="${last?C.red:C.ink}">▲</text>
    <text x="${x+52}" y="294" text-anchor="middle" font-size="28" font-weight="700" fill="${C.mute}">${m}</text>`}).join('')}
</svg>`;};

const icon = {
  user: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="22" r="12" fill="${C.ink}"/><path d="M10 58 C10 42 54 42 54 58Z" fill="${C.ink}"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pct: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 44 L42 20" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="24" r="5" fill="${C.ink}"/><circle cx="41" cy="40" r="5" fill="${C.ink}"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="64"><rect x="8" y="12" width="48" height="46" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M8 26 H56" stroke="${C.ink}" stroke-width="5"/><path d="M20 6 V18 M44 6 V18" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/></svg>`,
  swap: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M18 26 H44 L38 20 M46 38 H20 L26 44" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function bars(items, max) {
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${(it.v / max) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v.toFixed(2)}%</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  return [
  // 1 HOOK
  `<div class="badge">한국주택금융공사 2027년 1월 금리 발표</div>
   <h1 class="hook">보금자리론,<br>올해 <span class="red">6번</span><br>올랐습니다</h1>
   <div class="illo">${stairs(Math.round(820*k))}</div>
   <div class="hook-sub"><b>1월 금리는 동결</b>  10년 <span class="red">5.00%</span> ~ 50년 <span class="red">5.30%</span></div>`,

  // 2 MATURITY BARS
  `<div class="kicker">2027년 1월 보금자리론 · 아낌e 기준</div>
   <h2>만기가 길수록<br><span class="red">금리도 높다</span></h2>
   <div class="panel">
     ${bars([
       { label: '10년', v: 5.00, color: C.ink },
       { label: '15년', v: 5.10, color: C.ink },
       { label: '20년', v: 5.15, color: C.ink },
       { label: '30년', v: 5.20, color: C.ink },
       { label: '40년', v: 5.25, color: C.ink },
       { label: '50년', v: 5.30, color: C.red },
     ], 5.5)}
     <div class="note">고정금리 · 분할상환 · 일반(우대 미적용)</div>
   </div>
   <p class="body">10년과 50년 금리 차이는 <b>0.30%p</b>예요.</p>`,

  // 3 PREFERENTIAL
  `<div class="kicker">우대금리 적용 여부에 따라</div>
   <h2>최대 <span class="red">1.0%p</span><br>차이가 납니다</h2>
   <div class="panel duo2">
     <div class="cmp"><div class="cmp-h">일반</div><div class="cmp-v">5.00 ~ 5.30%</div><div class="cmp-s">10년 ~ 50년</div></div>
     <div class="cmp-arrow">›</div>
     <div class="cmp"><div class="cmp-h red">우대 적용 시</div><div class="cmp-v red">4.00 ~ 4.30%</div><div class="cmp-s">10년 ~ 50년</div></div>
   </div>
   <div class="facts">
     <div class="fact">${icon.user}<div><div class="f-t">우대 대상 예시</div><div class="f-s">저소득 청년 · 신혼가구 · 사회적 배려층 · 전세사기 피해자</div></div></div>
     <div class="fact">${icon.pct}<div><div class="f-t">전자처리 안 하면 <span class="red">+0.1%p</span></div><div class="f-s">u·t 방식은 10년 5.10% ~ 50년 5.40%</div></div></div>
   </div>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두세요 · 보금자리론 체크리스트</div>
   <h2>신청 전<br>이것부터 확인</h2>
   <div class="checks">
     <div class="chk">${icon.user}<div><b>우대 대상인지</b> 소득·연령·가구 형태 조건</div></div>
     <div class="chk">${icon.cal}<div><b>실행 시점</b> 금리는 월별로 공시</div></div>
     <div class="chk">${icon.swap}<div><b>만기별 금리·총이자</b> 비교</div></div>
     <div class="chk">${icon.doc}<div><b>신청 방식</b> 전자처리 여부와 가산금리</div></div>
     <div class="chk">${icon.pct}<div><b>대출 요건</b> 한도·주택가격·소득 기준</div></div>
   </div>`,

  // 5 SUMMARY
  `<div class="kicker">한 줄 정리</div>
   <div class="cta">
     <div class="cta-q">1월 금리는 동결,<br>내 조건에 맞는 금리는<br>직접 확인하세요</div>
     <div class="cta-s">금리는 매달 공시되고, 우대 여부·만기·신청 방식에 따라 달라져요.</div>
   </div>
   <div class="src">출처: 한국주택금융공사 발표(12/28) 보도 — 공감신문·뉴데일리·SBS Biz·헤럴드경제 · 아낌e-보금자리론 기준, 한도·요건은 공사 공시 확인 · 일반 정보이며 투자 권유 아님</div>`,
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
  .bar-row{display:grid;grid-template-columns:${s(230)} 1fr ${s(150)};align-items:center;gap:${s(18)}}
  .bar-label{font-size:${s(34)};font-weight:700}
  .bar-track{height:${s(56)};background:${C.soft};border-radius:${s(12)};overflow:hidden}
  .bar-fill{height:100%;border-radius:${s(12)}}
  .bar-val{font-size:${s(46)};font-weight:900;text-align:right}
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
  .duo2{flex-direction:row;align-items:center;justify-content:space-around}
  .cmp{text-align:center;display:flex;flex-direction:column;gap:6px}
  .cmp-h{font-size:${s(34)};font-weight:900}.cmp-v{font-size:${s(52)};font-weight:900}.cmp-s{font-size:${s(26)};color:${C.mute}}
  .cmp-arrow{font-size:${s(64)};color:${C.mute}}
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
