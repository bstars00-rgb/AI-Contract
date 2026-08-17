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
site/index.html                 대시보드 (의존성 없는 단일 HTML)
.github/workflows/deploy.yml    Pages 배포 워크플로
```

의존성·빌드 단계가 없습니다. `site/index.html` 을 브라우저로 열면 그대로 동작합니다.

## 데이터에 대하여

공개된 페이지의 채널명·금액·수치·담당자는 **모두 가상값**입니다. 레이아웃과
정보구조를 검증하기 위한 샘플이며 실제 계약 조건이나 협상 포지션이 아닙니다.

실데이터 판과 계약 원문(`Document_OMH/`, 내부 점검 KB, `reports/`)은
[.gitignore](.gitignore)로 제외되어 이 저장소에 포함되지 않습니다.

## 다음 작업

- [ ] 이슈·채널 데이터를 JSON으로 분리 (현재 HTML 인라인)
- [ ] 채널별 상세 뷰 — 조항 원문 인용과 수정요구 대조
- [ ] 검토의견서 · 수정요청안 내보내기
- [ ] 접근 제어가 필요한 실데이터 판의 호스팅 방안 결정
