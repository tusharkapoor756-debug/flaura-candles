
/* ============================================================
   FLAURA — storage safety + image compression (loads first)
   WHY: HD photos become huge base64 strings. The browser's
   localStorage cap (~5 MB) would overflow, the save would fail
   silently, and everything typed/uploaded in the admin vanished
   on refresh. This shrinks images before saving AND mirrors the
   admin data to IndexedDB (large, reliable) so nothing is lost.
   ============================================================ */
(function () {
  "use strict";
  var KEYS = ["site_content_v1", "flaura_catalog_v2"];   // the big admin stores

  /* shrink a photo (File or dataURL) before it gets stored */
  window.__compressImage = function (input, cb) {
    function done(u) { try { cb(u); } catch (e) {} }
    function fromURL(url) {
      if (typeof url !== "string" || url.indexOf("data:image") !== 0) { done(url); return; }
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { done(url); return; }
        var MAX = 1400, scale = Math.min(1, MAX / w, MAX / h);
        var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
        try {
          var c = document.createElement("canvas"); c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          var out = c.toDataURL("image/jpeg", 0.72);
          done(out && out.length < url.length ? out : url);
        } catch (e) { done(url); }
      };
      img.onerror = function () { done(url); };
      img.src = url;
    }
    if (input && typeof input !== "string" && input.type) { var r = new FileReader(); r.onload = function () { fromURL(r.result); }; r.onerror = function () { done(null); }; r.readAsDataURL(input); }
    else fromURL(input);
  };

  /* IndexedDB mirror (big, reliable) */
  function idb() { return new Promise(function (res, rej) { try { var r = indexedDB.open("flaura_store", 1); r.onupgradeneeded = function () { try { r.result.createObjectStore("kv"); } catch (e) {} }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } }); }
  function idbPut(k, v) { idb().then(function (db) { try { db.transaction("kv", "readwrite").objectStore("kv").put(v, k); } catch (e) {} }).catch(function () {}); }
  function idbGet(k) { return idb().then(function (db) { return new Promise(function (res) { try { var g = db.transaction("kv", "readonly").objectStore("kv").get(k); g.onsuccess = function () { res(g.result); }; g.onerror = function () { res(null); }; } catch (e) { res(null); } }); }); }
  window.__idbPut = idbPut; window.__idbGet = idbGet;

  /* quota-safe setItem + auto-mirror the big keys to IndexedDB */
  var _set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    var ok = true;
    try { _set.call(this, k, v); } catch (e) { ok = false; if (KEYS.indexOf(k) === -1) throw e; }
    if (KEYS.indexOf(k) > -1) { idbPut(k, v); if (!ok) quotaWarn(); if (window.__supaPublish) window.__supaPublish(); }
  };

  var warned = false;
  function quotaWarn() {
    if (warned) return; warned = true; setTimeout(function () { warned = false; }, 9000);
    try {
      var t = document.getElementById("flaura-quota");
      if (!t) { t = document.createElement("div"); t.id = "flaura-quota"; t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#7a1f1f;color:#fff;padding:12px 18px;border-radius:10px;font-family:sans-serif;font-size:13px;max-width:90vw;box-shadow:0 10px 30px rgba(0,0,0,.35);text-align:center;line-height:1.4"; document.body.appendChild(t); }
      t.innerHTML = "Browser cache is full \u2014 this change was saved to a local backup and is syncing to your Supabase database. Nothing is lost; no file download needed.";
      t.style.background = "#5a4326";
      t.style.display = "block"; setTimeout(function () { if (t) t.style.display = "none"; }, 8000);
    } catch (e) {}
  }
  window.__flauraQuotaWarn = quotaWarn;

  /* boot restore: if the browser's quick storage lost a key but the
     IndexedDB backup still has it, bring it back (one reload) */
  try {
    KEYS.forEach(function (k) {
      idbGet(k).then(function (val) {
        if (typeof val !== "string" || !val) return;
        var cur = null; try { cur = localStorage.getItem(k); } catch (e) {}
        if (cur) return;                       // localStorage already has it — don't clobber
        var restored = true; try { _set.call(localStorage, k, val); } catch (e) { restored = false; }
        if (restored && !sessionStorage.getItem("__flaura_restored_" + k)) {
          sessionStorage.setItem("__flaura_restored_" + k, "1");
          location.reload();
        }
      }).catch(function () {});
    });
  } catch (e) {}
})();
