# AI Contract — 계약·SLA 점검 현황판

셀링계약 및 SLA의 조항별 점검 상태를 한 화면에서 보는 대시보드 프로토타입입니다.
서명 게이트, 등급별(CRITICAL / HIGH / MEDIUM) 미해결 이슈, 표준 포지션 관철 현황,
SLA 격차를 정보 밀도 위주로 배치했습니다.

## 배포

`main` 브랜치의 `site/` 가 변경되면 GitHub Actions가 GitHub Pages로 자동 배포합니다.

- 워크플로 — [.github/workflows/deploy.yml](.github/workflows/deploy.yml)
- 배포 대상 — `site/`
- Pages 설정 — **Settings → Pages → Source = GitHub Actions**

## 구조

```
site/index.html                 화면 구조 + 스타일 (데이터 없음)
site/app.js                     렌더러 + 집계
site/data.js                    샘플 데이터 — 배포되는 것
site/data.local.js              실데이터 — gitignore, 있으면 자동 우선
.github/workflows/deploy.yml    Pages 배포 워크플로
```

빌드 단계가 없습니다. 정적 서버로 `site/` 를 열면 그대로 동작합니다.

```bash
python -m http.server 5180 --directory site
```

## 데이터 갱신

데이터는 전부 `data.js` 한 파일에 있고, 화면은 그로부터 계산됩니다.
집계(게이트 건수, 등급별 카운트, T1 미충족 칸수)는 하드코딩이 아니라 렌더 시점에 계산되므로
숫자를 따로 맞출 필요가 없습니다.

- **고객사 추가** — `contracts` 배열에 항목 하나 추가. 파이프라인·T1 매트릭스·SLA 편차표에 자동 반영됩니다.
- **SLA 편차 기록** — 해당 고객사의 `sla` 객체에 `"S-01": { dir: "up", v: "24/7" }` 형태로 추가.
  `dir` 은 `up`(강화·불리) / `down`(완화·유리) / `same`(동일). T1 항목이 `up` 이면 셀이 붉게 표시되고 서명 게이트로 집계됩니다.
- **절대선·SLA 항목 자체를 바꿀 때** — `redlines` / `slaBaseline` 배열을 수정. 표의 열이 따라 늘어납니다.

`.js` 파일은 **UTF-8 BOM** 으로 저장해야 합니다. charset을 붙이지 않는 정적 서버나
`file://` 로 열 때 한글이 깨지는 것을 막습니다.

## 데이터에 대하여

공개된 페이지의 채널명·금액·수치·담당자는 **모두 가상값**입니다. 레이아웃과
정보구조를 검증하기 위한 샘플이며 실제 계약 조건이나 협상 포지션이 아닙니다.

실데이터(`site/data.local.js`), 협상 기준선(`기준/`), 계약 원문(`Document_OMH/`),
내부 점검 KB, `reports/` 는 [.gitignore](.gitignore)로 제외되어 이 저장소에 포함되지 않습니다.

## 다음 작업

- [ ] 고객사별 상세 뷰 — 조항 원문 인용과 수정요구 대조
- [ ] T2 양보 시 받아낸 대가 기록 필드
- [ ] 검토의견서 · 수정요청안 내보내기
- [ ] 접근 제어가 필요한 실데이터 판의 호스팅 방안 결정
