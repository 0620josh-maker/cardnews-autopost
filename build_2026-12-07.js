// 카드뉴스 2026-12-07 — 5년 전 받은 대출, 이제 월 15만원 더? 주담대 연체 1.8조
// node build.js  → out/instagram_2026-12-07_{n}of5.png (1080x1350), out/threads_2026-12-07_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-07';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG / helpers ----------
const icon = {
  chart: `<svg viewBox="0 0 64 64" width="72"><path d="M8 52 H58" stroke="${C.ink}" stroke-width="5"/><rect x="14" y="30" width="10" height="20" fill="${C.ink}"/><rect x="29" y="18" width="10" height="32" fill="${C.red}"/><rect x="44" y="36" width="10" height="14" fill="${C.ink}"/></svg>`,
  bank: `<svg viewBox="0 0 64 64" width="64"><path d="M6 24 L32 8 L58 24 Z" fill="${C.ink}"/><path d="M14 28 V50 M26 28 V50 M38 28 V50 M50 28 V50" stroke="${C.ink}" stroke-width="6"/><rect x="6" y="52" width="52" height="6" fill="${C.ink}"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pin: `<svg viewBox="0 0 64 64" width="64"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
  swap: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M18 26 H44 L38 20 M46 38 H20 L26 44" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

// 월 원리금 48만 -> 63만 (기사 속 사례)
const payUp = (w) => `
<svg viewBox="0 -20 760 220" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="40" y="90" width="200" height="90" rx="8" fill="#8A93A6"/>
  <text x="140" y="70" text-anchor="middle" font-size="34" font-weight="700" fill="${C.mute}">48만원</text>
  <text x="140" y="148" text-anchor="middle" font-size="30" font-weight="700" fill="#fff">금리 2.66%</text>
  <path d="M270 135 H340 L322 115 M340 135 L322 155" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="380" y="30" width="200" height="150" rx="8" fill="${C.red}"/>
  <text x="480" y="22" text-anchor="middle" font-size="34" font-weight="900" fill="${C.red}">63만원</text>
  <text x="480" y="112" text-anchor="middle" font-size="30" font-weight="700" fill="#fff">금리 4.93%</text>
  <text x="480" y="152" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">월 +15만원</text>
</svg>`;

const payRows = [
  { label: '금리 2.66%', sub: '5년 전 대출 당시', v: 48, color: '#8A93A6' },
  { label: '금리 4.93%', sub: '금리 상승 후', v: 63, color: C.red },
].map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}<small>${it.sub}</small></div>
      <div class="bar-track"><div class="bar-fill" style="width:${it.v / 70 * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v}만</div>
    </div>`).join('');

// ---------- cards ----------
function cards(k) {
  return [
  // 1 HOOK
  `<div class="badge">서울신문 12/7 · 기사 속 사례</div>
   <h1 class="hook" style="font-size:${Math.round(100*k)}px">5년 전 받은 대출,<br>이제 월 <span class="red">15만원</span><br>더 냅니다</h1>
   <div class="illo">${payUp(Math.round(820*k))}</div>
   <div class="hook-sub"><b>대출금 1억 2,000만원</b><br>월 원리금 48만 → <span class="red">63만원</span></div>`,

  // 2 CASE BARS
  `<div class="kicker">서울신문 12/7 · 서울 서남권 빌라 대출 사례</div>
   <h2>금리 2.66% → 4.93%<br>월 원리금 <span class="red">+15만원</span></h2>
   <div class="panel">
     ${payRows}
     <div class="note">대출금 1억 2,000만원 · 월 원리금(원금+이자)</div>
   </div>
   <p class="body">기사에 소개된 <b>개인 사례</b>예요.<br>대출 조건에 따라 달라져요.</p>`,

  // 3 STATS
  `<div class="kicker">5대 은행 자료 · 9월 말 기준</div>
   <h2>주담대 연체,<br><span class="red">계속 늘고 있어요</span></h2>
   <div class="facts">
     <div class="fact"><div><div class="f-t red">1조 8,217억원</div><div class="f-s">5대 은행 주담대 연체 잔액 (한 달 이상 연체)</div></div></div>
     <div class="fact"><div><div class="f-t red">+9.2%</div><div class="f-s">1년 전보다 증가</div></div></div>
     <div class="fact"><div><div class="f-t">2만 5,734건</div><div class="f-s">올해 1~11월 집합건물 임의경매 매각 (전년 동기 +14.1%)</div></div></div>
   </div>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두세요</div>
   <h2>그래서 매수 예정자는<br><span class="red">무엇을 확인할까?</span></h2>
   <div class="checks">
     <div class="chk">${icon.bank}<div><b>금리 방식</b>(변동·혼합·고정)과 재산정 시점</div></div>
     <div class="chk">${icon.chart}<div><b>금리가 오르면</b> 월 상환액이 얼마나 늘지 계산</div></div>
     <div class="chk">${icon.swap}<div><b>한도보다 상환 여유</b>: 월 소득 대비 원리금 부담</div></div>
     <div class="chk">${icon.pin}<div><b>잔금일까지</b> 자금계획과 비상자금</div></div>
   </div>`,

  // 5 CTA
  `<div class="kicker">내 상황에 맞게 확인하고 싶다면?</div>
   <div class="sum">
     <div>① 5대 은행 주담대 연체 <b class="red">1조 8,217억원</b></div>
     <div>② 1년 전보다 <b class="red">+9.2%</b> (9월 말)</div>
     <div>③ 사례: 월 원리금 <b class="ink">48만 → 63만원</b></div>
   </div>
   <div class="cta">
     <div class="cta-q">상담 신청하세요</div>
     <div class="cta-big">→ 프로필 링크(네이버폼)</div>
     <div class="cta-s">공인중개사가 직접 상담해드려요</div>
   </div>
   <div class="src">출처: 서울신문 12/7 보도(5대 은행 자료, 9월 말 기준) · 사례는 개인 사례로 모든 대출에 해당하지 않음 · 투자 권유 아님</div>`,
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
  .bar-label small{display:block;font-size:${s(24)};font-weight:500;color:${C.mute}}
  .bar-track{position:relative}
  .mid{position:absolute;left:50%;top:-6px;bottom:-6px;border-left:4px dashed ${C.ink}}
  .duo2{display:flex;gap:${s(24)}}
  .tile{flex:1;background:#fff;border-radius:${s(26)};padding:${s(28)};text-align:center;box-shadow:0 6px 0 ${C.line}}
  .t-n{font-size:${s(38)};font-weight:700;color:${C.mute}}
  .t-v{font-size:${s(84)};font-weight:900;letter-spacing:-2px}
  .wk{gap:${s(18)};padding:${s(30)} ${s(30)}}
  .wk-h{font-size:${s(30)};font-weight:700;color:${C.mute}}
  .wk-r{display:flex;gap:${s(18)};align-items:center;font-size:${s(30)}}
  .wk-r span{background:${C.ink};color:#fff;border-radius:999px;padding:${s(4)} ${s(18)};font-size:${s(26)};font-weight:700;flex:none}
  .note2{font-size:${s(28)};line-height:1.5;color:${C.mute}}
  .sum{display:flex;flex-direction:column;gap:${s(12)};font-size:${s(38)};background:#fff;border-radius:${s(24)};padding:${s(28)} ${s(30)}}
  .cta-big{font-size:${s(56)};font-weight:900;color:#FFD3D3}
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
