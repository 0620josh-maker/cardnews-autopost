// 카드뉴스 2026-12-28 — 올해 마지막 주 청약 일정 (12/28~31, 리얼투데이·청약홈)
// node build.js
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-28';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG illustrations ----------
const villaRow = (w = 760) => `
<svg viewBox="0 0 760 330" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="300" width="760" height="30" fill="${C.line}"/>
  <!-- apartment tower (grey, left) -->
  <rect x="20" y="70" width="150" height="230" fill="#B9C1D0"/>
  ${[0,1,2,3,4,5].map(r=>[0,1,2].map(c=>`<rect x="${38+c*44}" y="${88+r*34}" width="26" height="20" fill="#EEF1F6"/>`).join('')).join('')}
  <text x="95" y="60" text-anchor="middle" font-size="26" font-weight="700" fill="${C.mute}">아파트</text>
  <!-- villas -->
  ${[0,1,2].map(i=>{const x=200+i*170, h=[170,200,150][i], y=300-h, col=['#F2C27A','#E9A23B','#F5D29B'][i];
    return `<rect x="${x}" y="${y}" width="150" height="${h}" fill="${col}"/>
    <rect x="${x-6}" y="${y-14}" width="162" height="16" fill="${C.ink}"/>
    ${[0,1,2,3].filter(r=>y+20+r*42<280).map(r=>[0,1].map(c=>`<rect x="${x+22+c*62}" y="${y+22+r*42}" width="44" height="26" fill="#FFF8EC" stroke="${C.ink}" stroke-width="3"/>`).join('')).join('')}
    <rect x="${x+58}" y="262" width="34" height="38" fill="${C.ink}"/>`}).join('')}
  <text x="455" y="80" text-anchor="middle" font-size="28" font-weight="900" fill="${C.ink}">빌라(연립·다세대)</text>
  <!-- rising arrow -->
  <path d="M210 250 L360 190 L450 215 L640 90" fill="none" stroke="${C.red}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M600 80 L668 70 L652 136 Z" fill="${C.red}"/>
</svg>`;

