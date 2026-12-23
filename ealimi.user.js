// ==UserScript==
// @name         우리반 바탕화면 → e알리미 알림장 도우미
// @namespace    https://ttaki325-blip.github.io/class-desk/
// @version      1.0
// @description  우리반 바탕화면의 [e알리미로 보내기]로 연 e알리미 알림장 쓰기 화면에 제목과 본문을 채워 줘요. 발송 단추는 누르지 않아요.
// @match        https://www.ealimi.com/*
// @match        https://ealimi.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(function () {
  "use strict";
  var KEY = "deskNoticeForEalimi";

  // 1) 주소 끝(#deskNotice=...)에 실려 온 알림장을 받아 둔다 (로그인 화면을 거쳐도 이어지게)
  var m = /[#&]deskNotice=([\w-]+)/.exec(location.hash);
  if (m) {
    try {
      var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      var data = JSON.parse(decodeURIComponent(escape(atob(b64))));
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) { console.warn("[우리반 바탕화면] 알림장을 읽지 못했어요", e); }
    history.replaceState(null, "", location.pathname + location.search);
  }

  // 2) 알림장 쓰기 화면이면 칸을 채운다
  if (!/\/ClassRoom\/BoardWrite/i.test(location.pathname)) return;
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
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
    var subj = document.getElementById("SUBJECT");
    var ed = window.Jodit && window.Jodit.instances && (window.Jodit.instances.hidContents || Object.values(window.Jodit.instances)[0]);
    if (!subj || !ed) { if (++tries < 40) return setTimeout(fill, 250); banner("알림장 칸을 찾지 못했어요. 글은 복사돼 있으니 본문에 Ctrl+V로 붙여 주세요.", false); return; }
    var cur = String(ed.value || "").replace(/<[^>]*>|&nbsp;/g, "").trim();
    if ((subj.value.trim() || cur) && !confirm("이미 적힌 내용이 있어요. 우리반 바탕화면 알림장으로 바꿀까요?")) return;
    subj.value = saved.t || "";
    subj.dispatchEvent(new Event("input", { bubbles: true })); subj.dispatchEvent(new Event("change", { bubbles: true }));
    ed.value = saved.b || "";
    try { ed.synchronizeValues && ed.synchronizeValues(); } catch (e) {}
    localStorage.removeItem(KEY);
    banner("✅ 우리반 바탕화면 알림장을 넣었어요. 내용을 확인하고 [발송하기]를 눌러 주세요.", true);
  })();
})();
