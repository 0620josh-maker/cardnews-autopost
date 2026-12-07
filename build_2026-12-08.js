// 카드뉴스 2026-12-08 — 같은 아파트인데 가격이 두 개? 공시가 vs 실거래가 (장관 후보자 재산 신고 보도)
// node build.js  → out/instagram_2026-12-08_{n}of5.png (1080x1350), out/threads_2026-12-08_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-08';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

const icon = {
  chart: `<svg viewBox="0 0 64 64" width="72"><path d="M8 52 H58" stroke="${C.ink}" stroke-width="5"/><rect x="14" y="30" width="10" height="20" fill="${C.ink}"/><rect x="29" y="18" width="10" height="32" fill="${C.red}"/><rect x="44" y="36" width="10" height="14" fill="${C.ink}"/></svg>`,
  bank: `<svg viewBox="0 0 64 64" width="64"><path d="M6 24 L32 8 L58 24 Z" fill="${C.ink}"/><path d="M14 28 V50 M26 28 V50 M38 28 V50 M50 28 V50" stroke="${C.ink}" stroke-width="6"/><rect x="6" y="52" width="52" height="6" fill="${C.ink}"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pin: `<svg viewBox="0 0 64 64" width="64"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
  swap: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M18 26 H44 L38 20 M46 38 H20 L26 44" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

// 한 아파트, 두 개의 숫자 (신고가액 2억 6,500만 vs 올해 공시가격 1억 9,400만)
const twoTags = (w) => `
<svg viewBox="0 -10 760 250" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="290" y="30" width="180" height="200" fill="#B9C1D0"/>
  ${[0,1,2,3,4].map(r=>[0,1,2].map(c=>`<rect x="${308+c*52}" y="${48+r*36}" width="30" height="22" fill="#EEF1F6"/>`).join('')).join('')}
  <rect x="0" y="70" width="250" height="96" rx="12" fill="${C.ink}"/>
  <text x="125" y="104" text-anchor="middle" font-size="23" font-weight="700" fill="#fff">청문요청안 신고가액</text>
  <text x="125" y="146" text-anchor="middle" font-size="40" font-weight="900" fill="#fff">2억 6,500만</text>
  <rect x="510" y="70" width="230" height="96" rx="12" fill="${C.red}"/>
  <text x="625" y="104" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">올해 공시가격</text>
  <text x="625" y="146" text-anchor="middle" font-size="40" font-weight="900" fill="#fff">1억 9,400만</text>
  <path d="M250 118 H290 M510 118 H470" stroke="${C.mute}" stroke-width="6" stroke-dasharray="8 8"/>
</svg>`;

const priceRows = [
  { label: '신고가액', sub: '청문요청안 · 2013년 매입가와 동일', v: 26500, color: C.ink, txt: '2.65억' },
  { label: '올해 공시가격', sub: '공동주택 공시가격', v: 19400, color: C.red, txt: '1.94억' },
].map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}<small>${it.sub}</small></div>
      <div class="bar-track"><div class="bar-fill" style="width:${it.v / 28000 * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.txt}</div>
    </div>`).join('');

function cards(k) {
  return [
  // 1 HOOK
  `<div class="badge">장관 후보자 재산 신고 보도로 본 기준 가격</div>
   <h1 class="hook" style="font-size:${Math.round(100*k)}px">같은 아파트인데<br>가격이 <span class="red">두 개?</span><br>차이 7,100만원</h1>
   <div class="illo">${twoTags(Math.round(820*k))}</div>
   <div class="hook-sub"><b>내 집 살 때</b> 어떤 숫자가 기준일까요?</div>`,

  // 2 BARS
  `<div class="kicker">한국경제·박스뉴스 12/2 · 일산서구 배우자 명의 아파트(보도 기준)</div>
   <h2>신고가액 2.65억 vs<br>공시가격 <span class="red">1.94억</span></h2>
   <div class="panel">
     ${priceRows}
     <div class="note">차이 <b class="red">7,100만원</b> · 기사 기준 '과다 신고' 보도</div>
   </div>
   <p class="body">공직자 재산 신고에서는 <b>공시가격</b>이 기준이 되는 경우가 있어요.</p>`,

  // 3 HISTORY + 입장
  `<div class="kicker">같은 아파트, 신고 숫자 변화(기사 기준)</div>
   <h2>신고 때마다<br><span class="red">숫자가 달랐어요</span></h2>
   <div class="facts">
     <div class="fact"><div><div class="f-t">2020년 2.65억 → 2023년 2.94억</div><div class="f-s">매입가 신고 → 공시가로 변경 신고</div></div></div>
     <div class="fact"><div><div class="f-t">2024년 3월 2.28억 → 2025년 3월 2.01억</div><div class="f-s">정기 재산공개 신고가액</div></div></div>
     <div class="fact"><div><div class="f-t red">후보자 측: 착오, 정정 예정</div><div class="f-s">제출 과정의 착오라며 공시가로 정정 예정이라고 보도</div></div></div>
   </div>`,

  // 4 CHECKLIST
  `<div class="kicker">저장해두세요</div>
   <h2>그래서 매수 예정자는<br><span class="red">무엇을 확인할까?</span></h2>
   <div class="checks">
     <div class="chk">${icon.swap}<div><b>취득세·보유세·대출</b>, 각각 기준 가격이 무엇인지</div></div>
     <div class="chk">${icon.doc}<div>살 집의 <b>최근 실거래가와 공시가격</b> 둘 다 조회</div></div>
     <div class="chk">${icon.bank}<div><b>대출 심사 기준 가격</b>(시세·감정)을 은행에 문의</div></div>
     <div class="chk">${icon.chart}<div>공시가격은 <b>해마다 바뀌므로</b> 보유 비용 변화 확인</div></div>
   </div>`,

  // 5 CTA
  `<div class="kicker">내 상황에 맞게 확인하고 싶다면?</div>
   <div class="sum">
     <div>① 청문요청안 신고가액 <b class="ink">2억 6,500만원</b></div>
     <div>② 올해 공시가격 <b class="red">1억 9,400만원</b></div>
     <div>③ 기사 기준 차이 <b class="red">7,100만원</b></div>
   </div>
   <div class="cta">
     <div class="cta-q">상담 신청하세요</div>
     <div class="cta-big">→ 프로필 링크(네이버폼)</div>
     <div class="cta-s">공인중개사가 직접 상담해드려요</div>
   </div>
   <div class="src">출처: 한국경제·박스뉴스 12/2 보도(후보자 측은 착오 신고, 정정 예정이라 밝힘) · 특정 인물에 대한 평가가 아닌 일반 정보 · 투자 권유 아님</div>`,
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
