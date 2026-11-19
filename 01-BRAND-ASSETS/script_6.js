
/* ==========================================================
   FLAURA — JOURNAL / BLOG ENGINE (data-driven, injected)
   - Posts live in window.__SITE_CONTENT.__blog so they bake
     into the downloaded file through the existing content-seed
     pipeline (downloadSite already writes window.__SITE_CONTENT
     into #site-content-seed).
   - Renders the #p-blog listing and #p-post detail from data.
   - Adds a "Journal" tool to the admin: add / edit / remove
     posts, plus a hero image per post (upload or link).
   Loads last, after the router + content editor.
   ========================================================== */
(function () {
  "use strict";

  var CKEY = "site_content_v1";              // same store the content editor bakes
  var GATEKEY = "flaura_admin_open", ALTGATE = "whitelily_admin_open";

  function root() {
    if (!window.__SITE_CONTENT || typeof window.__SITE_CONTENT !== "object") window.__SITE_CONTENT = {};
    return window.__SITE_CONTENT;
  }
  function adminOpen() {
    try { return sessionStorage.getItem(GATEKEY) === "1" || sessionStorage.getItem(ALTGATE) === "1"; }
    catch (e) { return false; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }
  function slugify(s) {
    return String(s || "").toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || ("post-" + Date.now());
  }

  /* ---------- seed: the three original posts ---------- */
  var SEED = [
    {
      slug: "candle-care", meta: "Candle care \u00b7 4 min read", date: "",
      title: "Why your candle tunnels, and how to stop it in the first hour",
      excerpt: "Most candles are ruined the very first time they are lit. Here is the one rule that decides whether you get every hour you paid for.",
      image: "",
      body: [
        "You know the look. A deep hole burned straight down the middle, a thick ring of untouched wax stuck to the sides, and a flame that sinks lower every evening until it drowns. That is tunnelling, and it is the single most common way a good candle dies early. It is also almost entirely preventable.",
        "Here is what actually happens. Wax has memory. The very first time you light a candle, it melts outward in a circle, and wherever that melt pool stops is the boundary it will return to for the rest of its life. Stop the first burn early and you have permanently told the candle that its edges are off limits.",
        "## The first burn rule",
        "Light it and leave it until the melted wax reaches the full edge of the mould or jar. In a tea light that takes around thirty minutes. In a ceramic jar it can take two to three hours. It feels wasteful, and it is the most useful thing you will ever do for that candle.",
        "With a shaped candle, a rose or a laddu or a diya, the rule bends slightly. Sculpted pieces are designed to burn from the top down and hold their shape, so let the top surface pool fully and then let it be.",
        "## Trim the wick, every single time",
        "Before each light, take the wick down to roughly 5 mm. A long wick makes a tall, unstable flame that smokes, and that black mark on your wall is not the wax being bad. It is a wick nobody trimmed. If a mushroom of carbon forms on the tip, pinch it off cold and bin it.",
        "## Watch the draught, not the flame",
        "A fan overhead, an open window, a doorway with traffic. Moving air pushes the flame sideways, the melt pool goes uneven, and one side of the candle collapses. Put the candle somewhere still, on a flat heat-safe surface, away from anything that catches.",
        "## Know when to put it out",
        "Four hours is the sensible ceiling for any candle. Past that, the wax overheats, the fragrance burns off rather than lifting, and the container gets hotter than it should. Snuff it out rather than blowing, which sends soot and a smoke plume across the room.",
        "## Storing it between burns",
        "Soy is soft and Indian summers are not gentle. Keep candles out of direct sunlight and away from a hot window sill, or the shape will sag before the wick is ever lit. A cupboard shelf is perfect. Sealed jars keep their scent for a year or more.",
        "Do those six things and a Flaura candle will give you every hour it was built for, burning flat, edge to edge, right down to the base."
      ].join("\n\n")
    },
    {
      slug: "soy-vs-paraffin", meta: "Materials \u00b7 5 min read", date: "",
      title: "Soy wax vs paraffin: what the label is not telling you",
      excerpt: "Burn time, soot, scent throw and price. An honest comparison from people who work with both and only sell one.",
      image: "",
      body: [
        "Almost every candle sold in India is one of two things: paraffin, a by-product of refining crude oil, or soy, a wax pressed from soybean oil. They look identical on a shelf. They behave nothing alike once you light them.",
        "We only sell soy, so read this knowing where we stand. But the case for it is not sentimental, it is mechanical, and the differences are easy to see for yourself.",
        "## Burn time",
        "Soy melts at a lower temperature than paraffin, roughly 50 degrees Celsius against 60 or higher. A cooler melt pool means the wax is consumed more slowly, so gram for gram a soy candle simply lasts longer. The same wax gives you more evenings.",
        "## Soot",
        "This is the one people notice first. Paraffin burns with a heavier, sootier flame, and over months that shows up as grey shadows above a candle shelf and a black film inside the jar. Natural soy with a cotton wick burns far cleaner. It is not literally zero, no flame is, but the difference on a white wall after a season is obvious.",
        "## Scent throw",
        "Here paraffin has a genuine advantage, and it is worth being honest about. The hotter melt pool pushes fragrance out faster and harder. That is why a cheap paraffin candle can fill a room in ten minutes, and also why it can give you a headache in thirty.",
        "Soy releases fragrance more slowly and evenly. It takes longer to reach the corners of a room, but it stays pleasant for hours instead of shouting once and burning off. If you want a scent that is still there at the end of the evening, this is the trade you want.",
        "## Price",
        "Soy costs more per kilo. Every honest soy brand pays that, and there are only two ways to hide it: quietly blend in paraffin, or charge properly. We chose to keep the batches small and the prices printed rather than dilute the wax. Our \u20b930 laddu candle is the same soy as our \u20b9299 bouquet.",
        "None of this means paraffin is evil. It means you should know which one you are holding, and pay accordingly. If a candle is going to sit next to someone you love for three hours an evening, we think that is worth the extra rupees a kilo."
      ].join("\n\n")
    },
    {
      slug: "gifting-guide", meta: "Gifting \u00b7 4 min read", date: "",
      title: "What to gift when flowers feel too small and jewellery too much",
      excerpt: "A practical guide to picking a candle by occasion, budget and how well you know the person.",
      image: "",
      body: [
        "Gifting goes wrong in a predictable way. Flowers are safe but they are gone by Thursday. Anything expensive carries a message you may not have meant to send. What most people actually want is something in between: personal, kept for a while, and clearly chosen rather than grabbed.",
        "Candles land in that gap, but only if you pick the right one. Here is how we would choose, sorted by the thing that actually decides it: how well you know them.",
        "## You barely know them",
        "A colleague, a client, a friend's parent. Go for shape and craft, not scent. Fragrance is personal and a strong one on someone you do not know is a small gamble. A set of tea lights at \u20b9120 or a box of laddu candles at \u20b9120 reads as thoughtful and asks nothing of them.",
        "## You know them well",
        "Now you can pick a scent, and this is where a candle stops being generic. Think about their actual home rather than what you like. A bouquet candle at \u20b9299 works because it is a flower arrangement that does not die, and it photographs beautifully the moment they open the box.",
        "## You love them",
        "Go for the one that gets kept. Ceramic jars and trays outlive the wax entirely, and that pot on their shelf becomes a small daily reminder for years. Message tea lights spelled into a word do the same job with more nerve.",
        "## Three mistakes worth avoiding",
        "First, do not buy a heavy scent for a small flat. Second, do not gift one candle to a family of six; a box of small pieces travels around the house far better. Third, do not leave it to the last two days. Handmade candles need to be poured and cured, and the good moulds sell out first around Diwali.",
        "If you are still stuck, tell us the occasion and your budget on WhatsApp. We will send two or three options with real photos, usually within the hour, and we will happily tell you if the cheaper one is the better gift."
      ].join("\n\n")
    }
  ];

  /* ---------- data layer ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) { return {}; } }
  function getPosts() {
    var r = root();
    if (Array.isArray(r.__blog)) return r.__blog;
    // hydrate from localStorage store if present
    var ls = loadStore();
    if (ls && Array.isArray(ls.__blog)) { r.__blog = ls.__blog; return r.__blog; }
    r.__blog = SEED.map(function (p) { return Object.assign({}, p); });
    return r.__blog;
  }
  function savePosts(posts) {
    var r = root();
    r.__blog = posts;
    try {
      var store = loadStore();
      store.__blog = posts;
      localStorage.setItem(CKEY, JSON.stringify(store));
    } catch (e) {}
    // keep window.__SITE_CONTENT (what downloadSite bakes) in sync too
    r.__blog = posts;
  }
  function bySlug(s) { return getPosts().filter(function (p) { return p.slug === s; })[0]; }

  /* ---------- markdown-lite for post body ---------- */
  function bodyHtml(text) {
    var blocks = String(text || "").split(/\n{2,}/);
    return blocks.map(function (b) {
      b = b.trim(); if (!b) return "";
      if (b.indexOf("## ") === 0) return "<h2>" + esc(b.slice(3).trim()) + "</h2>";
      if (b.indexOf("# ") === 0) return "<h2>" + esc(b.slice(2).trim()) + "</h2>";
      return "<p>" + esc(b).replace(/\n/g, "<br>") + "</p>";
    }).join("\n");
  }

  /* ---------- listing (#p-blog) ---------- */
  function listingHtml() {
    var posts = getPosts();
    var cards = posts.length ? posts.map(function (p) {
      var hero = p.image
        ? '<div class="post-hero"><img src="' + esc(p.image) + '" alt="" loading="lazy"></div>'
        : "";
      return '<a class="post" href="#/post/' + esc(p.slug) + '">' + hero +
        '<div class="post-body">' +
          '<p class="post-meta">' + esc(p.meta || "Journal") + (p.date ? ' \u00b7 ' + esc(p.date) : "") + '</p>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p>' + esc(p.excerpt || "") + '</p>' +
          '<span class="read">Read the guide</span>' +
        '</div></a>';
    }).join("") : '<p class="grid-empty">No journal posts yet.</p>';

    return '' +
      '<section class="page-head"><div class="wrap">' +
        '<p class="crumb">Home \u00b7 Journal</p>' +
        '<h1 style="font-size:clamp(2.2rem,4vw,3.4rem)">The Flaura Journal</h1>' +
        '<p>Everything we have learned at the melting pot, written down. No filler posts, no borrowed listicles. Just what actually helps your candle burn better and your gift land right.</p>' +
      '</div></section>' +
      '<section class="section"><div class="wrap"><div class="posts">' + cards + '</div></div></section>' +
      '<section class="band"><div class="wrap">' +
        '<div class="wick" aria-hidden="true"></div>' +
        '<h2>Have a question we have not answered?</h2>' +
        '<p>Ask it on WhatsApp. If it turns out other people are asking the same thing, it becomes the next post.</p>' +
        '<p style="margin-top:1.8rem"><a class="btn btn--wa" data-wa="Hi Flaura! I have a question about your candles: "><svg class="ico"><use href="#wa"></use></svg>Ask us anything</a></p>' +
      '</div></section>';
  }

  /* ---------- detail (#p-post) ---------- */
  function postHtml(p) {
    var posts = getPosts();
    var others = posts.filter(function (x) { return x.slug !== p.slug; }).slice(0, 2);
    var more = others.length
      ? '<section class="section"><div class="wrap"><p class="eyebrow">Keep reading</p><h2 style="margin-bottom:2rem">More from the journal</h2><div class="posts">' +
          others.map(function (o) {
            return '<a class="post" href="#/post/' + esc(o.slug) + '"><div class="post-body">' +
              '<p class="post-meta">' + esc(o.meta || "Journal") + '</p><h3>' + esc(o.title) + '</h3>' +
              '<p>' + esc(o.excerpt || "") + '</p><span class="read">Read the guide</span></div></a>';
          }).join("") +
        '</div></div></section>'
      : "";
    var hero = p.image
      ? '<div class="wrap" style="margin-top:1.5rem"><img src="' + esc(p.image) + '" alt="" style="width:100%;border-radius:10px;display:block"></div>'
      : "";
    return '' +
      '<section class="page-head"><div class="wrap">' +
        '<p class="crumb"><a href="#/blog">Journal</a> \u00b7 ' + esc((p.meta || "").split("\u00b7")[0].trim() || "Post") + '</p>' +
        '<h1 style="font-size:clamp(2rem,4vw,3.2rem);max-width:20ch">' + esc(p.title) + '</h1>' +
        '<p class="post-meta">' + esc(p.meta || "") + (p.date ? ' \u00b7 ' + esc(p.date) : "") + '</p>' +
      '</div></section>' + hero +
      '<section class="section"><div class="wrap" style="max-width:720px"><div class="article">' +
        bodyHtml(p.body) +
      '</div></div></section>' + more +
      '<section class="band"><div class="wrap">' +
        '<div class="wick" aria-hidden="true"></div>' +
        '<h2>Ready to light one?</h2>' +
        '<p style="margin-top:1.4rem"><a class="btn btn--gold" href="#/shop">Shop the candles</a></p>' +
      '</div></section>';
  }

  /* ---------- register router views ---------- */
  window.FLAURA_VIEWS = window.FLAURA_VIEWS || {};
  window.FLAURA_VIEWS.blog = function () {
    var host = document.getElementById("p-blog");
    if (host) { host.innerHTML = listingHtml(); wireWa(host); }
    return "The Flaura Journal";
  };
  window.FLAURA_VIEWS.post = function (slug) {
    var p = slug ? bySlug(slug) : null;
    var host = document.getElementById("p-post");
    if (!p) { location.hash = "#/blog"; return null; }
    if (host) { host.innerHTML = postHtml(p); wireWa(host); }
    return p.title + " \u00b7 Flaura Journal";
  };

  /* wire WhatsApp links inside freshly rendered blog HTML */
  function wireWa(scope) {
    var f = window.FLAURA || {};
    var phone = (f.phone || f.whatsapp || "").toString().replace(/[^0-9]/g, "");
    (scope || document).querySelectorAll("[data-wa]").forEach(function (el) {
      var msg = el.getAttribute("data-wa") || "";
      el.setAttribute("href", "https://wa.me/" + phone + "?text=" + encodeURIComponent(msg));
      el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener");
    });
  }

  /* redirect the three original static links to the data route */
  var OLD = { "blog-candle-care": "candle-care", "blog-soy-vs-paraffin": "soy-vs-paraffin", "blog-gifting-guide": "gifting-guide" };
  window.addEventListener("hashchange", redirectOld);
  function redirectOld() {
    var h = (location.hash || "").replace(/^#\/?/, "").split("/")[0];
    if (OLD[h]) location.replace("#/post/" + OLD[h]);
  }
  redirectOld();

  /* ==========================================================
     ADMIN — "Journal" tool
     ========================================================== */
  var CSS = document.createElement("style");
  CSS.textContent =
    '.jr-field{margin-bottom:1rem}' +
    '.jr-field label{display:block;font-size:.8rem;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-soft,#8a7a63);margin-bottom:.35rem}' +
    '.jr-field input,.jr-field textarea{width:100%;padding:.6rem .7rem;border:1px solid var(--line,#e6ddcd);border-radius:4px;font-family:inherit;font-size:.9rem;background:var(--paper,#fff);color:inherit}' +
    '.jr-field textarea{min-height:220px;resize:vertical;line-height:1.5}' +
    '.jr-hint{font-size:.76rem;color:var(--ink-soft,#8a7a63);margin-top:.3rem}' +
    '.jr-row{display:flex;gap:.7rem;flex-wrap:wrap;align-items:center}' +
    '.jr-list{border:1px solid var(--line,#e6ddcd);border-radius:6px;overflow:hidden;margin-bottom:1.2rem}' +
    '.jr-item{display:flex;gap:.7rem;align-items:center;padding:.7rem .9rem;border-bottom:1px solid var(--line,#e6ddcd);cursor:pointer;background:var(--paper,#fff)}' +
    '.jr-item:last-child{border-bottom:0}.jr-item:hover{background:var(--cream,#faf6ee)}' +
    '.jr-item.is-on{background:var(--cream,#faf6ee)}' +
    '.jr-item img{width:44px;height:44px;object-fit:cover;border-radius:4px;background:var(--cream,#faf6ee)}' +
    '.jr-item .jr-noimg{width:44px;height:44px;border-radius:4px;background:var(--cream,#faf6ee);display:grid;place-items:center;font-size:.6rem;color:var(--ink-soft,#8a7a63)}' +
    '.jr-item b{margin-left:auto;font-weight:400;font-size:.75rem;color:var(--ink-soft,#8a7a63)}' +
    '.jr-thumb{width:100%;max-height:150px;object-fit:cover;border-radius:6px;margin-top:.4rem;display:block}';
  document.head.appendChild(CSS);

  var editingSlug = null;

  function toolJournal() {
    var host = document.getElementById("admMain"); if (!host) return;
    highlightTool();
    var posts = getPosts();
    var rows = posts.map(function (p) {
      var thumb = p.image
        ? '<img src="' + esc(p.image) + '" alt="">'
        : '<span class="jr-noimg">no img</span>';
      return '<div class="jr-item' + (p.slug === editingSlug ? " is-on" : "") + '" data-slug="' + esc(p.slug) + '">' +
        thumb + '<span>' + esc(p.title || "(untitled)") + '</span><b>edit &rsaquo;</b></div>';
    }).join("") || '<div class="jr-item"><span>No posts yet. Add your first one below.</span></div>';

    host.innerHTML =
      '<div class="admin-card">' +
        '<h2>Journal posts</h2>' +
        '<p class="admin-hint">Add, edit or remove blog posts. Each post can have a hero image. After changes, hit <b>Download updated site file</b> below and upload it to publish.</p>' +
        '<div class="jr-list" id="jrList">' + rows + '</div>' +
        '<button class="btn btn--sm" id="jrNew">+ New post</button>' +
        '<div id="jrForm"></div>' +
      '</div>';

    document.getElementById("jrList").addEventListener("click", function (e) {
      var it = e.target.closest(".jr-item"); if (!it || !it.dataset.slug) return;
      editingSlug = it.dataset.slug; renderForm(bySlug(editingSlug)); markList();
    });
    document.getElementById("jrNew").addEventListener("click", function () {
      editingSlug = null; markList();
      renderForm({ slug: "", title: "", meta: "", excerpt: "", date: "", image: "", body: "" });
    });
  }

  function markList() {
    document.querySelectorAll("#jrList .jr-item").forEach(function (it) {
      it.classList.toggle("is-on", it.dataset.slug === editingSlug);
    });
  }

  function renderForm(p) {
    var wrap = document.getElementById("jrForm"); if (!wrap) return;
    var isNew = !p.slug;
    wrap.innerHTML =
      '<div style="border-top:1px solid var(--line,#e6ddcd);margin-top:1.2rem;padding-top:1.2rem">' +
        '<h2 style="margin:0 0 1rem">' + (isNew ? "New post" : "Edit post") + '</h2>' +
        field("jrTitle", "Title", p.title, false) +
        field("jrMeta", "Category / read time", p.meta, false, "e.g. Candle care \u00b7 4 min read") +
        field("jrDate", "Date (optional)", p.date, false, "e.g. Jul 2026") +
        field("jrExcerpt", "Short summary (shown on the listing)", p.excerpt, true, "", 2) +
        '<div class="jr-field"><label>Hero image (optional)</label>' +
          '<div class="jr-row">' +
            '<button class="btn btn--ghost btn--sm" id="jrPickBtn" type="button">Upload image</button>' +
            '<button class="btn btn--ghost btn--sm" id="jrUrlBtn" type="button">Paste link</button>' +
            '<button class="btn btn--ghost btn--sm" id="jrClearImg" type="button">Remove</button>' +
            '<input type="file" id="jrPick" accept="image/*" style="display:none">' +
          '</div>' +
          '<img class="jr-thumb" id="jrThumb" style="' + (p.image ? "" : "display:none") + '" src="' + esc(p.image || "") + '" alt="">' +
        '</div>' +
        '<div class="jr-field"><label>Body</label>' +
          '<textarea id="jrBody">' + esc(p.body || "") + '</textarea>' +
          '<p class="jr-hint">Leave a blank line between paragraphs. Start a line with <b>## </b> to make it a heading.</p>' +
        '</div>' +
        '<div class="jr-row" style="margin-top:.6rem">' +
          '<button class="btn btn--gold btn--sm" id="jrSave" type="button">' + (isNew ? "Add post" : "Save changes") + '</button>' +
          (isNew ? "" : '<button class="btn btn--ghost btn--sm" id="jrDel" type="button">Delete post</button>') +
          '<span class="admin-note" id="jrNote"></span>' +
        '</div>' +
      '</div>';

    var draftImg = { v: p.image || "" };
    var thumb = document.getElementById("jrThumb");
    function setImg(src) {
      draftImg.v = src || "";
      if (src) { thumb.src = src; thumb.style.display = "block"; }
      else { thumb.removeAttribute("src"); thumb.style.display = "none"; }
    }
    document.getElementById("jrPickBtn").addEventListener("click", function () { document.getElementById("jrPick").click(); });
    document.getElementById("jrPick").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f || !/^image\//.test(f.type)) return;
      window.__putImage(f, function (u) { setImg(u); });
    });
    document.getElementById("jrUrlBtn").addEventListener("click", function () {
      var u = window.prompt("Paste an image link (https://...)", draftImg.v || "");
      if (u !== null) setImg(u.trim());
    });
    document.getElementById("jrClearImg").addEventListener("click", function () { setImg(""); });

    document.getElementById("jrSave").addEventListener("click", function () {
      var posts = getPosts().slice();
      var title = document.getElementById("jrTitle").value.trim();
      if (!title) { note("Give the post a title first."); return; }
      var rec = {
        title: title,
        meta: document.getElementById("jrMeta").value.trim() || "Journal",
        date: document.getElementById("jrDate").value.trim(),
        excerpt: document.getElementById("jrExcerpt").value.trim(),
        image: draftImg.v,
        body: document.getElementById("jrBody").value
      };
      if (isNew) {
        var base = slugify(title), s = base, n = 2;
        while (posts.some(function (x) { return x.slug === s; })) { s = base + "-" + (n++); }
        rec.slug = s;
        posts.unshift(rec);
        editingSlug = rec.slug;
      } else {
        rec.slug = p.slug;
        posts = posts.map(function (x) { return x.slug === p.slug ? rec : x; });
      }
      savePosts(posts);
      refreshLive();
      toolJournal();
      note(isNew ? "Post added. Download the site file to publish." : "Post saved. Download the site file to publish.");
    });

    var del = document.getElementById("jrDel");
    if (del) del.addEventListener("click", function () {
      if (!window.confirm("Delete this post? This cannot be undone once published.")) return;
      var posts = getPosts().filter(function (x) { return x.slug !== p.slug; });
      savePosts(posts);
      editingSlug = null;
      refreshLive();
      toolJournal();
      note("Post deleted. Download the site file to publish.");
    });
  }

  function field(id, label, val, area, ph, rows) {
    ph = ph || "";
    if (area) return '<div class="jr-field"><label>' + label + '</label><textarea id="' + id + '" rows="' + (rows || 2) + '" placeholder="' + esc(ph) + '">' + esc(val || "") + '</textarea></div>';
    return '<div class="jr-field"><label>' + label + '</label><input id="' + id + '" value="' + esc(val || "") + '" placeholder="' + esc(ph) + '"></div>';
  }
  function note(msg) {
    var n = document.getElementById("jrNote") || document.getElementById("admNote");
    if (n) n.textContent = msg || "";
  }
  function highlightTool() {
    document.querySelectorAll(".admin-tool").forEach(function (b) {
      b.style.background = b.dataset.tool === "journal" ? "var(--cream,#faf6ee)" : "";
    });
  }

  /* if the journal page is currently showing, re-render it after edits */
  function refreshLive() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var page = h.split("/")[0];
    if (page === "blog" && window.FLAURA_VIEWS.blog) window.FLAURA_VIEWS.blog();
    if (page === "post" && window.FLAURA_VIEWS.post) window.FLAURA_VIEWS.post(h.split("/")[1]);
  }

  /* ---------- inject the "Journal" admin tool button ---------- */
  function injectTool() {
    var tools = document.querySelector("#p-admin .admin-tools");
    if (!tools || tools.querySelector('[data-tool="journal"]')) return;
    var b = document.createElement("button");
    b.className = "admin-tool"; b.dataset.tool = "journal";
    b.innerHTML = "Journal / blog posts";
    // place it right after the "Edit site content" button
    var content = tools.querySelector('[data-tool="content"]');
    if (content && content.nextSibling) tools.insertBefore(b, content.nextSibling);
    else tools.appendChild(b);
    b.addEventListener("click", toolJournal);
  }

  // admin route swaps innerHTML, so re-inject on each navigation
  var mo = new MutationObserver(function () { if (document.getElementById("p-admin") && !document.getElementById("p-admin").hidden) injectTool(); });
  var adminRoot = document.getElementById("p-admin");
  if (adminRoot) mo.observe(adminRoot, { childList: true, subtree: true });
  window.addEventListener("hashchange", function () { setTimeout(injectTool, 60); });
  setTimeout(injectTool, 400);

  /* make sure posts exist in the store on first load so download bakes them */
  getPosts();
})();
