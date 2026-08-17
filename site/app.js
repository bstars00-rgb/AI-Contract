/* 대시보드 렌더러 — 데이터는 data.js (또는 data.local.js) 에서 온다. */
(function () {
  "use strict";

  var D = window.DASHBOARD_DATA;
  if (!D) { return; }

  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };
  var el = function (id) { return document.getElementById(id); };
  var put = function (id, html) { var n = el(id); if (n) { n.innerHTML = html; } };

  var byId = {};
  D.contracts.forEach(function (c) { byId[c.id] = c; });

  /* ── 절대선 상태 표기 ─────────────────────────────── */
  var RL = {
    met:  { mark: "●", cls: "m-win",  label: "충족" },
    open: { mark: "◐", cls: "m-open", label: "요구 중" },
    gap:  { mark: "✕", cls: "m-fail", label: "미충족" },
    na:   { mark: "–", cls: "m-na",   label: "미확인" }
  };
  var POS = {
    win:  { mark: "●", cls: "m-win",  label: "관철" },
    open: { mark: "◐", cls: "m-open", label: "요구 중" },
    give: { mark: "○", cls: "m-give", label: "양보" },
    na:   { mark: "–", cls: "m-na",   label: "미확인" }
  };
  var DIR = {
    up:   { mark: "↑", cls: "dev-up",   label: "강화 (불리)" },
    down: { mark: "↓", cls: "dev-down", label: "완화 (유리)" },
    same: { mark: "=", cls: "dev-same", label: "기준선 동일" }
  };

  /* ── 헤더 ─────────────────────────────────────────── */
  put("m-asof", esc(D.meta.asOf));
  put("m-baseline", esc(D.meta.baseline));
  put("m-owner", esc(D.meta.owner));
  var banner = el("sample-banner");
  if (banner && !D.meta.sample) { banner.hidden = true; }

  /* ── 집계 ─────────────────────────────────────────── */
  /* 등급 집계는 issues 배열이 기준이다. 계약에 매이지 않는 전사 이슈가
     있으므로 contracts[].severity 를 더하면 필터 개수와 어긋난다.

     kind 로 탭을 가른다: "contract"(기본) | "sla" | "both".
     both 는 양쪽 탭에 모두 나타나므로 두 탭의 합은 전체보다 클 수 있다. */
  function inTab(i, tab) {
    var k = i.kind || "contract";
    return k === "both" || k === tab;
  }
  function tally(list) {
    var t = { crit: 0, high: 0, med: 0, all: list.length };
    list.forEach(function (i) { if (t[i.sev] !== undefined) { t[i.sev]++; } });
    return t;
  }
  function breakdown(list) {
    var by = {};
    list.filter(function (i) { return i.sev === "crit"; })
        .forEach(function (i) { by[i.who] = (by[i.who] || 0) + 1; });
    return Object.keys(by)
      .sort(function (a, b) { return by[b] - by[a]; })
      .map(function (w) { return esc(w.split(" · ")[0]) + " " + by[w]; })
      .join(" · ") || "없음";
  }

  var contractIssues = D.issues.filter(function (i) { return inTab(i, "contract"); });
  var slaIssues      = D.issues.filter(function (i) { return inTab(i, "sla"); });
  var totals   = tally(D.issues);
  var ctTotals = tally(contractIssues);
  var slaTotals = tally(slaIssues);

  var openRedlines = 0, gapRedlines = 0;
  var gated = D.contracts.filter(function (c) {
    var blocked = false;
    D.redlines.forEach(function (r) {
      var v = c.redlines[r.id];
      if (v === "open") { openRedlines++; blocked = true; }
      if (v === "gap")  { gapRedlines++;  blocked = true; }
    });
    return blocked;
  });

  var slaUp = 0, slaT1Up = 0;
  D.contracts.forEach(function (c) {
    D.slaBaseline.forEach(function (s) {
      var d = c.sla && c.sla[s.id];
      if (d && d.dir === "up") {
        slaUp++;
        if (s.tier === "T1") { slaT1Up++; }
      }
    });
  });

  /* ── 게이트 배너 ──────────────────────────────────── */
  put("gate-text",
    "<strong>서명 게이트 " + gated.length + "건 발동</strong> — " +
    gated.map(function (c) { return esc(c.name); }).join(" · ") +
    ". 절대선(T1) 미충족 상태로, 관철 전까지 서명 보류.");
  put("gate-count",
    "계약 T1 미충족 " + (openRedlines + gapRedlines) + "칸 · " +
    "SLA T1 강화 " + slaT1Up + "칸 · CRITICAL " + totals.crit + "건");

  /* ── 스탯 타일 ────────────────────────────────────── */
  var settled = D.contracts.filter(function (c) { return c.stageClass === "good"; });
  var conceded = D.positions.rows.reduce(function (n, r) {
    return n + r.v.filter(function (v) { return v === "give"; }).length;
  }, 0);
  var t1Conceded = D.positions.rows.filter(function (r) {
    return r.tier === "T1" && r.v.indexOf("give") > -1;
  }).length;
  var covered = D.contracts.filter(function (c) {
    return c.sla && Object.keys(c.sla).length;
  }).length;

  put("tiles-contract", [
    tile("진행 중 계약 검토",
         (D.contracts.length - settled.length), "건 / 총 " + D.contracts.length + "건",
         "good", settled.length + "건 체결 완료"),
    tile("T1 절대선 미충족",
         (openRedlines + gapRedlines), "칸",
         "crit", "요구 중 " + openRedlines + " · 미요구 " + gapRedlines),
    tile("미해결 CRITICAL",
         ctTotals.crit, "건",
         "crit", breakdown(contractIssues)),
    tile("표준 포지션 양보",
         conceded, "칸",
         t1Conceded ? "crit" : "warn",
         t1Conceded ? ("T1 항목 " + t1Conceded + "건 = 기준선 위반") : "전부 T2 · T3 범위 내")
  ].join(""));

  put("tiles-sla", [
    tile("기준선 대비 강화",
         slaUp, "항목",
         "serious", "우리에게 불리한 방향"),
    tile("T1 SLA 게이트",
         slaT1Up, "칸",
         "crit", "T1 항목 강화 = 그 자체로 서명 보류"),
    tile("미해결 CRITICAL",
         slaTotals.crit, "건",
         "crit", breakdown(slaIssues)),
    tile("편차 기록된 고객사",
         covered, "곳 / 총 " + D.contracts.length + "곳",
         covered === D.contracts.length ? "good" : "warn",
         covered === D.contracts.length ? "전 고객사 대조 완료"
                                        : (D.contracts.length - covered) + "곳 미대조")
  ].join(""));

  function tile(label, value, unit, dotCls, foot) {
    return '<div class="tile">' +
      '<span class="label">' + esc(label) + "</span>" +
      '<span class="value num">' + esc(value) +
        (unit ? '<span class="unit">' + esc(unit) + "</span>" : "") + "</span>" +
      '<span class="foot"><span class="dot d-' + dotCls + '"></span>' + foot + "</span>" +
      "</div>";
  }

  /* ── T1 절대선 준수 매트릭스 ──────────────────────── */
  put("redline-head",
    "<tr><th scope=\"col\">계약</th>" +
    D.redlines.map(function (r) {
      return '<th scope="col" class="th-rot" title="' + esc(r.name + " — " + r.req) + '">' +
             '<span class="th-id">' + esc(r.id) + "</span>" + esc(r.short) + "</th>";
    }).join("") +
    '<th scope="col">미충족</th></tr>');

  put("redline-body", D.contracts.map(function (c) {
    var miss = 0;
    var cells = D.redlines.map(function (r) {
      var v = c.redlines[r.id] || "na";
      if (v === "open" || v === "gap") { miss++; }
      var s = RL[v];
      return '<td class="cell-mark ' + s.cls + '" title="' +
             esc(r.id + " " + r.name + " — " + s.label) + '">' + s.mark + "</td>";
    }).join("");
    return "<tr><th scope=\"row\" class=\"row-head\">" + esc(c.name) + "</th>" + cells +
           '<td class="cell-mark ' + (miss ? "m-fail" : "m-win") + '">' +
           (miss ? miss : "0") + "</td></tr>";
  }).join(""));

  put("redline-list", D.redlines.map(function (r) {
    return "<div class=\"rl-item\"><span class=\"rl-id\">" + esc(r.id) + "</span>" +
           "<span><span class=\"rl-name\">" + esc(r.name) + "</span>" +
           "<span class=\"rl-req\">" + esc(r.req) + "</span></span></div>";
  }).join(""));

  /* ── 계약 파이프라인 ──────────────────────────────── */
  var rows = D.contracts.map(function (c) {
    var chips = [];
    if (c.severity.crit) { chips.push(chip("crit", "crit", "Critical " + c.severity.crit)); }
    if (c.severity.high) { chips.push(chip("high", "serious", "High " + c.severity.high)); }
    if (c.severity.med)  { chips.push(chip("med", "warn", "Med " + c.severity.med)); }
    if (!chips.length)   { chips.push(chip("done", "good", "Clear")); }
    return pipeRow(c.stageClass, c.name, c.role, c.note, c.meta, c.stage, chips.join(""));
  }).concat((D.internal || []).map(function (x) {
    return pipeRow(x.stageClass, x.name, x.role, x.note, x.meta, x.stage,
                   chip(x.stageClass === "good" ? "done" : "idle",
                        x.stageClass === "good" ? "good" : "warn", x.chip));
  }));
  put("pipeline", rows.join(""));

  function chip(cls, dot, text) {
    return '<span class="chip chip-' + cls + '"><span class="dot d-' + dot + '"></span>' +
           esc(text) + "</span>";
  }
  function pipeRow(sev, name, role, note, meta, stage, chips) {
    return '<div class="pipe-row s-' + esc(sev) + '"><div>' +
      '<div class="pipe-name">' + esc(name) +
        ' <span class="role">' + esc(role) + "</span></div>" +
      '<div class="pipe-sub">' + esc(note) + "</div>" +
      '<div class="pipe-meta">' +
        (meta || []).map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("") +
      "</div></div>" +
      '<div class="pipe-right"><span class="pipe-stage">' + esc(stage) + "</span>" +
      '<span class="chip-row">' + chips + "</span></div></div>";
  }

  /* ── 이번 주 조치 (탭마다 해당 항목만) ────────────── */
  function mountActions(suffix, tab) {
    put("actions-" + suffix, D.actions
      .filter(function (a) { return inTab(a, tab); })
      .map(function (a, i) {
        return "<li><span class=\"n\">" + String(i + 1).padStart(2, "0") + "</span><span>" +
          "<strong>" + esc(a.title) + "</strong>" +
          (a.kind === "both" ? ' <span class="tier tier-T2">계약·SLA</span>' : "") +
          " — " + esc(a.detail) +
          '<span class="when">' + esc(a.when) + "</span></span></li>";
      }).join(""));
  }
  mountActions("contract", "contract");
  mountActions("sla", "sla");

  /* ── 표준 포지션 매트릭스 ─────────────────────────── */
  put("pos-head",
    '<tr><th scope="col">티어</th><th scope="col">영역</th><th scope="col">당사 기준값</th>' +
    D.positions.columns.map(function (id) {
      return '<th scope="col">' + esc((byId[id] || {}).name || id) + "</th>";
    }).join("") + "</tr>");

  put("pos-body", D.positions.rows.map(function (r) {
    return "<tr><td><span class=\"tier tier-" + esc(r.tier) + '">' + esc(r.tier) + "</span></td>" +
      "<td>" + esc(r.area) + "</td>" +
      '<td class="std-pos">' + esc(r.std) + "</td>" +
      r.v.map(function (v) {
        var s = POS[v] || POS.na;
        return '<td class="cell-mark ' + s.cls + '" title="' + esc(s.label) + '">' + s.mark + "</td>";
      }).join("") + "</tr>";
  }).join(""));

  /* ── 고객사별 SLA 편차 매트릭스 ───────────────────── */
  put("sla-head",
    '<tr><th scope="col" class="sticky-col">고객사</th>' +
    D.slaBaseline.map(function (s) {
      return '<th scope="col" title="' + esc(s.name + " — 기준선: " + s.base) + '">' +
             '<span class="th-id">' + esc(s.id) + "</span>" + esc(s.short) +
             (s.tier === "T1" ? '<span class="tier tier-T1">T1</span>' : "") + "</th>";
    }).join("") + "</tr>");

  put("sla-body",
    '<tr class="baseline-row"><th scope="row" class="sticky-col">기준선</th>' +
    D.slaBaseline.map(function (s) {
      return '<td class="sla-cell"><span class="sla-base">' + esc(s.base) + "</span></td>";
    }).join("") + "</tr>" +
    D.contracts.map(function (c) {
      return '<tr><th scope="row" class="sticky-col">' + esc(c.name) + "</th>" +
        D.slaBaseline.map(function (s) {
          var d = c.sla && c.sla[s.id];
          if (!d) { return '<td class="sla-cell m-na">–</td>'; }
          var g = DIR[d.dir] || DIR.same;
          var alarm = (d.dir === "up" && s.tier === "T1") ? " sla-alarm" : "";
          return '<td class="sla-cell' + alarm + '" title="' +
                 esc(s.name + " — " + g.label + (alarm ? " · T1 항목이므로 서명 게이트" : "")) + '">' +
                 '<span class="' + g.cls + '">' + g.mark + "</span> " +
                 '<span class="sla-v">' + esc(d.v) + "</span></td>";
        }).join("") + "</tr>";
    }).join(""));

  /* ── 실패율 바 ────────────────────────────────────── */
  var f = D.failRate;
  var pct = function (n) { return (n / f.scaleMax * 100).toFixed(2) + "%"; };
  put("fail-labels",
    '<span style="left:0">약정 상한 ' + f.targetPct + "%</span>" +
    '<span style="left:' + pct(f.actualMin + (f.actualMax - f.actualMin) / 2) +
      ';transform:translateX(-50%)">실측 ' + f.actualMin + "–" + f.actualMax + "%</span>");
  var track = el("fail-track");
  if (track) {
    track.setAttribute("aria-label",
      "예약 실패율: 약정 상한 " + f.targetPct + "%에 대해 실측치는 " +
      f.actualMin + "%에서 " + f.actualMax + "% 구간");
    track.innerHTML =
      '<div class="fail-band" style="left:' + pct(f.actualMin) +
        ";width:" + pct(f.actualMax - f.actualMin) + '"></div>' +
      '<div class="fail-target" style="left:' + pct(f.targetPct) + '"></div>';
  }
  put("fail-scale", [0, 0.25, 0.5, 0.75, 1].map(function (k) {
    return "<span>" + (f.scaleMax * k) + "%</span>";
  }).join(""));
  put("fail-note", f.note);

  /* ── SLA 기준선 표 ────────────────────────────────── */
  put("slabase-body", D.slaBaseline.map(function (s) {
    return "<tr><td><span class=\"tier tier-" + esc(s.tier) + '">' + esc(s.tier) + "</span></td>" +
      "<td>" + esc(s.name) + "</td>" +
      '<td class="std-pos">' + esc(s.base) + "</td></tr>";
  }).join(""));

  /* ── 이슈 목록 + 필터 (탭마다 독립) ───────────────── */
  var SEV = { crit: ["crit", "Critical"], high: ["serious", "High"], med: ["warn", "Medium"] };

  function fbtn(key, label, count, on, dot) {
    return '<button type="button" class="fbtn" data-filter="' + key +
      '" aria-pressed="' + (on ? "true" : "false") + '">' +
      (dot ? '<span class="dot d-' + dot + '"></span>' : "") +
      esc(label) + ' <span class="ct">' + count + "</span></button>";
  }

  function mountIssues(suffix, list, t) {
    put("issues-" + suffix, list.map(function (i) {
      var s = SEV[i.sev];
      return '<div class="issue" data-sev="' + esc(i.sev) + '">' +
        '<span class="who">' + esc(i.who) + "</span><span>" +
        '<span class="title">' + esc(i.t) +
          (i.kind === "both" ? ' <span class="tier tier-T2">계약·SLA</span>' : "") + "</span>" +
        '<span class="ask">' + esc(i.ask) + "</span></span>" +
        '<span class="chip chip-' + (i.sev === "high" ? "high" : i.sev) + '">' +
        '<span class="dot d-' + s[0] + '"></span>' + s[1] + "</span></div>";
    }).join(""));

    put("issue-filters-" + suffix,
      fbtn("all", "전체", t.all, true) +
      fbtn("crit", "Critical", t.crit, false, "crit") +
      fbtn("high", "High", t.high, false, "serious") +
      fbtn("med", "Medium", t.med, false, "warn"));

    var buttons = document.querySelectorAll("#issue-filters-" + suffix + " .fbtn");
    var nodes = document.querySelectorAll("#issues-" + suffix + " .issue");
    var empty = el("issue-empty-" + suffix);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        var shown = 0;
        nodes.forEach(function (n) {
          var match = btn.dataset.filter === "all" || n.dataset.sev === btn.dataset.filter;
          n.classList.toggle("hide", !match);
          if (match) { shown++; }
        });
        if (empty) { empty.hidden = shown > 0; }
      });
    });
  }

  mountIssues("contract", contractIssues, ctTotals);
  mountIssues("sla", slaIssues, slaTotals);

  /* ── 탭 ───────────────────────────────────────────── */
  /* 배지는 서명을 막는 것만 센다 = T1 위반 칸수. 등급별 이슈 수는 탭 안에서 본다. */
  put("tabct-contract", String(openRedlines + gapRedlines));
  put("tabct-sla", String(slaT1Up));
  var ctb = el("tabct-contract"), stb = el("tabct-sla");
  if (ctb) { ctb.title = "T1 절대선 미충족 " + (openRedlines + gapRedlines) + "칸"; }
  if (stb) { stb.title = "T1 SLA 항목이 기준선보다 강화된 " + slaT1Up + "칸"; }

  var tabs = [].slice.call(document.querySelectorAll(".tab"));

  function selectTab(id, focus) {
    tabs.forEach(function (tb) {
      var on = tb.id === id;
      tb.setAttribute("aria-selected", String(on));
      tb.tabIndex = on ? 0 : -1;
      var panel = el(tb.getAttribute("aria-controls"));
      if (panel) { panel.hidden = !on; }
      if (on && focus) { tb.focus(); }
    });
    var key = id.replace("tab-", "");
    if (history.replaceState) {
      history.replaceState(null, "", key === "contract" ? location.pathname : "#sla");
    }
  }

  tabs.forEach(function (tb, idx) {
    tb.addEventListener("click", function () { selectTab(tb.id, false); });
    tb.addEventListener("keydown", function (e) {
      var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) { return; }
      e.preventDefault();
      selectTab(tabs[(idx + step + tabs.length) % tabs.length].id, true);
    });
  });

  if (location.hash === "#sla") { selectTab("tab-sla", false); }
})();