const icon = {
  apt: `<svg viewBox="0 0 64 64" width="72"><rect x="12" y="8" width="40" height="52" rx="3" fill="${C.ink}"/>${[0,1,2,3].map(r=>[0,1].map(c=>`<rect x="${20+c*16}" y="${16+r*10}" width="8" height="6" fill="#fff"/>`).join('')).join('')}</svg>`,
  key: `<svg viewBox="0 0 64 64" width="72"><circle cx="22" cy="32" r="14" fill="none" stroke="${C.ink}" stroke-width="7"/><path d="M34 32 H58 M50 32 V42 M58 32 V42" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/></svg>`,
  pin: `<svg viewBox="0 0 64 64" width="72"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pct: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 44 L42 20" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="24" r="5" fill="${C.ink}"/><circle cx="41" cy="40" r="5" fill="${C.ink}"/></svg>`,
  swap: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M18 26 H44 L38 20 M46 38 H20 L26 44" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function bars(items, max, w = 820) {
  // horizontal bars
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${(it.v / max) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v.toFixed(2)}%</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  const cal = `<svg viewBox="0 0 760 260" width="${Math.round(820*k)}" xmlns="http://www.w3.org/2000/svg">
  <rect x="40" y="30" width="680" height="210" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/>
  <rect x="40" y="30" width="680" height="62" rx="22" fill="${C.ink}"/>
  ${[['28','월'],['29','화'],['30','수'],['31','목']].map(([d,w],i)=>{const x=70+i*165,hot=d==='29';return `<rect x="${x}" y="112" width="150" height="110" rx="16" fill="${hot?C.red:C.soft}"/><text x="${x+75}" y="168" text-anchor="middle" font-size="56" font-weight="900" fill="${hot?'#fff':C.ink}">${d}일</text><text x="${x+75}" y="206" text-anchor="middle" font-size="26" font-weight="700" fill="${hot?'#FFD3D3':C.mute}">${w}</text>`}).join('')}
  <text x="380" y="74" text-anchor="middle" font-size="34" font-weight="700" fill="#fff">12월 마지막 주 청약 접수</text>
</svg>`;
  const rows = (items) => items.map(it => `
    <div class="bar-row2">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${it.p}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v}</div>
    </div>`).join('');
  return [
  // 1 HOOK
  `<div class="badge">12/28~31 청약 접수 · 리얼투데이</div>
   <h1 class="hook">올해 마지막<br>청약 주,<br>일정 <span class="red">체크</span><br>하셨나요?</h1>
   <div class="illo">${cal}</div>
   <div class="hook-sub"><b>전국 3,432가구</b> 중 <span class="red">80.9%</span>가 29일 접수</div>`,

  // 2 TOTAL
  `<div class="kicker">12/28~12/31 청약 접수 · 전국 10곳</div>
   <h2>마지막 주 청약<br><span class="red">3,432가구</span></h2>
   <div class="panel">
     ${rows([
       { label: '전국', v: '3,432', p: 100, color: C.ink },
       { label: '수도권', v: '1,698', p: 49.5, color: C.red },
       { label: '비수도권', v: '1,734', p: 50.5, color: '#8A93A6' },
     ])}
     <div class="note">수도권 비중 49.5% · 단위: 가구</div>
   </div>
   <p class="body small">통합공공임대·오피스텔·공공분양 포함,<br>행복주택 제외 <b>(아파트만의 수치 아님)</b></p>`,

  // 3 29TH
  `<div class="kicker">접수일 분포</div>
   <h2>접수는 <span class="red">29일 하루</span>에<br>집중됐다</h2>
   <div class="panel">
     <div class="stack"><div class="st-a" style="width:80.9%">80.9%</div><div class="st-b" style="width:19.1%"></div></div>
     <div class="legend"><div><i style="background:${C.red}"></i>29일 접수 <b class="red">2,778가구</b></div><div><i style="background:#C9CFDA"></i>그 외 날짜 <b>654가구</b></div></div>
     <div class="note">그 외 = 전체 3,432 − 29일 2,778 (단순 계산)</div>
   </div>
   <p class="body">접수일이 몰리는 만큼<br><b>자격·자금 점검은 미리</b> 해두는 게 좋아요.</p>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두는 체크리스트</div>
   <h2>청약 접수 전<br>확인할 6가지</h2>
   <div class="checks">
     <div class="chk">${icon.doc}<div><b>모집공고문</b> 접수일·신청 자격</div></div>
     <div class="chk">${icon.key}<div><b>청약통장</b> 가입기간·예치금 요건</div></div>
     <div class="chk">${icon.pin}<div><b>무주택 여부·가점</b> 내 해당 유형</div></div>
     <div class="chk">${icon.swap}<div><b>특별공급 vs 1순위</b> 일정 구분</div></div>
     <div class="chk">${icon.pct}<div><b>자금계획</b> 계약금·중도금·잔금·대출 한도</div></div>
     <div class="chk">${icon.apt}<div><b>전매제한·실거주 의무</b> 여부</div></div>
   </div>`,

  // 5 SUMMARY
  `<div class="kicker">한 줄 정리</div>
   <div class="cta">
     <div class="cta-q">접수는 짧고,<br>확인은 미리</div>
     <div class="cta-s">마지막 주 접수는 29일에 몰립니다.<br>공고문의 일정·자격·자금계획부터 확인하세요.</div>
   </div>
   <div class="src">출처: 한국금융신문(12/24)·뉴스클레임(12/27) 보도, 리얼투데이·청약홈 자료 · 12/28~31 접수 일정 기준이며 모집공고에 따라 변경될 수 있음 · 특정 단지 소개 아님 · 투자 권유 아님</div>`,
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
  .bar-row2{display:grid;grid-template-columns:${s(190)} 1fr ${s(150)};align-items:center;gap:${s(18)}}
  .body.small{font-size:${s(32)};color:${C.mute}}
  .stack{display:flex;height:${s(90)};border-radius:${s(16)};overflow:hidden;background:#C9CFDA}
  .st-a{background:${C.red};color:#fff;font-size:${s(46)};font-weight:900;display:flex;align-items:center;justify-content:center}
  .legend{display:flex;flex-direction:column;gap:${s(12)};font-size:${s(36)}}
  .legend i{display:inline-block;width:${s(26)};height:${s(26)};border-radius:6px;margin-right:${s(14)}}
  .chk{font-size:${s(36)}}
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
