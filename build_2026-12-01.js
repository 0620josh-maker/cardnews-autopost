// 카드뉴스 2026-12-01 — "최고가보다 10억 이상 싸게 팔린 서울 아파트 31건"
// node build_2026-12-01.js  → out/instagram_2026-12-01_{n}of5.png (1080x1350), out/threads_2026-12-01_{n}of5.png (1080x1080)
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-01';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };

// ---------- SVG illustrations ----------
const dropSvg = (w = 760) => `
<svg viewBox="0 0 760 240" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="40" y="30" width="250" height="150" rx="18" fill="#B9C1D0"/>
  <text x="165" y="80" text-anchor="middle" font-size="30" font-weight="700" fill="#fff">지난해 12월</text>
  <text x="165" y="140" text-anchor="middle" font-size="56" font-weight="900" fill="#fff">128억</text>
  <rect x="470" y="70" width="250" height="110" rx="18" fill="${C.red}"/>
  <text x="595" y="108" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">거래가</text>
  <text x="595" y="162" text-anchor="middle" font-size="50" font-weight="900" fill="#fff">92억</text>
  <path d="M300 70 L440 130" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
  <path d="M452 135 L418 138 L432 106 Z" fill="${C.ink}"/>
  <text x="380" y="226" text-anchor="middle" font-size="30" font-weight="900" fill="${C.red}">압구정 신현대11차 −36억</text>
</svg>`;

const icon = {
  apt: `<svg viewBox="0 0 64 64" width="72"><rect x="12" y="8" width="40" height="52" rx="3" fill="${C.ink}"/>${[0,1,2,3].map(r=>[0,1].map(c=>`<rect x="${20+c*16}" y="${16+r*10}" width="8" height="6" fill="#fff"/>`).join('')).join('')}</svg>`,
  pin: `<svg viewBox="0 0 64 64" width="72"><path d="M32 60 C32 60 12 38 12 24 A20 20 0 0 1 52 24 C52 38 32 60 32 60Z" fill="${C.red}"/><circle cx="32" cy="24" r="8" fill="#fff"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
  pct: `<svg viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 44 L42 20" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="24" r="5" fill="${C.ink}"/><circle cx="41" cy="40" r="5" fill="${C.ink}"/></svg>`,
  cal: `<svg viewBox="0 0 64 64" width="64"><rect x="8" y="12" width="48" height="46" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M8 28 H56" stroke="${C.ink}" stroke-width="5"/><path d="M20 6 V18 M44 6 V18" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/></svg>`,
};

function bars(items, max, unit = '건') {
  return items.map(it => `
    <div class="bar-row">
      <div class="bar-label">${it.label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${(it.v / max) * 100}%;background:${it.color}"></div></div>
      <div class="bar-val" style="color:${it.color}">${it.v}${unit}</div>
    </div>`).join('');
}

// ---------- cards ----------
function cards(k) {
  return [
  `<div class="badge">서울신문 12/1 · 아실·국토부 실거래가</div>
   <h1 class="hook">최고가보다<br><span class="red">10억</span> 이상<br>싸게 팔렸다</h1>
   <div class="illo">${dropSvg(Math.round(820*k))}</div>
   <div class="hook-sub"><b>서울 아파트 매매 6,420건 중</b>  <span class="red">31건</span></div>`,

  `<div class="kicker">기존 최고가 대비 10억원↓ 거래 · 31건</div>
   <h2>모두 <span class="red">강남·서초·용산</span>에서 나왔다</h2>
   <div class="panel">
     ${bars([
       { label: '강남구', v: 23, color: C.red },
       { label: '서초구', v: 7, color: C.ink },
       { label: '용산구', v: 1, color: '#8A93A6' },
     ], 25)}
     <div class="note">30일 기준 집계 · 서울 아파트 매매 6,420건 중</div>
   </div>
   <p class="body">그 외 지역 거래는 이 31건에 없었어요.</p>`,

  `<div class="kicker">31건의 내부를 보면</div>
   <h2>강남 23건 중<br><span class="red">18건</span>이 압구정</h2>
   <div class="facts">
     <div class="fact">${icon.pin}<div><div class="f-t">압구정동 재건축 예정지 <span class="red">18건</span></div><div class="f-s">강남구 23건 중 · 대치동 4건 · 개포동 1건</div></div></div>
     <div class="fact">${icon.apt}<div><div class="f-t">반포 래미안원베일리 <span class="red">5건</span></div><div class="f-s">서초구 7건 중</div></div></div>
     <div class="fact">${icon.pin}<div><div class="f-t">용산구 <span class="ink">1건</span></div><div class="f-s">서빙고동 신동아 전용 140.92㎡</div></div></div>
   </div>`,

  `<div class="kicker">가장 크게 빠진 거래</div>
   <h2>압구정 신현대11차<br><span class="red">128억 → 92억</span></h2>
   <div class="facts">
     <div class="fact">${icon.pct}<div><div class="f-t">전용 183.41㎡ <span class="red">−36억</span></div><div class="f-s">10/19 거래 92억 · 지난해 12월 128억</div></div></div>
     <div class="fact">${icon.apt}<div><div class="f-t">용산 서빙고 신동아 <span class="red">−14억</span></div><div class="f-s">전용 140.92㎡ 35억 · 지난해 11월 49억</div></div></div>
   </div>
   <div class="trend">
     <div class="trend-h">그래도 서울 아파트값은 <b>94주 연속 상승</b>이에요. 11월 4주 상승률은 <b>+0.01%</b>(한국부동산원)</div>
   </div>`,

  `<div class="kicker">실거래가 볼 때 체크</div>
   <div class="checks">
     <div class="chk">${icon.doc}<div><b>최고가 vs 최근 거래</b> 같은 단지 비교</div></div>
     <div class="chk">${icon.pct}<div><b>호가 ≠ 실거래가</b> 계약 완료된 값 확인</div></div>
     <div class="chk">${icon.cal}<div><b>면적·층·시점</b> 조건 맞춰 비교</div></div>
   </div>
   <div class="cta">
     <div class="cta-q">서울 집값, 앞으론?</div>
     <div class="opts"><div class="opt">① 더 내린다</div><div class="opt">② 지금이 바닥권</div><div class="opt">③ 다시 오른다</div></div>
     <div class="cta-s">💬 번호로 댓글 남겨주세요</div>
   </div>
   <div class="src">출처: 서울신문 12/1(허백윤·조중헌) · 아실·국토부 실거래가 30일 집계 · 한국부동산원 11월 4주 · 투자 권유 아님</div>`,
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
