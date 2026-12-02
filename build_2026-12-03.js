// 카드뉴스 2026-12-03 — 집값 떨어지면 정부가 사준다? 공공매입임대 방안
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DATE = '2026-12-03';
const N = 5;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const C = { bg: '#F4F1EA', ink: '#0E2A5C', red: '#D12828', mute: '#6B7385', line: '#D9D3C4', card: '#FFFFFF', soft: '#E7EDF7', villa: '#E9A23B' };


const icon = {
  shield: `<svg viewBox="0 0 64 64" width="72"><path d="M32 6 L54 14 V32 C54 46 44 54 32 58 C20 54 10 46 10 32 V14 Z" fill="${C.ink}"/><path d="M22 32 L30 40 L44 24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 64 64" width="72"><path d="M8 32 L32 10 L56 32 V56 H8 Z" fill="${C.ink}"/><rect x="26" y="38" width="12" height="18" fill="#fff"/></svg>`,
  people: `<svg viewBox="0 0 64 64" width="72"><circle cx="32" cy="20" r="11" fill="${C.red}"/><path d="M10 58 C10 40 54 40 54 58 Z" fill="${C.red}"/></svg>`,
  doc: `<svg viewBox="0 0 64 64" width="64"><path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M22 28 H44 M22 38 H44 M22 48 H36" stroke="${C.ink}" stroke-width="4"/></svg>`,
};
const priceSvg = (w) => `
<svg viewBox="0 0 760 250" width="${w}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="220" width="760" height="14" fill="${C.line}"/>
  <rect x="60" y="40" width="220" height="180" fill="#B9C1D0"/>
  <text x="170" y="140" text-anchor="middle" font-size="40" font-weight="900" fill="${C.ink}">시세 10억</text>
  <rect x="400" y="76" width="190" height="144" fill="${C.red}"/>
  <text x="495" y="156" text-anchor="middle" font-size="40" font-weight="900" fill="#fff">8억 선?</text>
  <path d="M290 100 L390 100" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
  <path d="M376 80 L402 100 L376 120 Z" fill="${C.ink}"/>
</svg>`;
function cards(k) {
  return [
  `<div class="badge">뉴스핌 12/3 · 공공매입임대 방안</div>
   <h1 class="hook">집값 떨어지면<br><span class="red">정부가<br>사준다?</span></h1>
   <div class="illo">${priceSvg(Math.round(820*k))}</div>
   <div class="hook-sub"><b>LH 매입가</b> 감정평가액 <span class="red">90% 이하</span><br>업계 "시세 80%선 밑돌 듯"</div>`,

  `<div class="kicker">정부가 검토 중인 방안</div>
   <h2>무엇을 사들일까?<br><span class="red">3가지 유형</span></h2>
   <div class="facts">
     <div class="fact">${icon.people}<div><div class="f-t">세입자가 있어 매매 어려운 집</div><div class="f-s">기존 민간 주택 매입 → 공공임대</div></div></div>
     <div class="fact">${icon.home}<div><div class="f-t">의무임대기간 끝나는 등록임대</div><div class="f-s">다주택자·비거주 1주택자 물량이 주 대상</div></div></div>
     <div class="fact">${icon.shield}<div><div class="f-t">주택연금 종료 주택</div><div class="f-s">가입자 사망 등으로 종료되는 경우</div></div></div>
   </div>`,

  `<div class="kicker">기사 속 계산 예시 · 서울, 시세 10억원</div>
   <h2>팔면 얼마?<br>양도세는 <span class="red">25% 감면</span></h2>
   <div class="panel">
     <div class="row2"><div class="r-l">시세</div><div class="r-v">10억원</div></div>
     <div class="row2"><div class="r-l">매입가(추정)</div><div class="r-v red">8억원 선</div></div>
     <div class="row2"><div class="r-l">양도세 (2주택자 기준)</div><div class="r-v">9,110만원</div></div>
     <div class="row2"><div class="r-l">25% 감면 후</div><div class="r-v red">6,830만원 가량</div></div>
     <div class="note">20년 이상 보유·5년 거주 가정 · 2027년 처분 기준</div>
   </div>`,

  `<div class="kicker">그런데 유인 효과는 '글쎄'</div>
   <h2>팔 유인이<br><span class="red">약하다</span>는 시각</h2>
   <div class="facts">
     <div class="fact">${icon.doc}<div><div class="f-t">감면은 등록임대 물량만</div><div class="f-s">2027년 25%(최대 2억) · 2028년 15%(최대 1억)</div></div></div>
     <div class="fact">${icon.doc}<div><div class="f-t">일반 다주택자는 감면 계획 없음</div><div class="f-s">시세보다 낮은 가격에 양도세 부담까지</div></div></div>
     <div class="fact">${icon.doc}<div><div class="f-t">HF리츠 수익률 5%선 필요</div><div class="f-s">전문가 "매입가·임대가 매칭이 관건"</div></div></div>
   </div>`,

  `<div class="kicker">정리하면</div>
   <div class="checks">
     <div class="chk">${icon.shield}<div><b>8월</b> 대통령, 폭락 대비 대량 매입 시스템 준비 지시</div></div>
     <div class="chk">${icon.home}<div><b>지난주</b> 과도한 하락 시 공공 매입 내부 검토 지시</div></div>
     <div class="chk">${icon.doc}<div><b>아직 방안 단계</b> 확정된 정책이 아니에요</div></div>
   </div>
   <div class="cta">
     <div class="cta-q">정부 매입, 어떻게 보세요?</div>
     <div class="opts"><div class="opt">① 집값 안정에 도움</div><div class="opt">② 유인 부족해 효과 미미</div><div class="opt">③ 시장 개입 부담</div></div>
     <div class="cta-s">💬 번호로 댓글 남겨주세요</div>
   </div>
   <div class="src">출처: 뉴스핌 12/3 · 일부 수치는 업계 분석·기사 속 예시 · 투자 권유 아님</div>`,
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
  .row2{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid ${C.line};padding-bottom:${s(16)}}
  .r-l{font-size:${s(34)};font-weight:700;color:${C.mute}}
  .r-v{font-size:${s(48)};font-weight:900}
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
