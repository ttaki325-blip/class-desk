// ==UserScript==
// @name         우리반 바탕화면 → e알리미 알림장 도우미
// @namespace    https://ttaki325-blip.github.io/class-desk/
// @version      1.1
// @description  우리반 바탕화면의 [e알리미로 보내기]를 누르면 e알리미 알림장 쓰기 화면에 제목과 본문을 채워 줘요. 발송 단추는 누르지 않아요.
// @match        https://ttaki325-blip.github.io/class-desk/*
// @match        https://www.ealimi.com/*
// @match        https://ealimi.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        unsafeWindow
// @run-at       document-idle
// @updateURL    https://ttaki325-blip.github.io/class-desk/ealimi.user.js
// @downloadURL  https://ttaki325-blip.github.io/class-desk/ealimi.user.js
// ==/UserScript==
(function () {
  "use strict";
  var KEY = "deskNotice", W = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  function keep(data) { if (data && data.b) GM_setValue(KEY, JSON.stringify(data)); }

  // ── 우리반 바탕화면 쪽: 보낼 알림장을 도우미 저장소에 받아 둔다 (로그인 화면을 거쳐도 남음) ──
  if (/ttaki325-blip\.github\.io$/.test(location.hostname)) {
    document.documentElement.setAttribute("data-ealimi-helper", "1.1");
    var take = function () { try { var s = localStorage.getItem("deskEalimiOut"); if (s) { keep(JSON.parse(s)); localStorage.removeItem("deskEalimiOut"); } } catch (e) {} };
    document.addEventListener("desk-ealimi", take);
    take();
    return;
  }

  // ── e알리미 쪽 ──
  var m = /[#&]deskNotice=([\w-]+)/.exec(location.hash);   // 예전 방식(주소에 실어 보내기)도 받기
  if (m) {
    try { keep(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))))); } catch (e) {}
    history.replaceState(null, "", location.pathname + location.search);
  }
  if (!/\/ClassRoom\/BoardWrite/i.test(location.pathname)) return;
  var saved = null;
  try { saved = JSON.parse(GM_getValue(KEY, "null")); } catch (e) {}
  if (!saved || Date.now() - (saved.at || 0) > 30 * 60 * 1000) return; // 30분 지난 건 쓰지 않음

  function banner(msg, ok) {
    var el = document.getElementById("deskEalBanner");
    if (!el) {
      el = document.createElement("div"); el.id = "deskEalBanner";
      el.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483647;padding:12px 18px;border-radius:12px;font:700 15px/1.5 sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:90vw;cursor:pointer";
      el.onclick = function () { el.remove(); };
      document.body.appendChild(el);
    }
    el.style.background = ok ? "#2f7d4f" : "#b4483f"; el.style.color = "#fff";
    el.textContent = msg;
    if (ok) setTimeout(function () { if (el.isConnected) el.remove(); }, 12000);
  }

  var tries = 0;
  (function fill() {
    var subj = document.getElementById("SUBJECT"), J = W.Jodit;
    var ed = J && J.instances && (J.instances.hidContents || Object.values(J.instances)[0]);
    if (!subj || !ed) { if (++tries < 60) return setTimeout(fill, 250); banner("알림장 칸을 찾지 못했어요. 글은 복사돼 있으니 본문에 Ctrl+V로 붙여 주세요.", false); return; }
    var cur = String(ed.value || "").replace(/<[^>]*>|&nbsp;/g, "").trim();
    if ((subj.value.trim() || cur) && !W.confirm("이미 적힌 내용이 있어요. 우리반 바탕화면 알림장으로 바꿀까요?")) return;
    subj.value = saved.t || "";
    subj.dispatchEvent(new Event("input", { bubbles: true })); subj.dispatchEvent(new Event("change", { bubbles: true }));
    ed.value = saved.b || "";
    try { ed.synchronizeValues && ed.synchronizeValues(); } catch (e) {}
    GM_deleteValue(KEY);
    banner("✅ 우리반 바탕화면 알림장을 넣었어요. 내용을 확인하고 [발송하기]를 눌러 주세요.", true);
  })();
})();
