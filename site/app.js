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
     있으므로 contracts[].severity 를 더하면 필터 개수와 어긋난다. */
  var totals = { crit: 0, high: 0, med: 0 };
  var critByWho = {};
  D.issues.forEach(function (i) {
    if (totals[i.sev] !== undefined) { totals[i.sev]++; }
    if (i.sev === "crit") { critByWho[i.who] = (critByWho[i.who] || 0) + 1; }
  });
  var critBreakdown = Object.keys(critByWho)
    .sort(function (a, b) { return critByWho[b] - critByWho[a]; })
    .map(function (w) { return esc(w.split(" · ")[0]) + " " + critByWho[w]; })
    .join(" · ");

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
  put("gate-count", "T1 미충족 " + (openRedlines + gapRedlines) + "칸 · CRITICAL " + totals.crit + "건");

  /* ── 스탯 타일 ────────────────────────────────────── */
  var settled = D.contracts.filter(function (c) { return c.stageClass === "good"; });
  put("tiles", [
    tile("진행 중 계약 검토",
         (D.contracts.length - settled.length), "건 / 총 " + D.contracts.length + "건",
         "good", settled.length + "건 체결 완료"),
    tile("T1 절대선 미충족",
         (openRedlines + gapRedlines), "칸",
         "crit", "요구 중 " + openRedlines + " · 미요구 " + gapRedlines),
    tile("미해결 CRITICAL",
         totals.crit, "건",
         "crit", critBreakdown),
    tile("기준선 대비 SLA 강화",
         slaUp, "항목",
         "serious", "이 중 T1 항목 " + slaT1Up + "개 = 즉시 게이트")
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

  /* ── 이번 주 조치 ─────────────────────────────────── */
  put("actions", D.actions.map(function (a, i) {
    return "<li><span class=\"n\">" + String(i + 1).padStart(2, "0") + "</span><span>" +
      "<strong>" + esc(a.title) + "</strong> — " + esc(a.detail) +
      '<span class="when">' + esc(a.when) + "</span></span></li>";
  }).join(""));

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

  /* ── 이슈 목록 + 필터 ─────────────────────────────── */
  var SEV = { crit: ["crit", "Critical"], high: ["serious", "High"], med: ["warn", "Medium"] };
  put("issues", D.issues.map(function (i) {
    var s = SEV[i.sev];
    return '<div class="issue" data-sev="' + esc(i.sev) + '">' +
      '<span class="who">' + esc(i.who) + "</span><span>" +
      '<span class="title">' + esc(i.t) + "</span>" +
      '<span class="ask">' + esc(i.ask) + "</span></span>" +
      '<span class="chip chip-' + (i.sev === "high" ? "high" : i.sev) + '">' +
      '<span class="dot d-' + s[0] + '"></span>' + s[1] + "</span></div>";
  }).join(""));

  put("issue-filters",
    fbtn("all", "전체", D.issues.length, true) +
    fbtn("crit", "Critical", totals.crit, false, "crit") +
    fbtn("high", "High", totals.high, false, "serious") +
    fbtn("med", "Medium", totals.med, false, "warn"));

  function fbtn(key, label, count, on, dot) {
    return '<button type="button" class="fbtn" data-filter="' + key +
      '" aria-pressed="' + (on ? "true" : "false") + '">' +
      (dot ? '<span class="dot d-' + dot + '"></span>' : "") +
      esc(label) + ' <span class="ct">' + count + "</span></button>";
  }

  var buttons = document.querySelectorAll("#issue-filters .fbtn");
  var issues = document.querySelectorAll("#issues .issue");
  var empty = el("issue-empty");

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var shown = 0;
      issues.forEach(function (n) {
        var match = btn.dataset.filter === "all" || n.dataset.sev === btn.dataset.filter;
        n.classList.toggle("hide", !match);
        if (match) { shown++; }
      });
      if (empty) { empty.hidden = shown > 0; }
    });
  });
})();
