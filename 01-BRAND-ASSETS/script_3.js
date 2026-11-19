
/* ============================================================
   FLAURA — Supabase live sync
   - Public visitors read the latest data from Supabase (so admin
     edits go live for everyone, instantly, with no file upload).
   - Admin logs in with email + password; every save is pushed to
     Supabase automatically.
   - First admin login migrates the current baked data up to Supabase.
   Data lives in one row: table site_state, id='main',
   data = { v, catalog, content }.
   ============================================================ */
(function () {
  "use strict";
  var SUPABASE_URL = "https://eqpjtteivvulqhaluyyt.supabase.co";
  var SUPABASE_KEY = "sb_publishable_CkSFXcywHm-JOwPgs0X9CQ_tDLCZaWk";
  var LV_KEY = "flaura_supa_v";
  var CAT_KEY = "flaura_catalog_v2", CON_KEY = "site_content_v1";

  var sb = null, adminReady = false, migrated = false;
  function client() {
    if (sb) return sb;
    if (window.supabase && window.supabase.createClient) {
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    }
    return sb;
  }

  /* ---------- tiny UI helpers ---------- */
  function overlay(show) {
    var o = document.getElementById("supaOverlay");
    if (show) {
      if (!o) {
        o = document.createElement("div"); o.id = "supaOverlay";
        o.style.cssText = "position:fixed;inset:0;z-index:99998;background:#faf6ee;display:flex;align-items:center;justify-content:center;transition:opacity .3s";
        o.innerHTML = '<div style="text-align:center;font-family:sans-serif;color:#7d6242"><div style="width:34px;height:34px;border:3px solid #e6ddcd;border-top-color:#c7a45b;border-radius:50%;margin:0 auto 12px;animation:supaspin 1s linear infinite"></div><div style="font-size:13px;letter-spacing:.1em">Loading Flaura…</div></div><style>@keyframes supaspin{to{transform:rotate(360deg)}}</style>';
        document.body.appendChild(o);
      }
      o.style.opacity = "1"; o.style.display = "flex";
    } else if (o) { o.style.opacity = "0"; setTimeout(function () { if (o) o.style.display = "none"; }, 320); }
  }
  function toast(msg, bad) {
    var t = document.getElementById("supaToast");
    if (!t) { t = document.createElement("div"); t.id = "supaToast"; t.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;padding:11px 18px;border-radius:10px;font-family:sans-serif;font-size:13px;max-width:90vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3)"; document.body.appendChild(t); }
    t.style.background = bad ? "#7a1f1f" : "#1c140e"; t.style.color = "#fff";
    t.textContent = msg; t.style.display = "block";
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = "none"; }, bad ? 7000 : 3500);
  }

  function localV() { try { return +(localStorage.getItem(LV_KEY) || 0); } catch (e) { return 0; } }
  function setLocalV(v) { try { localStorage.setItem(LV_KEY, String(v)); } catch (e) {} }

  /* ---------- sync status pill (top-right) ---------- */
  /* States: sync (checking) | live (all good, auto-hides) | err (stays, tap to retry) */
  function statusEl() {
    var s = document.getElementById("supaStatus");
    if (!s) {
      s = document.createElement("button");
      s.id = "supaStatus"; s.type = "button";
      s.style.cssText = "position:fixed;top:10px;right:12px;z-index:99997;border:0;cursor:pointer;padding:6px 11px;border-radius:999px;font-family:sans-serif;font-size:11.5px;font-weight:600;letter-spacing:.02em;display:none;align-items:center;gap:6px;box-shadow:0 4px 14px rgba(0,0,0,.15);transition:opacity .3s";
      s.addEventListener("click", function () { setStatus("sync"); loadFromSupabase(false); });
      (document.body || document.documentElement).appendChild(s);
    }
    return s;
  }
  var statusHideT = null;
  function setStatus(state, detail) {
    var s = statusEl(); clearTimeout(statusHideT);
    s.style.display = "inline-flex"; s.style.opacity = "1";
    if (state === "sync") {
      s.style.background = "#f3ecdd"; s.style.color = "#7d6242";
      s.innerHTML = '<span style="width:8px;height:8px;border:2px solid #d8cbb0;border-top-color:#c7a45b;border-radius:50%;display:inline-block;animation:supaspin .8s linear infinite"></span>Syncing\u2026';
    } else if (state === "live") {
      s.style.background = "#e8f2e6"; s.style.color = "#2f6b32";
      s.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:#3a9a3f;display:inline-block"></span>Live';
      s.title = "Connected to Supabase \u2014 updates arrive automatically";
      statusHideT = setTimeout(function () { s.style.opacity = "0"; setTimeout(function () { s.style.display = "none"; }, 320); }, 2200);
    } else if (state === "err") {
      s.style.background = "#f7e4e2"; s.style.color = "#7a1f1f";
      s.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:#c0392b;display:inline-block"></span>Sync error \u2014 tap to retry';
      s.title = "Supabase load failed: " + (detail || "unknown") + "\nTap to try again.";
    }
  }
  function errText(e) {
    if (!e) return "unknown";
    return e.message || e.details || e.hint || e.code || (function () { try { return JSON.stringify(e); } catch (x) { return String(e); } })();
  }

  /* ---------- IMAGE UPLOAD to Supabase Storage ----------
     Photos are shrunk, then uploaded to a Storage bucket, and only the
     resulting URL is kept in the site data (not a huge base64 string).
     This keeps browser storage tiny and every publish fast.
     If Supabase/Storage isn't reachable, it falls back to inline base64
     so an image is never lost. cb() is always called exactly once. */
  var IMG_BUCKET = "site-images";
  function dataURLtoBlob(u) {
    var parts = u.split(","), mime = (parts[0].match(/:(.*?);/) || [])[1] || "image/jpeg";
    var bin = atob(parts[1]), n = bin.length, arr = new Uint8Array(n);
    while (n--) arr[n] = bin.charCodeAt(n);
    return new Blob([arr], { type: mime });
  }
  window.__putImage = function (input, cb) {
    function give(x) { try { cb(x); } catch (e) {} }
    window.__compressImage(input, function (u) {
      if (typeof u !== "string") { give(u); return; }
      if (u.indexOf("data:image") !== 0) { give(u); return; }   // already a URL — keep as-is
      var c = client();
      if (!c || !c.storage) { give(u); return; }                // no Supabase — keep inline
      var blob; try { blob = dataURLtoBlob(u); } catch (e) { give(u); return; }
      var ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
      var path = "img/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
      c.storage.from(IMG_BUCKET).upload(path, blob, { contentType: blob.type, upsert: false })
        .then(function (res) {
          if (res.error) { console.warn("[supa] image upload failed, keeping inline:", errText(res.error)); give(u); return; }
          try { var pub = c.storage.from(IMG_BUCKET).getPublicUrl(path); give((pub && pub.data && pub.data.publicUrl) || u); }
          catch (e) { give(u); }
        })
        .catch(function (e) { console.warn("[supa] image upload ex, keeping inline:", errText(e)); give(u); });
    });
  };

  /* Apply freshly-pulled data to the open page WITHOUT a full reload. */
  function softApply() {
    try { var cat = JSON.parse(localStorage.getItem(CAT_KEY)); if (cat && window.__FLAURA_SET_DATA) window.__FLAURA_SET_DATA(cat); } catch (e) {}
    var onAdmin = location.hash.indexOf("admin") > -1;
    var editing = document.body.classList.contains("ck-editing");
    // never rebuild the admin screen or clobber a live edit in progress
    if (!onAdmin && !editing) { try { if (window.__FLAURA_ROUTE) window.__FLAURA_ROUTE(false); } catch (e) {} }
    try { if (window.__FLAURA_REPAINT) window.__FLAURA_REPAINT(); } catch (e) {}
    try { if (window.__SITE_CONTENT_APPLY) window.__SITE_CONTENT_APPLY(); } catch (e) {}
  }

  /* ---------- LOAD: pull latest data from Supabase ---------- */
  var lastSig = null;   // last-seen updated_at; lets the poll skip the heavy row when nothing changed
  function loadFromSupabase(isBoot) {
    var c = client();
    if (!c) { overlay(false); return; }
    setStatus("sync");
    return c.from("site_state").select("data, updated_at").eq("id", "main").maybeSingle()
      .then(function (res) {
        if (res.error) {
          var msg = errText(res.error);
          console.warn("[supa] load error:", msg, res.error);
          setStatus("err", msg);
          overlay(false); return;
        }
        if (res.data && res.data.updated_at) lastSig = res.data.updated_at;
        var d = res.data && res.data.data;
        if (!d || !d.v) { setStatus("live"); overlay(false); return; }   // reachable, nothing published yet
        if (d.v > localV()) {
          window.__supaApplying = true;
          try { localStorage.setItem(CAT_KEY, JSON.stringify(d.catalog || {})); } catch (e) {}
          try { localStorage.setItem(CON_KEY, JSON.stringify(d.content || {})); } catch (e) {}
          setLocalV(d.v);
          var guard = "__supa_rl_" + d.v;
          if (isBoot && !sessionStorage.getItem(guard)) {
            sessionStorage.setItem(guard, "1");
            window.__supaApplying = false;
            location.reload();
            return;
          }
          softApply();                                         // live update, no reload
          window.__supaApplying = false;
          if (!isBoot) toast("Updated to the latest \u2713");
        }
        setStatus("live");
        overlay(false);
      })
      .catch(function (e) { var msg = errText(e); console.warn("[supa] load ex:", msg, e); setStatus("err", msg); overlay(false); });
  }

  /* ---------- PUBLISH: push current data to Supabase ---------- */
  var pubTimer = null;
  window.__supaPublish = function () {
    if (window.__supaApplying || !adminReady) return;
    clearTimeout(pubTimer);
    pubTimer = setTimeout(doPublish, 1200);
  };
  function currentState() {
    var catalog = null;
    // Prefer the live in-memory catalog. localStorage can hold a STALE copy when the
    // browser's quota is full (the new value went to IndexedDB, not localStorage),
    // so reading localStorage first would publish old data.
    if (window.__FLAURA_DATA) { try { catalog = window.__FLAURA_DATA(); } catch (e) {} }
    if (!catalog) { try { catalog = JSON.parse(localStorage.getItem(CAT_KEY)); } catch (e) {} }
    var content = window.__SITE_CONTENT || {};
    return { v: Date.now(), catalog: catalog || {}, content: content };
  }
  function doPublish() {
    var c = client(); if (!c || !adminReady) return;
    var payload = currentState();
    /* SAFETY: never overwrite the live database with an empty state.
       This prevents a blank/half-loaded page from wiping real data. */
    var hasCatalog = !!(payload.catalog && payload.catalog.products && payload.catalog.products.length);
    var hasContent = !!(payload.content && Object.keys(payload.content).length);
    if (!hasCatalog && !hasContent) { console.warn("[supa] publish skipped — empty state guard"); return; }
    setStatus("sync");
    var nowIso = new Date().toISOString();
    c.from("site_state").update({ data: payload, updated_at: nowIso }).eq("id", "main")
      .then(function (res) {
        if (res.error) {
          setStatus("err", errText(res.error));
          toast("Publish failed: " + errText(res.error), true);
          console.warn("[supa] publish error:", errText(res.error), res.error);
        } else {
          setLocalV(payload.v);                              // mark as saved only after the server confirms
          lastSig = nowIso;                                  // our own change — don't re-download it
          setStatus("live");
          toast("Saved & live \u2713");
        }
      })
      .catch(function (e) { setStatus("err", errText(e)); toast("Publish error: " + errText(e), true); });
  }

  /* ---------- MIGRATION: seed Supabase from the baked data once ---------- */
  function migrateIfEmpty() {
    if (migrated) return; var c = client(); if (!c) return;
    c.from("site_state").select("data").eq("id", "main").maybeSingle().then(function (res) {
      var d = res.data && res.data.data;
      if (d && d.v) { migrated = true; return; }            // already has data
      var payload = currentState();
      c.from("site_state").update({ data: payload, updated_at: new Date().toISOString() }).eq("id", "main").then(function (r2) {
        if (r2.error) { toast("Migration failed: " + errText(r2.error), true); }
        else { migrated = true; setLocalV(payload.v); toast("All current data moved to Supabase \u2713"); }
      });
    });
  }

  /* ---------- ADMIN LOGIN (email + password) ---------- */
  function loginHtml() {
    return '<div class="wrap" style="max-width:420px;margin:0 auto;padding:5rem 1.2rem;text-align:center;font-family:inherit">' +
      '<p class="eyebrow" style="letter-spacing:.3em;text-transform:uppercase;color:#c7a45b;font-size:.72rem">Admin</p>' +
      '<h1 style="font-family:Fraunces,serif;font-size:2rem;margin:.4rem 0 1.4rem">Log in to manage</h1>' +
      '<div id="supaLogin">' +
        '<input id="supaEmail" type="email" placeholder="Email" autocomplete="username" style="width:100%;padding:.8rem .9rem;margin-bottom:.7rem;border:1px solid #e6ddcd;border-radius:6px;font-family:inherit;font-size:1rem">' +
        '<input id="supaPass" type="password" placeholder="Password" autocomplete="current-password" style="width:100%;padding:.8rem .9rem;margin-bottom:1rem;border:1px solid #e6ddcd;border-radius:6px;font-family:inherit;font-size:1rem">' +
        '<button id="supaGo" class="btn btn--gold" style="width:100%">Log in</button>' +
        '<p id="supaErr" style="color:#7a1f1f;font-size:.85rem;margin-top:.8rem;min-height:1em"></p>' +
        '<p style="margin-top:1.1rem;font-size:.82rem"><a href="#" id="supaUsePass" style="color:#8a7a63;border-bottom:1px solid #c7a45b;cursor:pointer">Trouble logging in? Use staff passcode</a></p>' +
      '</div></div>';
  }
  function showLogin() {
    var route = document.getElementById("p-admin"); if (!route) return;
    if (document.getElementById("supaLogin")) return;
    route.innerHTML = loginHtml();
    var go = document.getElementById("supaGo");
    function attempt() {
      var c = client(); if (!c) { setErr("Loading… try again in a second."); return; }
      var email = (document.getElementById("supaEmail").value || "").trim();
      var pass = document.getElementById("supaPass").value || "";
      if (!email || !pass) { setErr("Enter email and password."); return; }
      go.disabled = true; go.textContent = "Logging in…";
      c.auth.signInWithPassword({ email: email, password: pass }).then(function (res) {
        go.disabled = false; go.textContent = "Log in";
        if (res.error) { setErr(res.error.message); return; }
        /* success — onAuthStateChange will open the admin */
      }).catch(function (e) { go.disabled = false; go.textContent = "Log in"; setErr(e.message); });
    }
    go.addEventListener("click", attempt);
    document.getElementById("supaPass").addEventListener("keydown", function (e) { if (e.key === "Enter") attempt(); });
    var up = document.getElementById("supaUsePass");
    if (up) up.addEventListener("click", function (e) { e.preventDefault(); try { sessionStorage.setItem("supa_use_passcode", "1"); } catch (_) {} if (window.FLAURA_VIEWS && window.FLAURA_VIEWS.admin) window.FLAURA_VIEWS.admin(); });
  }
  function setErr(m) { var e = document.getElementById("supaErr"); if (e) e.textContent = m || ""; }
  function unlocked() { try { return sessionStorage.getItem("flaura_admin_open") === "1"; } catch (e) { return false; } }
  function usePasscode() { try { return sessionStorage.getItem("supa_use_passcode") === "1"; } catch (e) { return false; } }

  function openAdmin() {
    try { sessionStorage.setItem("flaura_admin_open", "1"); } catch (e) {}
    if (window.FLAURA_VIEWS && window.FLAURA_VIEWS.admin) window.FLAURA_VIEWS.admin();
    addLogoutBtn();
  }
  function addLogoutBtn() {
    setTimeout(function () {
      var tools = document.querySelector("#p-admin .admin-tools");
      if (tools && !document.getElementById("supaLogout")) {
        var b = document.createElement("button");
        b.id = "supaLogout"; b.className = "admin-tool"; b.textContent = "Log out";
        b.addEventListener("click", function () { var c = client(); if (c) c.auth.signOut(); try { sessionStorage.removeItem("flaura_admin_open"); } catch (e) {} location.hash = "#/"; });
        tools.appendChild(b);
      }
    }, 300);
  }

  function guardAdmin() {
    var route = document.getElementById("p-admin");
    if (!route || route.hidden) return;
    if (adminReady) { openAdmin(); return; }
    if (unlocked() || usePasscode()) { if (window.FLAURA_VIEWS && window.FLAURA_VIEWS.admin) window.FLAURA_VIEWS.admin(); addLogoutBtn(); return; }
    showLogin();
  }

  /* ---------- wire up ---------- */
  /* UI wiring runs immediately and does NOT depend on supabase-js loading,
     so the admin login always appears even if the CDN is slow or blocked. */
  function wireUI() {
    window.addEventListener("hashchange", function () { if (location.hash.indexOf("admin") > -1) setTimeout(guardAdmin, 80); });
    var ar = document.getElementById("p-admin");
    if (ar) new MutationObserver(function () { if (!ar.hidden && !adminReady && !unlocked() && !usePasscode() && !document.getElementById("supaLogin")) showLogin(); }).observe(ar, { childList: true });
    if (location.hash.indexOf("admin") > -1) setTimeout(guardAdmin, 120);
  }

  /* CHEAP poll: fetch only the tiny updated_at timestamp. Pull the heavy
     data row ONLY when it actually changed. This slashes egress. */
  function checkForUpdate() {
    if (document.body.classList.contains("ck-editing")) return;
    var c = client(); if (!c) return;
    c.from("site_state").select("updated_at").eq("id", "main").maybeSingle()
      .then(function (res) {
        if (res.error) return;                     // stay quiet on the cheap poll; boot load surfaces hard errors
        var u = res.data && res.data.updated_at;
        if (u && u !== lastSig) { lastSig = u; loadFromSupabase(false); }
      })
      .catch(function () {});
  }

  /* Pull the latest, but never while an admin is mid-edit (would drop unsaved work). */
  function refetch() {
    if (document.body.classList.contains("ck-editing")) return;
    checkForUpdate();
  }

  /* Keep every open tab in sync after boot: realtime push + visibility/focus/poll fallbacks. */
  var liveWired = false;
  function wireLiveSync(c) {
    if (liveWired) return; liveWired = true;
    /* 1) Instant push via Supabase Realtime (needs the site_state table added to the
          supabase_realtime publication; if it isn't, the fallbacks below still deliver). */
    try {
      c.channel("site_state_live")
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "site_state", filter: "id=eq.main" },
            function () { refetch(); })
        .subscribe();
    } catch (e) { console.warn("[supa] realtime unavailable", e); }
    /* 2) Reliable fallbacks — work even if Realtime isn't enabled on the table.
          All go through the cheap timestamp check, so egress stays tiny. */
    document.addEventListener("visibilitychange", function () { if (!document.hidden) refetch(); });
    window.addEventListener("focus", refetch);
    setInterval(function () { if (!document.hidden) refetch(); }, 30000);
  }

  /* ---------- inactivity auto-logout ---------- */
  var IDLE_MS = 30 * 60 * 1000, idleT = null, idleWired = false;
  function doIdleLogout() {
    var c = client(); if (c) { try { c.auth.signOut(); } catch (e) {} }
    try { sessionStorage.removeItem("flaura_admin_open"); } catch (e) {}
    try { sessionStorage.removeItem("supa_use_passcode"); } catch (e) {}
    adminReady = false;
    toast("Logged out due to inactivity \u2014 please log in again", true);
    if (location.hash.indexOf("admin") > -1) showLogin();
  }
  function resetIdle() {
    clearTimeout(idleT);
    if (!adminReady && !unlocked() && !usePasscode()) return;   // only run the clock while logged in
    idleT = setTimeout(doIdleLogout, IDLE_MS);
  }
  function wireIdle() {
    if (idleWired) return; idleWired = true;
    ["mousemove", "keydown", "click", "touchstart", "scroll"].forEach(function (ev) {
      document.addEventListener(ev, resetIdle, { passive: true });
    });
  }

  /* client-dependent parts: retry until supabase-js is available */
  function initClient(tries) {
    var c = client();
    if (!c) { if ((tries || 0) < 40) setTimeout(function () { initClient((tries || 0) + 1); }, 250); else { console.warn("[FLAURA] supabase-js did not load"); overlay(false); } return; }
    wireIdle();
    c.auth.onAuthStateChange(function (ev, session) {
      adminReady = !!session;
      if (ev === "SIGNED_OUT" || (ev === "TOKEN_REFRESHED" && !session)) {
        clearTimeout(idleT);
        try { sessionStorage.removeItem("flaura_admin_open"); } catch (e) {}
        if (location.hash.indexOf("admin") > -1) { toast("Session expired \u2014 please log in again", true); showLogin(); }
        return;
      }
      if (adminReady) { migrateIfEmpty(); resetIdle(); if (location.hash.indexOf("admin") > -1) openAdmin(); }
    });
    c.auth.getSession().then(function (r) { adminReady = !!(r.data && r.data.session); if (adminReady) { resetIdle(); if (location.hash.indexOf("admin") > -1) openAdmin(); } });
    loadFromSupabase(true);
    wireLiveSync(c);
  }

  console.log("%c[FLAURA] build: supabase-live v4", "color:#c7a45b;font-weight:bold");
  overlay(true);
  setTimeout(function () { overlay(false); }, 4000);        // safety: never hang the page
  function boot() { wireUI(); initClient(0); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
