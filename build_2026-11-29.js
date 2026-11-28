// 카드뉴스 2026-11-29 — "종부세 고지 73만 명"
// node build.js  → out/instagram_2026-11-29_{n}of5.png (1080x1350), out/threads_2026-11-29_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-11-29';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG illustrations ----------
const taxSvg = (w = 760) => `
<svg viewBox="0 0 760 300" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="270" width="760" height="30" fill="${C.line}"/>
  <rect x="90" y="${270-54*2.6}" width="220" height="${54*2.6}" fill="#B9C1D0"/>
  <rect x="450" y="${270-72.6*2.6}" width="220" height="${72.6*2.6}" fill="${C.red}"/>
  <text x="200" y="${270-54*2.6-16}" text-anchor="middle" font-size="44" font-weight="900" fill="${C.mute}">54만</text>
  <text x="560" y="${270-72.6*2.6-16}" text-anchor="middle" font-size="52" font-weight="900" fill="${C.red}">72.6만</text>
  <text x="200" y="258" text-anchor="middle" font-size="30" font-weight="700" fill="${C.ink}">작년</text>
  <text x="560" y="258" text-anchor="middle" font-size="30" font-weight="700" fill="#fff">올해</text>
  <path d="M320 150 L430 110" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/><path d="M440 100 L410 100 L430 128 Z" fill="${C.ink}"/>
</svg>`;

const icon = {
  apt: `<svg viewBox="0 0 64 64" width="72"><rect x="12" y="8" width="40" height="52" rx="3" fill="${C.ink}"/>${[0,1,2,3].map(r=>[0,1].map(c=>`<rect x="${20+c*16}" y="${16+r*10}" width="8" height="6" fill="#fff"/>`).join('')).join('')}</svg>`,
  pin: `<svg viewBox="0 0 64 64" width="72"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pct: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 44 L42 20" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="24" r="5" fill="${C.ink}"/><circle cx="41" cy="40" r="5" fill="${C.ink}"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="64"><rect x="8" y="12" width="48" height="46" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M8 28 H56" stroke="${C.ink}" stroke-width="5"/><path d="M20 6 V18 M44 6 V18" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/></svg>`,
};

function bars(items, max) {
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${(it.v / max) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.t}</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  return [
  `<div class="badge">재정경제부 · 2026년 종합부동산세 고지</div>
   <h1 class="hook">종부세<br>고지 대상<br><span class="red">73만 명</span></h1>
   <div class="illo">${taxSvg(Math.round(820*k))}</div>
   <div class="hook-sub"><b>주택분 과세 인원</b>  54만 → <span class="red">72.6만명</span> (+34.5%)</div>`,

  `<div class="kicker">주택분 종부세 · 지역별 고지 인원</div>
   <h2>늘어난 18.7만 명 중<br><span class="red">서울이 13.1만</span></h2>
   <div class="panel">
     ${bars([
       { label: '서울', v: 45.9, color: C.red, t: '45.9만' },
       { label: '경기', v: 15.5, color: C.ink, t: '15.5만' },
     ], 52)}
     <div class="note">서울 +13.1만명(+40.1%) · 경기 11.3만→15.5만명</div>
   </div>
   <p class="body">서울 비중이 <b>63.2%</b>, 수도권 전체는 <b>86.3%</b>예요.</p>`,

  `<div class="kicker">주택분 종부세 · 개인 1인당 평균 세액</div>
   <h2>세금 총액도 <span class="red">6천억</span> 늘었다</h2>
   <div class="panel duo">
     <div class="col">
       <div class="col-h">1인당 평균 세액 (약)</div>
       <div class="vbars">
         <div class="vb"><div class="vb-val">160.6만원</div><div class="vb-bar" style="height:${160.6*k*1.3}px;background:#C9CFDA"></div><div class="vb-y">2025</div></div>
         <div class="vb"><div class="vb-val red">199.4만원</div><div class="vb-bar" style="height:${199.4*k*1.3}px;background:${C.red}"></div><div class="vb-y">2026</div></div>
       </div>
     </div>
   </div>
   <p class="body">주택분 고지세액은 <b>2조 3천억원</b>,<br>1년 새 <b>6천억원(+35.3%)</b> 늘었어요.</p>`,

  `<div class="kicker">정부가 밝힌 이유</div>
   <h2>제도는 그대로,<br><span class="red">공시가</span>가 올랐다</h2>
   <div class="facts">
     <div class="fact">${icon.pin}<div><div class="f-t">서울 공시가 <span class="red">+18.6%</span></div><div class="f-s">올해 공동주택 공시가격 상승률</div></div></div>
     <div class="fact">${icon.apt}<div><div class="f-t">경기 <span class="red">+6.4%</span> · 전국 <span class="red">+9.1%</span></div><div class="f-s">공동주택 공시가격 상승률</div></div></div>
     <div class="fact">${icon.pct}<div><div class="f-t">전체 주택보유자의 <span class="red">약 4.5%</span></div><div class="f-s">개인 1,630.6만 명 중(국가데이터처 2025년)</div></div></div>
   </div>
   <div class="trend">
     <div class="trend-h">재정경제부 "올해 제도 변화가 크지 않아, 증가는 <b>서울·수도권 공시가격 상승</b> 등 시장 요인"</div>
   </div>`,

  `<div class="kicker">고지서 받았다면</div>
   <div class="checks">
     <div class="chk">${icon.cal}<div><b>납부기한</b> 다음 달 15일까지</div></div>
     <div class="chk">${icon.doc}<div><b>고지서</b> 과세 대상 주택·세액 확인</div></div>
     <div class="chk">${icon.pct}<div><b>대상 비중</b> 개인 주택보유자의 약 4.5%</div></div>
   </div>
   <div class="cta">
     <div class="cta-q">올해 세금 부담, 체감은?</div>
     <div class="opts"><div class="opt">① 확 늘었다</div><div class="opt">② 비슷하다</div><div class="opt">③ 해당 없음</div></div>
     <div class="cta-s">💬 번호로 댓글 남겨주세요</div>
   </div>
   <div class="src">출처: 재정경제부 2026년 종합부동산세 고지(11/26 발표) · 세계일보 11/27 · 싱글리스트 11/26 · 투자 권유 아님</div>`,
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
