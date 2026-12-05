// 카드뉴스 2026-12-06 — 서울은 꺾였는데 경기는? 경기 아파트 주간 +0.15%, 군포·수원 권선 급등
// node build.js  → out/instagram_2026-12-06_{n}of5.png (1080x1350), out/threads_2026-12-06_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-06';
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

// 서울 vs 경기 주간 변동률 (기준선 0, 스케일 1% = 2400px)
const diverge = (w) => `
<svg viewBox="0 0 760 190" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <line x1="300" y1="20" x2="300" y2="170" stroke="${C.ink}" stroke-width="4" stroke-dasharray="8 6"/>
  <text x="262" y="66" text-anchor="end" font-size="34" font-weight="700" fill="${C.ink}">서울</text>
  <rect x="284" y="34" width="16" height="40" fill="${C.ink}"/>
  <text x="318" y="68" font-size="34" font-weight="900" fill="${C.ink}">-0.01%</text>
  <text x="262" y="134" text-anchor="end" font-size="34" font-weight="700" fill="${C.red}">경기</text>
  <rect x="300" y="100" width="260" height="40" rx="6" fill="${C.red}"/>
  <text x="576" y="134" font-size="34" font-weight="900" fill="${C.red}">+0.15%</text>
</svg>`;

function pctRows(items) {
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}<small>${it.sub}</small></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, Math.abs(it.v) / 0.2 * 100)}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v > 0 ? '+' : ''}${it.v.toFixed(2)}%</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  return [
  // 1 HOOK
  `<div class="badge">한국부동산원 · 11월 5주(11/30 기준)</div>
   <h1 class="hook" style="font-size:${Math.round(108*k)}px">서울 집값은<br>꺾였는데<br><span class="red">경기는?</span></h1>
   <div class="illo">${diverge(Math.round(820*k))}</div>
   <div class="hook-sub"><b>경기 아파트 주간 <span class="red">+0.15%</span></b><br>서울은 -0.01%로 엇갈렸어요</div>`,

  // 2 BARS
  `<div class="kicker">한국부동산원 · 주간 아파트 매매가격 변동률</div>
   <h2>경기 <span class="red">+0.15%</span>,<br>서울은 -0.01%</h2>
   <div class="panel">
     ${pctRows([
       { label: '경기도', sub: '전주 +0.17%', v: 0.15, color: C.red },
       { label: '서울', sub: '이번 주', v: -0.01, color: C.ink },
       { label: '인천', sub: '이번 주', v: -0.02, color: '#8A93A6' },
     ])}
     <div class="note">11월 다섯째 주(11/30 기준) 주간동향</div>
   </div>
   <p class="body">서울은 내렸고 경기는<br><b>오름세를 이어갔어요.</b></p>`,

  // 3 REGIONS
  `<div class="kicker">경기 안에서도 지역별로 달라요</div>
   <h2>수원 권선·안양 동안<br><span class="red">오름폭이 커졌어요</span></h2>
   <div class="panel wk">
     <div class="wk-h">상승폭 확대 (전주 → 이번 주)</div>
     <div class="wk-r"><span>확대</span><b class="red">용인 기흥 0.52→0.61% · 안양 동안 0.35→0.55%</b></div>
     <div class="wk-r"><span>확대</span><b class="red">수원 권선 0.28→0.48% · 의왕 0.17→0.38%</b></div>
     <div class="wk-r"><span>유지</span><b class="red">군포 +0.48% (최근 6주 매주 0.5% 안팎)</b></div>
   </div>
   <div class="panel wk">
     <div class="wk-h">상승폭 둔화</div>
     <div class="wk-r"><span>둔화</span><b class="ink">수원 영통 0.27% · 용인 수지 0.27% · 화성 동탄 0.38%</b></div>
   </div>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두세요</div>
   <h2>그래서 매수 예정자는<br><span class="red">무엇을 확인할까?</span></h2>
   <div class="checks">
     <div class="chk">${icon.pin}<div><b>볼 단지의 최근 실거래</b>와 호가 차이</div></div>
     <div class="chk">${icon.chart}<div><b>오르는 지역</b>은 거래 건수·매물 흐름도 함께</div></div>
     <div class="chk">${icon.bank}<div><b>대출 한도·금리</b> 미리 확인, 잔금일 자금계획</div></div>
     <div class="chk">${icon.doc}<div><b>계약 전</b> 등기부등본·특약 사항 점검</div></div>
   </div>`,

  // 5 CTA
  `<div class="kicker">내 상황에 맞게 확인하고 싶다면?</div>
   <div class="sum">
     <div>① 경기 아파트 주간 <b class="red">+0.15%</b> (전주 0.17%)</div>
     <div>② 용인 기흥 <b class="red">+0.61%</b> · 안양 동안 <b class="red">+0.55%</b></div>
     <div>③ 서울 <b class="ink">-0.01%</b> · 인천 <b class="ink">-0.02%</b></div>
   </div>
   <div class="cta">
     <div class="cta-q">상담 신청하세요</div>
     <div class="cta-big">→ 프로필 링크(네이버폼)</div>
     <div class="cta-s">공인중개사가 직접 상담해드려요</div>
   </div>
   <div class="src">출처: 매일경제 12/5 보도(한국부동산원 11월 다섯째 주 주간아파트가격동향, 11/30 기준) · 주간 수치는 이후 변동·수정될 수 있음 · 투자 권유 아님</div>`,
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
