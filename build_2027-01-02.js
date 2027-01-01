// 카드뉴스 2027-01-02 — 1월 전국 아파트 분양 예정 1만5878가구(직방 집계)
// node build.js  → out/instagram_2027-01-02_{n}of5.png (1080x1350), out/threads_2027-01-02_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2027-01-02';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG illustrations ----------
const twoBars = (w = 760) => `
<svg viewBox="0 0 760 300" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="262" width="760" height="10" fill="${C.line}"/>
  <rect x="120" y="${262-146}" width="200" height="146" rx="10" fill="#B9C1D0"/>
  <text x="220" y="${262-146-14}" text-anchor="middle" font-size="32" font-weight="900" fill="${C.mute}">9,152</text>
  <text x="220" y="294" text-anchor="middle" font-size="28" font-weight="700" fill="${C.mute}">2026년 1월</text>
  <rect x="440" y="${262-254}" width="200" height="254" rx="10" fill="${C.red}"/>
  <text x="540" y="${262-254-14}" text-anchor="middle" font-size="32" font-weight="900" fill="${C.red}">15,878</text>
  <text x="540" y="294" text-anchor="middle" font-size="28" font-weight="700" fill="${C.ink}">2027년 1월 예정</text>
</svg>`;

const icon = {
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pct: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 44 L42 20" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="24" r="5" fill="${C.ink}"/><circle cx="41" cy="40" r="5" fill="${C.ink}"/></svg>`,
  swap: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M18 26 H44 L38 20 M46 38 H20 L26 44" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  user: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="22" r="12" fill="${C.ink}"/><path d="M10 58 C10 42 54 42 54 58Z" fill="${C.ink}"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="64"><rect x="8" y="12" width="48" height="46" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M8 26 H56" stroke="${C.ink}" stroke-width="5"/><path d="M20 6 V18 M44 6 V18" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/></svg>`,
  pin: `<svg viewBox="0 0 64 64" width="72"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
};

const fmt = n => n.toLocaleString('en-US');
function bars2(items, max) {
  return items.map(it => `
    <div class="bar-row2">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${(it.v / max) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val2" style="color:${it.color}">${fmt(it.v)}</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  const vh = v => Math.round(v * 0.016 * k);
  return [
  // 1 HOOK
  `<div class="badge">직방 집계 · 2027년 1월 분양 예정</div>
   <h1 class="hook">1월 분양,<br>작년보다<br><span class="red">73%</span> 많다?</h1>
   <div class="illo">${twoBars(Math.round(820*k))}</div>
   <div class="hook-sub"><b>전국 아파트 분양 예정</b>  <span class="red">15,878</span>가구 (단위: 가구)</div>`,

  // 2 YoY
  `<div class="kicker">전국 아파트 분양 예정 · 전년 동월 대비</div>
   <h2>일반분양은<br><span class="red">140%</span> 늘어난다</h2>
   <div class="panel duo">
     <div class="col">
       <div class="col-h">전체 분양 예정</div>
       <div class="vbars">
         <div class="vb"><div class="vb-val">9,152</div><div class="vb-bar" style="height:${vh(9152)}px;background:#C9CFDA"></div><div class="vb-y">26.1월</div></div>
         <div class="vb"><div class="vb-val red">15,878</div><div class="vb-bar" style="height:${vh(15878)}px;background:${C.red}"></div><div class="vb-y">27.1월</div></div>
       </div>
     </div>
     <div class="col">
       <div class="col-h">일반분양</div>
       <div class="vbars">
         <div class="vb"><div class="vb-val">3,895</div><div class="vb-bar" style="height:${vh(3895)}px;background:#C9CFDA"></div><div class="vb-y">26.1월</div></div>
         <div class="vb"><div class="vb-val ink">9,329</div><div class="vb-bar" style="height:${vh(9329)}px;background:${C.ink}"></div><div class="vb-y">27.1월</div></div>
       </div>
     </div>
   </div>
   <p class="body">전체는 <b>+73%</b>, 일반분양은 <b>+140%</b>예요.<br><span class="sm">23개 단지 · 단위: 가구</span></p>`,

  // 3 REGION
  `<div class="kicker">지역별 분양 예정 · 2027년 1월</div>
   <h2>수도권이 <span class="red">73%</span>,<br>경기가 가장 많다</h2>
   <div class="panel">
     ${bars2([
       { label: '경기', v: 9504, color: C.red },
       { label: '서울', v: 1543, color: C.ink },
       { label: '인천', v: 536, color: C.ink },
       { label: '지방', v: 4295, color: '#8A93A6' },
     ], 10000)}
     <div class="note">수도권 18개 단지 11,583가구 · 단위: 가구</div>
   </div>
   <div class="facts">
     <div class="fact">${icon.pin}<div><div class="f-t">서울 일반분양 <span class="red">783</span>가구</div><div class="f-s">서울 분양 예정 1,543가구 중</div></div></div>
     <div class="fact">${icon.pin}<div><div class="f-t">과천 2개 단지 <span class="red">4,071</span>가구</div><div class="f-s">경기 분양 예정 물량의 약 43%</div></div></div>
   </div>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두세요 · 분양 준비 체크리스트</div>
   <h2>분양 앞두고<br>이것부터 확인</h2>
   <div class="checks">
     <div class="chk">${icon.user}<div><b>청약 자격</b> 무주택·소득·거주 요건</div></div>
     <div class="chk">${icon.cal}<div><b>모집공고 일정</b> 접수일·당첨자 발표일</div></div>
     <div class="chk">${icon.pct}<div><b>대출 가능액</b> DSR·LTV·금리 기준</div></div>
     <div class="chk">${icon.doc}<div><b>계약금·중도금·잔금</b> 납부 시기</div></div>
     <div class="chk">${icon.swap}<div><b>전매·실거주</b> 제한 여부</div></div>
   </div>`,

  // 5 SUMMARY
  `<div class="kicker">한 줄 정리</div>
   <div class="cta">
     <div class="cta-q">분양 물량이 늘어도<br>내 자격과 자금 계획이<br>먼저입니다</div>
     <div class="cta-s">'예정' 물량은 모집공고에 따라 일정이 바뀔 수 있어요.</div>
   </div>
   <div class="src">출처: 직방 집계(12/28 보도) — 뉴시스·머니투데이·이투데이 · 분양 예정 기준(일정 변경 가능) · 특정 단지 소개 아님 · 일반 정보이며 투자 권유 아님</div>`,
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
  .bar-row2{display:grid;grid-template-columns:${s(130)} 1fr ${s(170)};align-items:center;gap:${s(18)}}
  .bar-val2{font-size:${s(42)};font-weight:900;text-align:right}
  .sm{font-size:${s(30)};color:${C.mute}}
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
