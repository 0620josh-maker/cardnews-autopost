// 카드뉴스 2026-12-05 — 서울 매수우위지수 46.9, 1년 9개월 만에 50선 하회
// node build.js  → out/instagram_2026-12-05_{n}of5.png (1080x1350), out/threads_2026-12-05_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-05';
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

// 매수우위지수 게이지 (0~200, 기준 100)
const gauge = (w, v = 46.9) => `
<svg viewBox="0 0 760 170" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="20" y="70" width="720" height="44" rx="10" fill="${C.soft}"/>
  <rect x="20" y="70" width="${720 * v / 200}" height="44" rx="10" fill="${C.red}"/>
  <line x1="380" y1="52" x2="380" y2="132" stroke="${C.ink}" stroke-width="5" stroke-dasharray="9 7"/>
  <text x="380" y="40" text-anchor="middle" font-size="28" font-weight="700" fill="${C.ink}">기준 100</text>
  <text x="20" y="160" font-size="26" fill="${C.mute}">0</text>
  <text x="740" y="160" text-anchor="end" font-size="26" fill="${C.mute}">200</text>
  <text x="${20 + 720 * v / 200}" y="40" text-anchor="middle" font-size="32" font-weight="900" fill="${C.red}">${v}</text>
</svg>`;

function idxBars(items) {
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}<small>${it.sub}</small></div>
      <div class="bar-track"><div class="mid"></div><div class="bar-fill" style="width:${(it.v / 200) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v.toFixed(1)}</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  return [
  // 1 HOOK
  `<div class="badge">KB부동산 주간 통계 · 12/5 보도</div>
   <h1 class="hook">서울 집,<br>사려는 사람이<br><span class="red">확 줄었다?</span></h1>
   <div class="illo">${gauge(Math.round(820*k))}</div>
   <div class="hook-sub"><b>서울 매수우위지수 <span class="red">46.9</span></b><br>1년 9개월 만에 50 아래로</div>`,

  // 2 INDEX BARS
  `<div class="kicker">KB부동산 매수우위지수 · 이번 주</div>
   <h2>서울 <span class="red">46.9</span>,<br>전주보다 4.2p↓</h2>
   <div class="panel">
     ${idxBars([
       { label: '서울 전체', sub: '전주 대비 -4.2p', v: 46.9, color: C.red },
       { label: '강북 14개구', sub: '전주 대비 -5.7p', v: 52.3, color: C.ink },
       { label: '강남 11개구', sub: '전주 대비 -2.9p', v: 42.2, color: '#8A93A6' },
     ])}
     <div class="note">지수 0~200 · 100 미만이면 매도자가 매수자보다 많다는 뜻</div>
   </div>
   <p class="body">지난해 2월 둘째 주(44.2) 이후<br><b>1년 9개월 만에</b> 50선을 밑돌았어요.</p>`,

  // 3 SPLIT
  `<div class="kicker">한국부동산원 · 올해 누적 아파트 매매가격</div>
   <h2>같은 서울인데<br><span class="red">21.62%p</span> 차이</h2>
   <div class="duo2">
     <div class="tile"><div class="t-n">성북구</div><div class="t-v red">+18.38%</div></div>
     <div class="tile"><div class="t-n">강남구</div><div class="t-v ink">-3.24%</div></div>
   </div>
   <div class="panel wk">
     <div class="wk-h">이번 주(11/30 기준) 주간 변동률</div>
     <div class="wk-r"><span>하락</span><b class="ink">송파 -0.57% · 강남 -0.35% · 서초 -0.28%</b></div>
     <div class="wk-r"><span>상승</span><b class="red">노원 +0.21% · 성북 +0.20% · 중랑 +0.20%</b></div>
   </div>
   <p class="note2">서울 전체는 기관별로 엇갈려요: 부동산원 -0.01%, KB +0.09%<br>경기(KB)는 +0.12%로 전주(0.15%)보다 상승폭 축소</p>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두세요</div>
   <h2>그래서 매수 예정자는<br><span class="red">무엇을 확인할까?</span></h2>
   <div class="checks">
     <div class="chk">${icon.pin}<div><b>내가 볼 지역·단지</b>의 최근 실거래와 호가 흐름</div></div>
     <div class="chk">${icon.swap}<div><b>호가 vs 실거래</b> 차이, 매물이 나온 사정</div></div>
     <div class="chk">${icon.bank}<div><b>대출 한도·금리</b> 은행에 미리 확인, 잔금일 자금계획</div></div>
     <div class="chk">${icon.doc}<div><b>계약 전</b> 등기부등본·특약 사항 점검</div></div>
   </div>`,

  // 5 CTA
  `<div class="kicker">내 상황에 맞게 확인하고 싶다면?</div>
   <div class="sum">
     <div>① 서울 매수우위지수 <b class="red">46.9</b> (KB)</div>
     <div>② 성북 <b class="red">+18.38%</b> vs 강남 <b class="ink">-3.24%</b> (올해 누적)</div>
     <div>③ 서울 주간 부동산원 -0.01% · KB +0.09%</div>
   </div>
   <div class="cta">
     <div class="cta-q">상담 신청하세요</div>
     <div class="cta-big">→ 프로필 링크(네이버폼)</div>
     <div class="cta-s">공인중개사가 직접 상담해드려요</div>
   </div>
   <div class="src">출처: 아주경제 12/5 보도(한국부동산원 11월 다섯째 주 주간동향·KB부동산 주간통계) · 지수·변동률은 조사기관·기준일에 따라 다를 수 있음 · 투자 권유 아님</div>`,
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
