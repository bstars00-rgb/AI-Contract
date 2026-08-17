/* ─────────────────────────────────────────────────────────────
   대시보드 데이터 — 공개 배포용 샘플
   채널명·금액·수치·담당자는 전부 가상값입니다.

   실데이터는 이 폴더에 data.local.js 를 두면 자동으로 우선 적용됩니다
   (gitignore 처리되어 커밋되지 않습니다).

   고객사 추가 = contracts 배열에 항목 하나 추가.
   SLA 편차 = 해당 항목의 sla 객체에 항목 추가. 나머지는 자동 렌더됩니다.
   ───────────────────────────────────────────────────────────── */
window.DASHBOARD_DATA = window.DASHBOARD_DATA || {

  meta: {
    asOf: "2026-08-17",
    baseline: "기준선 v1 (초안)",
    owner: "GSM",
    sample: true
  },

  /* ── T1 절대선 8개: 모든 계약에 반드시 존재해야 하는 조항 ── */
  redlines: [
    { id: "T1-1", short: "책임한도 존재",  name: "총책임한도의 존재",      req: "상한 조항 존재 + 상호 적용. 무제한 예외는 5가지로 한정" },
    { id: "T1-2", short: "과실 기준",      name: "과실 기준 책임",         req: "to the extent caused by its own fault. 제3자 포함 문구 삭제" },
    { id: "T1-3", short: "오버부킹 상한",  name: "오버부킹 현금배상 상한", req: "해당 예약 1박 100% 상한. 발동요건 = SLA 시한 내 대체안 미제시" },
    { id: "T1-4", short: "재유통 통제",    name: "제3자 재유통 통제",      req: "재유통처 사전 고지 + 특정 채널 제외권 + 책임 상대 귀속" },
    { id: "T1-5", short: "준거법 명시",    name: "준거법·관할 명시",       req: "공란 불가. 국가는 재량이나 명시 여부는 절대선" },
    { id: "T1-6", short: "연체 구제",      name: "연체 구제수단",          req: "연체이자 또는 신규예약 자동정지 중 최소 1개" },
    { id: "T1-7", short: "문서 우선순위",  name: "문서 우선순위 명시",     req: "본계약 → SLA → 여신 → 기타. 변경은 양자 서명으로만" },
    { id: "T1-8", short: "달성가능 SLA",   name: "달성 불가 SLA 수치 금지", req: "미달 효과가 즉시해지·무제한 클레임으로 연결되지 않을 것" }
  ],

  /* ── SLA 기준선 12항목 ── */
  slaBaseline: [
    { id: "S-01", short: "지원시간",     name: "지원시간",          base: "KST 08:00–24:00 (16h)",        tier: "T2" },
    { id: "S-02", short: "전화응답",     name: "전화 응답",         base: "지원시간 내 20초",              tier: "T2" },
    { id: "S-03", short: "인시던트접수", name: "인시던트 접수",     base: "지원시간 내 5분",               tier: "T2" },
    { id: "S-04", short: "인시던트해결", name: "인시던트 해결",     base: "P1 45분 → L2 / 90분 → L3",     tier: "T2" },
    { id: "S-05", short: "부가서비스",   name: "부가서비스 회신",   base: "1h 회신 · 2h 확정 (지원시간 내)", tier: "T2" },
    { id: "S-06", short: "예약확정",     name: "예약확정 시한",     base: "4h~72h 차등",                   tier: "T2" },
    { id: "S-07", short: "API 가동",     name: "백오피스·API 가동", base: "best-efforts (무중단 확약 X)",  tier: "T2" },
    { id: "S-08", short: "인시던트율",   name: "인시던트율",        base: "측정방법·기준기간 명문화 필수", tier: "T1" },
    { id: "S-09", short: "예약실패율",   name: "예약 실패율",       base: "측정법 명문화 + 미달 = 개선계획", tier: "T1" },
    { id: "S-10", short: "대체숙소",     name: "대체숙소",          base: "동급 3곳 · 도심 2km / 비도심 10km", tier: "T2" },
    { id: "S-11", short: "오버부킹배상", name: "오버부킹 배상",     base: "해당 예약 1박 100% 상한",       tier: "T1" },
    { id: "S-12", short: "요금비공개",   name: "요금 비공개",       base: "“합리적 노력” 수준",            tier: "T3" }
  ],

  /* ── 계약별 현황 ──
     redlines 값: met(충족) | open(요구 중) | gap(미충족·미요구) | na(미확인)
     sla 값: { dir: "=" | "up" | "down", v: "실제값" }
       up   = 기준선보다 강화 (우리에게 불리)
       down = 기준선보다 완화 (우리에게 유리)                        */
  contracts: [
    {
      id: "chA", name: "Channel A", role: "당사 = Partner / 공급자",
      stage: "수정요청 대기 · 서명 보류", stageClass: "crit",
      note: "동남아 OTA 셀링계약. 연동 방향(당사 Open API ↔ 상대 API) 확정이 선결 과제.",
      meta: ["소관 SCM Lead · Account Mgr", "개발 Dev Lead", "검토 2026-08-13"],
      severity: { crit: 6, high: 0, med: 0 },
      redlines: { "T1-1": "open", "T1-2": "open", "T1-3": "na", "T1-4": "open",
                  "T1-5": "open", "T1-6": "open", "T1-7": "na", "T1-8": "na" },
      sla: { "S-08": { dir: "up", v: "2% · 측정법 미정" } }
    },
    {
      id: "chB", name: "Channel B", role: "당사 = Supplier",
      stage: "수정요청 발송 · 회신 대기", stageClass: "crit",
      note: "중동 소재 Agent. 대표 승인 상업조건과 계약서 방향이 반대 — 최우선 이슈.",
      meta: ["소관 GSM Lead", "수정요청 발송 2026-08-17"],
      severity: { crit: 2, high: 4, med: 2 },
      redlines: { "T1-1": "open", "T1-2": "open", "T1-3": "open", "T1-4": "open",
                  "T1-5": "met",  "T1-6": "na",   "T1-7": "na",   "T1-8": "gap" },
      sla: {
        "S-01": { dir: "up", v: "24/7" },
        "S-05": { dir: "up", v: "1h/2h · 24/7" },
        "S-09": { dir: "up", v: "3% 수용 · 효과 미분리" },
        "S-10": { dir: "up", v: "동급 3곳 · 2km" },
        "S-11": { dir: "up", v: "전액 · 상한 없음" }
      }
    },
    {
      id: "chC", name: "Channel C", role: "지위 확정 필요",
      stage: "조건 협의 중", stageClass: "crit",
      note: "글로벌 홀세일러. 24/7 필수 요구가 당사 지원시간과 정면 충돌. SLA↔계약 충돌 시 SLA 우선 조항 = 문서 우선순위 역전.",
      meta: ["Integration Fee USD 40,000", "협상 2026-08"],
      severity: { crit: 1, high: 2, med: 1 },
      redlines: { "T1-1": "na", "T1-2": "na", "T1-3": "open", "T1-4": "na",
                  "T1-5": "na", "T1-6": "na", "T1-7": "open", "T1-8": "na" },
      sla: {
        "S-01": { dir: "up", v: "24/7 필수" },
        "S-07": { dir: "up", v: "24/7 무중단" },
        "S-11": { dir: "up", v: "기준 미정" }
      }
    },
    {
      id: "chD", name: "Channel D", role: "당사 = Supplier",
      stage: "체결 완료", stageClass: "good",
      note: "오버부킹 책임 = 호텔 부담, 당사 첫날 1박 상한. 준거법 상대국법, 정산 현지통화·격주.",
      meta: ["확정 2026-07-03", "오버부킹 상한 선례"],
      severity: { crit: 0, high: 0, med: 0 },
      redlines: { "T1-1": "na", "T1-2": "na", "T1-3": "met", "T1-4": "na",
                  "T1-5": "met", "T1-6": "na", "T1-7": "na", "T1-8": "na" },
      sla: {
        "S-11": { dir: "same", v: "1박 상한" },
        "S-01": { dir: "down", v: "영업시간 내" }
      }
    }
  ],

  /* ── 내부 표준문서 (계약 파이프라인에 함께 표시) ── */
  internal: [
    {
      name: "부속합의서 제1호", role: "재판매책임 · 소급용",
      stage: "회수 진행 중", stageClass: "warn", chip: "서명 회수 대기",
      note: "v9 이전 기존계약 소급 적용. 공용본(Party B 공란) 일괄발송. 파일럿 채널 이의 3건 수용 반영.",
      meta: ["EN · KR · JP · VN", "발송 2026-07-30"]
    },
    {
      name: "표준계약 v9", role: "당사 발행 표준",
      stage: "확정 · 배포", stageClass: "good", chip: "SSOT",
      note: "14개 조항 · 3개 언어. 이 판이 모든 점검의 정답지가 된다.",
      meta: ["확정 2026-07-15", "LoL max(USD 30k, 직전12개월 순수익)"]
    }
  ],

  /* ── 표준 포지션 관철 현황 ── */
  positions: {
    columns: ["chA", "chB", "chC", "chD"],
    rows: [
      { tier: "T2", area: "책임한도 금액",  std: "max(USD 30,000, 직전 12개월 순수익) · 상호 적용", v: ["open", "open", "na", "na"] },
      { tier: "T2", area: "경쟁 OTA 배제",  std: "경쟁 대형 OTA 배제 · CUG 한정 · 책임 상대 귀속",  v: ["open", "open", "na", "na"] },
      { tier: "T1", area: "오버부킹 배상",  std: "해당 예약 1박 100% 상한 · 초과분 상호 협의",      v: ["na", "open", "open", "win"] },
      { tier: "T3", area: "준거법 국가",    std: "싱가포르법 + SIAC (1인 · 영어)",                  v: ["open", "give", "na", "give"] },
      { tier: "T1", area: "연체 구제수단",  std: "월 1% (연 12% 한도) 또는 신규예약 자동정지",       v: ["open", "na", "na", "na"] },
      { tier: "T2", area: "여신 · 보증금",  std: "상대가 당사에 보증금 예치 · 격주 + 20일 정산",     v: ["open", "open", "na", "win"] },
      { tier: "T2", area: "SLA 지원시간",   std: "KST 08:00–24:00 (16h) · 24/7 아님",               v: ["na", "open", "open", "win"] },
      { tier: "T2", area: "양도",           std: "상호주의 · 양도 시 신규 계약 (자동승계 불가)",     v: ["na", "open", "na", "na"] },
      { tier: "T2", area: "질병 · 사망 환불", std: "호텔이 실제 면책·환불에 동의한 범위 + 진단서",   v: ["na", "open", "na", "na"] },
      { tier: "T3", area: "오표시가",       std: "정상가 대비 30% 초과 하향 = 오기 → 취소 가능",     v: ["na", "give", "na", "na"] },
      { tier: "T1", area: "문서 우선순위",  std: "본계약 → SLA → 여신 → 기타",                      v: ["na", "na", "open", "na"] },
      { tier: "T1", area: "예약 실패율 SLA", std: "측정법 명문화 + 미달 효과 = 개선계획 (해지 X)",   v: ["na", "give", "na", "na"] }
    ]
  },

  /* ── 실패율: 약정 vs 실측 ── */
  failRate: {
    scaleMax: 30, targetPct: 3, actualMin: 18, actualMax: 24,
    note: "Channel B 계약에서 <strong>실패예약 상한 3% 수용</strong>으로 기록되어 있으나, 내부 기준은 동일 수치를 “달성 불가 → 삭제” 대상으로 지정한다. <strong>기준선 결정 1</strong>에 따라 수치는 수용하되 미달 효과를 개선계획으로 한정하는 방향으로 정리가 필요하다."
  },

  /* ── 이번 주 조치 ── */
  actions: [
    { title: "Channel B 보증금 방향 확정", detail: "대표 승인(상대→당사 예치)과 계약서(당사→상대 여신)가 반대. 서명 전 정리.", when: "담당 GSM Lead · 회신 대기" },
    { kind: "both", title: "기준선 결정 3건 확정", detail: "실패율 SLA 처리 · 24/7 티어 · 책임한도 하한. 확정 전까지 기준선 v1은 초안.", when: "담당 GSM Lead · 대표 결재" },
    { title: "Channel A 연동 방향 확정",   detail: "당사 Open API vs 상대 API. 계약 문안보다 선결.", when: "담당 Dev Lead · Account Mgr" },
    { kind: "sla", title: "Channel C 24/7 대응안", detail: "지원시간 유지 + 야간 온콜 유상 옵션 제시 또는 net rate 반영.", when: "담당 GSM · SCM 협의" },
    { title: "부속합의서 미회수분 리마인드", detail: "발송추적 시트 기준 회수율 점검.", when: "담당 GSM" }
  ],

  /* ── 미해결 이슈 ── */
  issues: [
    { kind: "sla", sev: "crit", who: "전사 · SLA", t: "예약 실패율 약정 — 실측치가 상한을 크게 초과", ask: "달성 불가 수치 삭제, 또는 측정법·기준기간·미달 효과(개선계획) 명문화" },
    { sev: "crit", who: "Channel B",  t: "승인조건과 계약서 방향 반대", ask: "대표 승인(상대→당사 보증금 예치) 기준으로 정정. 현행 계약서는 역방향" },
    { sev: "crit", who: "Channel B",  t: "제3자 재판매 무제한 + 당사 콘텐츠 무상 전세계 라이선스", ask: "재판매 책임 상대 100% · 경쟁 대형 OTA 재판매 금지 · 라이선스는 본 계약 이행 목적 한정" },
    { sev: "crit", who: "Channel A",  t: "책임한도 — performance bond 미정의", ask: "총책임한도 = max(USD 30,000, 직전 12개월 순수익), 상호 적용으로 정의" },
    { sev: "crit", who: "Channel A",  t: "제3자 재유통 무제한", ask: "경쟁 대형 OTA 및 계열사 배제 · CUG 한정 · 재유통처 리스트 제공 · 책임 = 상대 귀속" },
    { sev: "crit", who: "Channel A",  t: "해지 — “합리적 의심” 7일", ask: "해지 사유 객관적 요건으로 특정, 시정 기회 부여. 편의해지는 30일" },
    { sev: "crit", who: "Channel A",  t: "여신 현지통화 · 연체이자 조항 없음", ask: "월 1% (연 12% 한도) 일할 + 연체 시 신규 예약 자동정지 신설. 통화 USD/SGD로 정합" },
    { sev: "crit", who: "Channel A",  t: "포괄면책 (무과실 전적책임)", ask: "과실 기준으로 교체 — “to the extent caused by its own fault”. 제3자 오류 포함 문구 삭제" },
    { sev: "crit", who: "Channel A",  t: "준거법 공란", ask: "준거법·관할 반드시 명시 (T1-5). 기준값은 싱가포르법 + SIAC, 국가는 협상 카드" },
    { kind: "sla", sev: "crit", who: "Channel C",  t: "24/7 지원 필수 요구", ask: "기준 지원시간 유지 시도. 수용 시 야간 온콜 비용을 net rate에 반영 (T2 대가 규칙)" },
    { sev: "high", who: "Channel B",  t: "책임 구조 — 무과실 전적책임", ask: "과실 기준 + 협의배상으로 전환. “commercial partners, other third parties” 삭제" },
    { kind: "both", sev: "high", who: "Channel B",  t: "오버부킹 배상 전액 · 상한 없음", ask: "해당 예약 1박 100% 상한. 발동요건 = SLA 시한 내 대체안 미제시. 자력구제 전 30분 사전통지" },
    { kind: "sla", sev: "high", who: "Channel B",  t: "지원 24/7 요구", ask: "기준 지원시간으로 한정 — 아시아 인벤토리 전용이므로 커버 가능" },
    { sev: "high", who: "Channel B",  t: "정산주기 · 보증금 0", ask: "격주 + 20일 정산 · 상대가 당사에 보증금 예치. 결제완료 = Supplier 계좌 입금 시" },
    { kind: "both", sev: "high", who: "Channel C",  t: "SLA ↔ Agreement 충돌 시 SLA 우선", ask: "문서 우선순위 명시 (T1-7) — 본계약 → SLA → 여신 → 기타" },
    { sev: "high", who: "Channel C",  t: "Integration Fee USD 40,000", ask: "부담주체·상한 명시. 직접연동(Open API) 시 미발생 명확화. 미합의분 상대 부담" },
    { sev: "med",  who: "Channel B",  t: "양도 — 상대만 계열사 자유 양도 (비대칭)", ask: "상호주의. 양도 시 적법 절차로 신규 계약 체결, 자동승계 불가" },
    { sev: "med",  who: "Channel B",  t: "질병 · 사망 환불 — 호텔 서면확인만으로 100%", ask: "호텔이 실제 면책·환불에 동의한 범위 내로 한정 + 면허 병원 의사 서명 진단서" },
    { kind: "sla", sev: "med",  who: "Channel C",  t: "relocation 보상 기준 미정", ask: "재배정 동급/상위 + 차액. 현금배상은 1박 100% 상한 (Channel D 선례)" }
  ]
};
