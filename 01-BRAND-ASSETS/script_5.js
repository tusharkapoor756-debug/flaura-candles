
/* ==========================================================
   Flaura — site behaviour
   >>> CHANGE ONLY THIS LINE: your WhatsApp business number
       Format: country code + number, no +, no spaces.
   ========================================================== */
const FLAURA = {
  whatsapp: "919999217589",
  instagram: "https://instagram.com/flaura_co",
  facebook: "https://www.facebook.com/",
  email: "hello@flaura.co",
  upiId: "flaura@upi",
  upiName: "Flaura Candles"
};

/* Build a wa.me link with a pre-filled message */
function waLink(message) {
  return "https://wa.me/" + FLAURA.whatsapp + "?text=" + encodeURIComponent(message);
}

document.addEventListener("DOMContentLoaded", function () {
  /* ---- Buy on WhatsApp buttons -------------------------------------
     Any element with data-product (and optional data-price) opens
     WhatsApp with the product name pre-written.                       */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-product]");
    if (!el) return;
    e.preventDefault();
    var name = el.dataset.product;
    var price = el.dataset.price ? " (" + el.dataset.price + ")" : "";
    var msg =
      "Hi Flaura! \u{1F56F}\uFE0F\n\nI'd like to order: " + name + price +
      "\nQuantity: \nDeliver to (city & pincode): \n\nPlease share availability and payment details.";
    window.open(waLink(msg), "_blank", "noopener");
  });

  /* ---- Generic WhatsApp links (header, footer, float) ---- */
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    var custom = el.dataset.wa;
    el.setAttribute(
      "href",
      waLink(custom || "Hi Flaura! I found you on your website and I'd like to know more about your candles.")
    );
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  /* ---- Social links from config ---- */
  document.querySelectorAll("[data-ig]").forEach(function (el) { el.href = FLAURA.instagram; });
  document.querySelectorAll("[data-fb]").forEach(function (el) { el.href = FLAURA.facebook; });
  document.querySelectorAll("[data-mail]").forEach(function (el) { el.href = "mailto:" + FLAURA.email; });

  /* ---- Mobile nav ---- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    });
  }

  /* ---- Shop filters ---- */
  var chips = document.querySelectorAll(".chip");
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var pick = chip.dataset.filter;
        chips.forEach(function (c) { c.classList.toggle("is-active", c === chip); });
        document.querySelectorAll("[data-cat]").forEach(function (card) {
          var show = pick === "all" || card.dataset.cat.indexOf(pick) > -1;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---- Contact form -> WhatsApp ---- */
  var form = document.querySelector("#enquiry");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var msg =
        "Hi Flaura! New enquiry from your website.\n\n" +
        "Name: " + (d.get("name") || "") + "\n" +
        "City: " + (d.get("city") || "") + "\n" +
        "Looking for: " + (d.get("topic") || "") + "\n" +
        "Message: " + (d.get("message") || "");
      window.open(waLink(msg), "_blank", "noopener");
      showToast("Opening WhatsApp with your enquiry.");
      form.reset();
    });
  }

  /* ---- Toast ---- */
  function showToast(text) {
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = text;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("is-up"); });
    setTimeout(function () {
      t.classList.remove("is-up");
      setTimeout(function () { t.remove(); }, 500);
    }, 3200);
  }

  /* ---- Reveal on scroll ---- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---- Footer year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});

/* ==========================================================
   Flaura — shop engine
   Catalogue, product pages, cart, personalization, checkout,
   and a passcode-gated admin for products / images / offers /
   pricing / the payment QR.

   Catalogue lives in the JSON block id "flaura-catalog".
   Admin edits are saved in this browser, then baked back into a
   fresh site file with "Download updated site file".
   ========================================================== */
(function () {
  "use strict";

  var IMG_KEY = "flaura_catalog_v2";
  var GATE_KEY = "flaura_admin_open";
  var CART_KEY = "flaura_cart_v1";
  /* Admin passcode stored as a hash, not plain text. Default: flaura2026.
     Change it from inside the admin. */
  var PASS_HASH = "9fd46f2e";

  function hash(str) {
    var x = 5381;
    for (var i = 0; i < str.length; i++) x = (((x * 33) ^ str.charCodeAt(i)) >>> 0);
    return x.toString(16);
  }

  /* ---------- load catalogue (base + saved overrides) ---------- */
  var BASE = { cats: [], products: [] };
  try { BASE = JSON.parse(document.getElementById("flaura-catalog").textContent); } catch (e) {}

  function loadSaved() { try { return JSON.parse(localStorage.getItem(IMG_KEY)); } catch (e) { return null; } }
  function persist() { try { localStorage.setItem(IMG_KEY, JSON.stringify(DATA)); return true; } catch (e) { return false; } }

  var DATA = loadSaved() || JSON.parse(JSON.stringify(BASE));
  if (!DATA.cats) DATA.cats = BASE.cats.slice();
  /* bridge for Supabase sync (read/write the live catalog from outside this IIFE) */
  window.__FLAURA_DATA = function () { return DATA; };
  window.__FLAURA_SET_DATA = function (d) { if (d && typeof d === "object") { DATA = d; if (!DATA.cats) DATA.cats = BASE.cats.slice(); persist(); } };

  function products() { return DATA.products; }
  var FRAG_DEFAULT = ["Vanilla", "Lavender", "Sandalwood", "Sweet Blossom", "Ocean Bliss", "Coffee", "Jesmin", "Rose"];
  function fragrances() { var f = window.__SITE_CONTENT && window.__SITE_CONTENT.__fragrances; return (Array.isArray(f) && f.length) ? f : FRAG_DEFAULT; }
  function cats() { return DATA.cats; }
  function bySlug(s) { return DATA.products.filter(function (p) { return p.slug === s; })[0]; }
  function catName(slug) { var c = cats().filter(function (x) { return x.slug === slug; })[0]; return c ? c.name : slug; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function money(p) {
    if (p.price && String(p.price).indexOf("₹") === 0) return p.price;
    if (p.price) return "₹" + p.price;
    return "Price on request";
  }
  function isFixed(p) { return p.price && /₹?\s*\d/.test(String(p.price)); }

  /* ---------- cart ---------- */
  var CART = [];
  try { CART = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { CART = []; }
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(CART)); } catch (e) {} paintCartCount(); }
  function cartCount() { return CART.reduce(function (n, l) { return n + l.qty; }, 0); }
  function addToCart(slug, qty, note) {
    var p = bySlug(slug); if (!p) return;
    var key = slug + "|" + (note || "");
    var line = CART.filter(function (l) { return l.key === key; })[0];
    if (line) line.qty += qty;
    else CART.push({ key: key, slug: slug, qty: qty, note: note || "" });
    saveCart();
    toast(qty + " added to your list");
  }
  function setQty(key, qty) {
    CART = CART.map(function (l) { return l.key === key ? Object.assign(l, { qty: qty }) : l; })
               .filter(function (l) { return l.qty > 0; });
    saveCart();
  }
  function removeLine(key) { CART = CART.filter(function (l) { return l.key !== key; }); saveCart(); }
  function clearCart() { CART = []; saveCart(); }

  function paintCartCount() {
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      var n = cartCount();
      el.textContent = n;
      el.classList.toggle("is-empty", n === 0);
    });
  }

  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("is-up");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("is-up"); }, 2200);
  }

  /* ---------- card + grid ---------- */
  function cardHtml(p) {
    var sale = /save|off|% /i.test(p.tag || "");
    return '' +
      '<article class="pcard" data-cat="' + esc(p.cat) + '">' +
        '<a class="pcard-media" href="#/product/' + p.slug + '" aria-label="' + esc(p.name) + '">' +
          '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" ' +
            'onerror="this.classList.add(\'img-miss\')">' +
          '<span class="pcard-peek">View details</span>' +
        "</a>" +
        '<div class="pcard-body">' +
          (p.tag ? '<span class="tag' + (sale ? " tag--sale" : "") + '">' + esc(p.tag) + "</span>" : "") +
          '<h3><a href="#/product/' + p.slug + '">' + esc(p.name) + "</a></h3>" +
          '<p class="pcard-cat">' + esc(catName(p.cat)) + "</p>" +
          '<div class="price">' + priceHtml(p) + "</div>" +
          '<p class="card-delivery">Delivery charges excluded.</p>' +
          '<a class="btn btn--wa btn--block" href="#/product/' + p.slug + '">' +
            (isFixed(p) ? "View & add" : "View & enquire") + "</a>" +
        "</div>" +
      "</article>";
  }
  function priceHtml(p) {
    var out = '<b>' + esc(money(p)) + "</b>";
    if (p.mrp) out += "<s>₹" + esc(String(p.mrp).replace("₹", "")) + "</s>";
    return out;
  }

  function renderGrid(host, list) {
    host.innerHTML = list.length
      ? list.map(cardHtml).join("")
      : '<p class="grid-empty">Nothing here yet.</p>';
  }

  function paintHomeBest() {
    var host = document.querySelector('[data-cards="best"]');
    if (host) renderGrid(host, products().slice(0, 8));
  }

  /* ==========================================================
     SHOP PAGE — category tabs + grid
     ========================================================== */
  function shopHtml() {
    var chips = '<button class="chip is-active" data-filter="all">All</button>' +
      cats().map(function (c) {
        return '<button class="chip" data-filter="' + c.slug + '">' + esc(c.name) + "</button>";
      }).join("");
    return '' +
      '<div class="wrap page-head">' +
        '<p class="eyebrow">The shop</p>' +
        '<h1>Every candle we pour</h1>' +
        '<p class="lede">Tap any piece for photos, sizes and personalization. Fixed-price items can go straight to your list, made-to-order pieces open a WhatsApp enquiry.</p>' +
      "</div>" +
      '<div class="wrap"><div class="chips" id="shopChips">' + chips + "</div>" +
        '<div class="grid grid--3" data-cards="all" id="shopGrid" style="margin-top:2rem"></div>' +
      "</div>";
  }

  function mountShop() {
    var grid = document.getElementById("shopGrid");
    if (!grid) return;
    function apply(f) {
      var list = f === "all" ? products() : products().filter(function (p) {
        return (p.cat + " " + (p.cats || "")).split(" ").indexOf(f) > -1;
      });
      renderGrid(grid, list);
    }
    var chips = document.getElementById("shopChips");
    chips.addEventListener("click", function (e) {
      var c = e.target.closest(".chip");
      if (!c) return;
      chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("is-active"); });
      c.classList.add("is-active");
      apply(c.dataset.filter);
    });
    var m = (location.hash || "").match(/^#\/shop\/([a-z-]+)/);
    var want = m ? m[1] : "all";
    var chip = chips.querySelector('.chip[data-filter="' + want + '"]') || chips.querySelector(".chip");
    chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("is-active"); });
    chip.classList.add("is-active");
    apply(chip.dataset.filter);
  }

  /* ==========================================================
     PRODUCT PAGE
     ========================================================== */
  function productHtml(p) {
    var related = products().filter(function (x) { return x.slug !== p.slug && x.cat === p.cat; }).slice(0, 3);
    if (related.length < 3) related = products().filter(function (x) { return x.slug !== p.slug; }).slice(0, 3);
    var fixed = isFixed(p);

    return '' +
      '<nav class="crumb wrap"><a href="#/">Home</a> <span>·</span> <a href="#/shop">Shop</a> <span>·</span> ' +
        '<a href="#/shop/' + p.cat + '">' + esc(catName(p.cat)) + "</a> <span>·</span> " + esc(p.name) + "</nav>" +
      '<div class="wrap prod">' +
        '<div class="prod-gallery">' +
          '<div class="prod-frame" id="prodFrame">' +
            '<img id="prodMain" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" onerror="this.classList.add(\'img-miss\')">' +
            '<span class="prod-hint">Hover to zoom · tap to open</span>' +
          "</div>" +
          (p.images.length > 1 ? '<div class="prod-thumbs" id="prodThumbs">' +
            p.images.map(function (src, i) {
              return '<button class="thumb' + (i === 0 ? " is-on" : "") + '" data-i="' + i + '">' +
                '<img src="' + esc(src) + '" alt="" loading="lazy" onerror="this.classList.add(\'img-miss\')"></button>';
            }).join("") + "</div>" : "") +
        "</div>" +

        '<div class="prod-info">' +
          '<p class="eyebrow">' + esc(catName(p.cat)) + "</p>" +
          (p.tag ? '<span class="tag' + (/save|off|%/i.test(p.tag) ? " tag--sale" : "") + '">' + esc(p.tag) + "</span>" : "") +
          "<h1>" + esc(p.name) + "</h1>" +
          '<div class="price price--lg">' + priceHtml(p) + "</div>" +
          '<p class="delivery-note">Delivery charges excluded.</p>' +
          '<p class="lede">' + esc(p.desc || "Handmade soy wax, poured to order.") + "</p>" +
          (p.dim ? '<p class="prod-dim"><b>Size</b> · ' + esc(p.dim) + "</p>" : "") +

          '<div class="perso frag-block">' +
            '<label class="perso-label">Choose your fragrance</label>' +
            '<select id="fragSelect" class="frag-select">' +
              fragrances().map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + "</option>"; }).join("") +
            "</select>" +
            '<p class="frag-note">If you require any other fragrance, please contact us on WhatsApp.</p>' +
          "</div>" +

          (p.personalize ?
            '<div class="perso">' +
              '<label class="perso-label">Personalize this <span>optional</span></label>' +
              '<input id="persoInput" type="text" maxlength="80" placeholder="Colour, a name to add, or a note">' +
            "</div>" : "") +

          '<div class="qtyrow">' +
            '<div class="qty"><button data-q="-1" aria-label="Less">−</button>' +
            '<input id="qtyIn" type="text" inputmode="numeric" value="1"><button data-q="1" aria-label="More">+</button></div>' +
            (fixed
              ? '<button class="btn btn--gold btn--block" id="addBtn">Add to list</button>'
              : '<button class="btn btn--gold btn--block" id="enqBtn">Enquire on WhatsApp</button>') +
          "</div>" +
          (fixed ? '<a class="btn btn--ghost btn--block" id="buyNow">Add and go to list</a>' : "") +

          '<ul class="prod-specs">' +
            "<li><span>Wax</span><b>100% natural soy</b></li>" +
            (p.dim ? "<li><span>Size</span><b>" + esc(p.dim) + "</b></li>" : "") +
            "<li><span>Made</span><b>Poured to order, 2 to 5 days</b></li>" +
            "<li><span>Personalize</span><b>" + (p.personalize ? "Yes, add your note above" : "Standard finish") + "</b></li>" +
          "</ul>" +
          '<div class="prod-assure">' +
            "<div><b>Poured to order</b><span>Nothing sits in a warehouse</span></div>" +
            "<div><b>Packed for the post</b><span>Broken pieces replaced free</span></div>" +
            "<div><b>Pan India delivery</b><span>3 to 6 days after dispatch</span></div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<section class="section section--soft"><div class="wrap">' +
        '<div class="center"><div class="wick" aria-hidden="true"></div><p class="eyebrow">Goes well with</p><h2>You may also like</h2></div>' +
        '<div class="grid grid--3" id="relGrid" style="margin-top:2.5rem"></div>' +
      "</div></section>";
  }

  function mountProduct(p) {
    var frame = document.getElementById("prodFrame");
    var main = document.getElementById("prodMain");
    var thumbs = document.getElementById("prodThumbs");
    var idx = 0;
    function go(n) {
      idx = (n + p.images.length) % p.images.length;
      main.src = p.images[idx];
      if (thumbs) thumbs.querySelectorAll(".thumb").forEach(function (t, k) { t.classList.toggle("is-on", k === idx); });
    }
    if (thumbs) thumbs.addEventListener("click", function (e) {
      var t = e.target.closest(".thumb"); if (t) go(parseInt(t.dataset.i, 10));
    });
    frame.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = frame.getBoundingClientRect();
      main.style.transformOrigin = ((e.clientX - r.left) / r.width * 100).toFixed(1) + "% " +
        ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%";
      frame.classList.add("is-zoom");
    });
    frame.addEventListener("pointerleave", function () { frame.classList.remove("is-zoom"); });
    frame.addEventListener("click", function () { lightbox(p, idx, go); });

    var qtyIn = document.getElementById("qtyIn");
    function qty() { return Math.max(1, parseInt(qtyIn.value, 10) || 1); }
    document.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () { qtyIn.value = Math.max(1, qty() + parseInt(b.dataset.q, 10)); });
    });
    qtyIn.addEventListener("input", function () { qtyIn.value = qtyIn.value.replace(/[^0-9]/g, ""); });

    function note() {
      var parts = [];
      var frag = document.getElementById("fragSelect");
      if (frag && frag.value) parts.push("Fragrance: " + frag.value);
      var i = document.getElementById("persoInput");
      if (i && i.value.trim()) parts.push(i.value.trim());
      return parts.join(" | ");
    }
    var add = document.getElementById("addBtn");
    if (add) add.addEventListener("click", function () { addToCart(p.slug, qty(), note()); });
    var buy = document.getElementById("buyNow");
    if (buy) buy.addEventListener("click", function (e) { e.preventDefault(); addToCart(p.slug, qty(), note()); location.hash = "#/cart"; });
    var enq = document.getElementById("enqBtn");
    if (enq) enq.addEventListener("click", function () {
      var msg = "Hi Flaura! \uD83D\uDD6F\uFE0F\n\nEnquiry: " + p.name + "\nQuantity: " + qty() +
        (note() ? "\nDetails: " + note() : "") + "\n\nCould you share price and availability?";
      window.open("https://wa.me/" + FLAURA.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });

    var rel = document.getElementById("relGrid");
    if (rel) renderGrid(rel, products().filter(function (x) { return x.slug !== p.slug && x.cat === p.cat; }).slice(0, 3).length
      ? products().filter(function (x) { return x.slug !== p.slug && x.cat === p.cat; }).slice(0, 3)
      : products().filter(function (x) { return x.slug !== p.slug; }).slice(0, 3));
  }

  /* ==========================================================
     LIGHTBOX
     ========================================================== */
  function lightbox(p, start, syncBack) {
    var i = start;
    var box = document.createElement("div");
    box.className = "lb";
    box.innerHTML =
      '<button class="lb-x" aria-label="Close">&times;</button>' +
      (p.images.length > 1 ? '<button class="lb-nav lb-prev" aria-label="Previous">&#8249;</button>' : "") +
      '<figure class="lb-fig"><img src="' + esc(p.images[i]) + '" alt="' + esc(p.name) + '"></figure>' +
      (p.images.length > 1 ? '<button class="lb-nav lb-next" aria-label="Next">&#8250;</button>' : "") +
      '<p class="lb-cap">' + esc(p.name) + " <span>" + (i + 1) + " / " + p.images.length + "</span></p>";
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add("is-up"); });
    document.body.classList.add("nav-open");
    function draw(n) {
      i = (n + p.images.length) % p.images.length;
      box.querySelector(".lb-fig img").src = p.images[i];
      box.querySelector(".lb-cap span").textContent = (i + 1) + " / " + p.images.length;
      if (syncBack) syncBack(i);
    }
    function close() {
      box.classList.remove("is-up"); document.body.classList.remove("nav-open");
      setTimeout(function () { box.remove(); }, 300);
      document.removeEventListener("keydown", key);
    }
    function key(e) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") draw(i + 1);
      if (e.key === "ArrowLeft") draw(i - 1);
    }
    box.querySelector(".lb-x").addEventListener("click", close);
    var pv = box.querySelector(".lb-prev"), nx = box.querySelector(".lb-next");
    if (pv) pv.addEventListener("click", function () { draw(i - 1); });
    if (nx) nx.addEventListener("click", function () { draw(i + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", key);
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45 && p.images.length > 1) draw(dx < 0 ? i + 1 : i - 1);
      x0 = null;
    });
  }

  /* ==========================================================
     CART + CHECKOUT
     ========================================================== */
  function lineTotal(l) {
    var p = bySlug(l.slug);
    if (!p || !isFixed(p)) return null;
    var n = parseFloat(String(p.price).replace(/[^0-9.]/g, ""));
    return isNaN(n) ? null : n * l.qty;
  }
  function cartTotals() {
    var known = 0, hasOnRequest = false;
    CART.forEach(function (l) {
      var t = lineTotal(l);
      if (t === null) hasOnRequest = true; else known += t;
    });
    return { known: known, hasOnRequest: hasOnRequest };
  }

  function cartHtml() {
    if (!CART.length) {
      return '<div class="wrap page-head"><p class="eyebrow">Your list</p><h1>Your list is empty</h1>' +
        '<p class="lede">Add a few candles and they will gather here. Nothing is charged until you confirm on WhatsApp.</p>' +
        '<a class="btn btn--gold" href="#/shop">Browse the shop</a></div>';
    }
    var rows = CART.map(function (l) {
      var p = bySlug(l.slug); if (!p) return "";
      var t = lineTotal(l);
      return '<div class="crow" data-key="' + esc(l.key) + '">' +
        '<a class="crow-img" href="#/product/' + p.slug + '"><img src="' + esc(p.images[0]) + '" alt="" onerror="this.classList.add(\'img-miss\')"></a>' +
        '<div class="crow-main">' +
          '<h3><a href="#/product/' + p.slug + '">' + esc(p.name) + "</a></h3>" +
          '<p class="crow-price">' + esc(money(p)) + "</p>" +
          (l.note ? '<p class="crow-note">Personalize: ' + esc(l.note) + "</p>" : "") +
          '<button class="crow-remove" data-remove>Remove</button>' +
        "</div>" +
        '<div class="crow-side">' +
          '<div class="qty qty--sm"><button data-dec aria-label="Less">−</button><span>' + l.qty + '</span><button data-inc aria-label="More">+</button></div>' +
          (t !== null ? '<p class="crow-total">₹' + t.toLocaleString("en-IN") + "</p>" : '<p class="crow-total crow-total--req">On request</p>') +
        "</div>" +
      "</div>";
    }).join("");

    var tot = cartTotals();
    var totalLine = tot.known > 0
      ? "₹" + tot.known.toLocaleString("en-IN") + (tot.hasOnRequest ? " + items on request" : "")
      : "On request";

    return '<div class="wrap page-head page-head--tight"><p class="eyebrow">Your list</p><h1>Review your candles</h1></div>' +
      '<div class="wrap cartwrap">' +
        '<div class="cart-lines">' + rows + "</div>" +
        '<aside class="cart-sum">' +
          "<h3>Summary</h3>" +
          '<div class="sum-row"><span>Items</span><b>' + cartCount() + "</b></div>" +
          '<div class="sum-row"><span>Subtotal</span><b>' + totalLine + "</b></div>" +
          '<p class="sum-fine">Delivery and any personalization are confirmed on WhatsApp before you pay.</p>' +
          '<button class="btn btn--gold btn--block" id="checkoutBtn">Checkout</button>' +
          '<button class="btn btn--ghost btn--block" id="waCartBtn">Send list on WhatsApp</button>' +
          '<button class="cart-clear" id="clearCartBtn">Clear list</button>' +
        "</aside>" +
      "</div>";
  }

  function cartMessage() {
    var lines = CART.map(function (l) {
      var p = bySlug(l.slug); if (!p) return "";
      return "• " + p.name + " × " + l.qty + " (" + money(p) + ")" + (l.note ? " — " + l.note : "");
    }).filter(Boolean);
    var tot = cartTotals();
    return "Hi Flaura! \uD83D\uDD6F\uFE0F\n\nMy list:\n" + lines.join("\n") +
      "\n\nSubtotal: " + (tot.known > 0 ? "₹" + tot.known.toLocaleString("en-IN") : "on request") +
      (tot.hasOnRequest && tot.known > 0 ? " + items on request" : "") +
      "\n\nDeliver to (name, address, pincode): \nPlease confirm total and share payment details.";
  }

  function mountCart() {
    var host = document.getElementById("p-cart");
    if (!CART.length) return;
    host.querySelector(".cart-lines").addEventListener("click", function (e) {
      var row = e.target.closest(".crow"); if (!row) return;
      var key = row.dataset.key;
      var line = CART.filter(function (l) { return l.key === key; })[0]; if (!line) return;
      if (e.target.closest("[data-inc]")) setQty(key, line.qty + 1);
      else if (e.target.closest("[data-dec]")) setQty(key, line.qty - 1);
      else if (e.target.closest("[data-remove]")) removeLine(key);
      else return;
      GLIM_RERENDER_CART();
    });
    document.getElementById("clearCartBtn").addEventListener("click", function () { clearCart(); GLIM_RERENDER_CART(); });
    document.getElementById("waCartBtn").addEventListener("click", function () {
      window.open("https://wa.me/" + FLAURA.whatsapp + "?text=" + encodeURIComponent(cartMessage()), "_blank", "noopener");
    });
    document.getElementById("checkoutBtn").addEventListener("click", checkout);
  }
  function GLIM_RERENDER_CART() {
    var host = document.getElementById("p-cart");
    host.innerHTML = cartHtml();
    mountCart();
    paintCartCount();
  }

  /* ---------- checkout modal with UPI QR ---------- */
  function upiUri() {
    var tot = cartTotals();
    var amt = tot.known > 0 && !tot.hasOnRequest ? tot.known : 0;
    var u = "upi://pay?pa=" + encodeURIComponent(FLAURA.upiId) +
      "&pn=" + encodeURIComponent(FLAURA.upiName) + "&cu=INR";
    if (amt > 0) u += "&am=" + amt;
    u += "&tn=" + encodeURIComponent("Flaura order");
    return u;
  }
  function qrSrc(text) {
    return "https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=1&data=" + encodeURIComponent(text);
  }
  function checkout() {
    var tot = cartTotals();
    var amtLabel = tot.known > 0
      ? "₹" + tot.known.toLocaleString("en-IN") + (tot.hasOnRequest ? " + items on request" : "")
      : "confirmed on WhatsApp";
    var box = document.createElement("div");
    box.className = "lb checkout";
    box.innerHTML =
      '<div class="co-card">' +
        '<button class="lb-x" aria-label="Close">&times;</button>' +
        '<p class="eyebrow">Checkout</p><h2>Pay by UPI</h2>' +
        '<p class="co-amt">Amount: <b>' + amtLabel + "</b></p>" +
        '<div class="co-qr"><img src="' + (FLAURA.paymentQr || qrSrc(upiUri())) + '" alt="Scan to pay" ' +
          'onerror="this.classList.add(\'img-miss\')"></div>' +
        '<p class="co-upi">UPI ID: <b>' + esc(FLAURA.upiId) + "</b></p>" +
        '<ol class="co-steps">' +
          "<li>Scan the code in any UPI app and pay.</li>" +
          "<li>Screenshot the success page.</li>" +
          "<li>Send it to us on WhatsApp with your address, we pack and dispatch.</li>" +
        "</ol>" +
        '<button class="btn btn--gold btn--block" id="coWa">I have paid, send on WhatsApp</button>' +
        '<p class="co-fine">This is a demo QR. Replace it with your own from the admin, or your live payment gateway.</p>' +
      "</div>";
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add("is-up"); });
    document.body.classList.add("nav-open");
    function close() { box.classList.remove("is-up"); document.body.classList.remove("nav-open"); setTimeout(function () { box.remove(); }, 300); }
    box.querySelector(".lb-x").addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelector("#coWa").addEventListener("click", function () {
      var msg = cartMessage() + "\n\nI have paid by UPI, screenshot attached.";
      window.open("https://wa.me/" + FLAURA.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });
  }

  /* ==========================================================
     ADMIN  (passcode gated)
     ========================================================== */
  var gateFlag = false;
  function isOpen() { try { return sessionStorage.getItem(GATE_KEY) === "1"; } catch (e) { return gateFlag; } }
  function setOpen(v) { gateFlag = v; try { v ? sessionStorage.setItem(GATE_KEY, "1") : sessionStorage.removeItem(GATE_KEY); } catch (e) {} }

  function lockHtml() {
    return '<div class="wrap lock"><div class="lock-card">' +
      '<p class="eyebrow">Flaura admin</p><h1>Staff only</h1>' +
      '<p>Manage products, photos, offers, prices and the payment QR. None of this shows on the live site.</p>' +
      '<div class="lock-row"><input type="password" id="passIn" placeholder="Passcode" autocomplete="off">' +
      '<button class="btn btn--sm" id="passGo">Unlock</button></div>' +
      '<p class="lock-msg" id="passMsg"></p><p class="lock-back"><a href="#/">Back to the site</a></p>' +
      "</div></div>";
  }

  var editSlug = null;
  function adminHtml() {
    return '<div class="wrap page-head page-head--tight"><p class="eyebrow">Admin</p><h1>Manage the shop</h1>' +
      '<p class="lede">Edit here, then hit <b>Download updated site file</b> and upload it to the server so customers see the changes. Everything saves in this browser as you go.</p></div>' +
      '<div class="wrap admin">' +
        '<aside class="admin-side">' +
          '<button class="btn btn--sm btn--block" id="newProd">+ New product</button>' +
          '<div class="admin-tools">' +
            '<button class="admin-tool" data-tool="content">Edit site content (text &amp; images)</button><button class="admin-tool" data-tool="offers">Offers &amp; banner</button>' +
            '<button class="admin-tool" data-tool="payment">Payment QR</button>' +
            '<button class="admin-tool" data-tool="pass">Change passcode</button>' +
          "</div>" +
          '<div class="admin-list" id="admList"></div>' +
        "</aside>" +
        '<div class="admin-main" id="admMain"></div>' +
      "</div>" +
      '<div class="wrap admin-foot">' +
        '<button class="btn btn--gold" id="dlBtn">Download updated site file</button>' +
        '<button class="btn btn--ghost btn--sm" id="lockBtn">Lock admin</button>' +
        '<span class="admin-note" id="admNote"></span>' +
      "</div>";
  }

  function paintAdminList() {
    var host = document.getElementById("admList");
    host.innerHTML = products().map(function (p) {
      return '<a class="adm-row' + (p.slug === editSlug ? " is-on" : "") + '" data-slug="' + p.slug + '">' +
        '<img src="' + esc(p.images[0]) + '" alt="" onerror="this.classList.add(\'img-miss\')"><span>' + esc(p.name) + "</span>" +
        "<b>" + p.images.length + "</b></a>";
    }).join("");
  }

  function note(t) { var n = document.getElementById("admNote"); if (n) n.textContent = t; }
  function saveAll(msg) { var ok = persist(); paintHomeBest(); note(ok ? (msg || "Saved in this browser.") : "This browser blocks storage — download the file to keep changes."); }

  function editProduct(slug) {
    editSlug = slug;
    var p = bySlug(slug);
    var host = document.getElementById("admMain");
    var catOpts = cats().map(function (c) {
      return '<option value="' + c.slug + '"' + (c.slug === p.cat ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
    host.innerHTML =
      '<div class="admin-card">' +
        '<div class="af"><label>Name</label><input id="eName" value="' + esc(p.name) + '"></div>' +
        '<div class="af"><label>Category</label><select id="eCat">' + catOpts + "</select></div>" +
        '<div class="af af--2"><div><label>Price (₹, blank = on request)</label><input id="ePrice" value="' + esc(p.price || "") + '"></div>' +
          '<div><label>Was / MRP (optional)</label><input id="eMrp" value="' + esc(p.mrp || "") + '"></div></div>' +
        '<div class="af"><label>Offer tag (e.g. Save 20%, blank = none)</label><input id="eTag" value="' + esc(p.tag || "") + '"></div>' +
        '<div class="af"><label>Size / dimensions</label><input id="eDim" value="' + esc(p.dim || "") + '"></div>' +
        '<div class="af"><label>Description</label><textarea id="eDesc" rows="3">' + esc(p.desc || "") + "</textarea></div>" +
        '<label class="af-check"><input type="checkbox" id="ePerso"' + (p.personalize ? " checked" : "") + "> Allow personalization</label>" +
        '<div class="af"><label>Photos</label>' +
          '<div class="adm-imgs" id="eImgs"></div>' +
          '<div class="adm-imgadd"><label class="btn btn--sm">Add files<input type="file" id="ePick" accept="image/*" multiple hidden></label>' +
          '<button class="btn btn--ghost btn--sm" id="eUrl">Add by link</button></div>' +
        "</div>" +
        '<div class="admin-card-actions">' +
          '<button class="btn btn--gold btn--sm" id="eSave">Save product</button>' +
          '<button class="btn btn--ghost btn--sm" id="eDel">Delete product</button>' +
        "</div>" +
      "</div>";
    paintImgs(p);

    function paintImgs(pp) {
      document.getElementById("eImgs").innerHTML = pp.images.map(function (src, i) {
        return '<figure class="adm-img' + (i === 0 ? " is-cover" : "") + '"><img src="' + esc(src) + '" onerror="this.classList.add(\'img-miss\')">' +
          (i === 0 ? '<span class="adm-cover">Cover</span>' : "") +
          '<div class="adm-img-tools"><button data-mi="' + i + '" data-act="cover" title="Make cover">★</button>' +
          '<button data-mi="' + i + '" data-act="left" title="Left">←</button>' +
          '<button data-mi="' + i + '" data-act="right" title="Right">→</button>' +
          '<button data-mi="' + i + '" data-act="del" title="Remove">✕</button></div></figure>';
      }).join("");
    }
    document.getElementById("eImgs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-mi]"); if (!b) return;
      var i = parseInt(b.dataset.mi, 10), im = p.images.slice();
      if (b.dataset.act === "del") { if (im.length > 1) im.splice(i, 1); }
      else if (b.dataset.act === "cover") im.unshift(im.splice(i, 1)[0]);
      else if (b.dataset.act === "left" && i > 0) im.splice(i - 1, 0, im.splice(i, 1)[0]);
      else if (b.dataset.act === "right" && i < im.length - 1) im.splice(i + 1, 0, im.splice(i, 1)[0]);
      p.images = im; paintImgs(p); saveAll("Photo order updated."); paintAdminList();
    });
    document.getElementById("ePick").addEventListener("change", function (e) {
      var files = Array.prototype.slice.call(e.target.files).filter(function (f) { return /^image\//.test(f.type); });
      Promise.all(files.map(function (f) {
        return new Promise(function (res) { window.__putImage(f, function (u) { res(u); }); });
      })).then(function (urls) { p.images = p.images.concat(urls); paintImgs(p); saveAll("Photos added."); paintAdminList(); });
    });
    document.getElementById("eUrl").addEventListener("click", function () {
      var u = prompt("Paste an image link (https://...)"); if (u) { p.images.push(u.trim()); paintImgs(p); saveAll("Photo added."); paintAdminList(); }
    });
    document.getElementById("eSave").addEventListener("click", function () {
      p.name = document.getElementById("eName").value.trim() || p.name;
      p.cat = document.getElementById("eCat").value;
      p.catName = catName(p.cat);
      p.price = document.getElementById("ePrice").value.trim();
      p.mrp = document.getElementById("eMrp").value.trim();
      p.tag = document.getElementById("eTag").value.trim();
      p.dim = document.getElementById("eDim").value.trim();
      p.desc = document.getElementById("eDesc").value.trim();
      p.personalize = document.getElementById("ePerso").checked;
      saveAll("Product saved."); paintAdminList();
    });
    document.getElementById("eDel").addEventListener("click", function () {
      if (!confirm("Delete this product?")) return;
      DATA.products = DATA.products.filter(function (x) { return x.slug !== p.slug; });
      editSlug = null; saveAll("Product deleted."); paintAdminList();
      document.getElementById("admMain").innerHTML = '<p class="admin-empty">Pick a product on the left, or add a new one.</p>';
    });
    paintAdminList();
  }

  function toolOffers() {
    editSlug = null; paintAdminList();
    var withTags = products().filter(function (p) { return p.tag; });
    document.getElementById("admMain").innerHTML =
      '<div class="admin-card"><h2>Offers</h2>' +
        '<p class="admin-hint">An offer tag shows as a badge on the card and product page. Set one per product in its editor. These products currently have a tag:</p>' +
        (withTags.length ? '<ul class="offer-list">' + withTags.map(function (p) {
          return '<li><a data-slug="' + p.slug + '" class="offer-jump">' + esc(p.name) + "</a> <span>" + esc(p.tag) + "</span></li>";
        }).join("") + "</ul>" : '<p class="admin-empty">No offers set yet.</p>') +
        '<h3 style="margin-top:1.6rem">Announcement bar</h3>' +
        '<div class="af"><label>Top bar text</label><input id="oBar" value="' + esc(DATA.topbar || "Free gift wrapping on every order · Pan India delivery · Order on WhatsApp") + '"></div>' +
        '<button class="btn btn--gold btn--sm" id="oSave">Save bar</button>' +
      "</div>";
    document.getElementById("admMain").querySelectorAll(".offer-jump").forEach(function (a) {
      a.addEventListener("click", function () { editProduct(a.dataset.slug); });
    });
    document.getElementById("oSave").addEventListener("click", function () {
      DATA.topbar = document.getElementById("oBar").value.trim();
      document.querySelectorAll(".topbar").forEach(function (t) { t.innerHTML = esc(DATA.topbar); });
      saveAll("Announcement saved.");
    });
  }

  function toolPayment() {
    editSlug = null; paintAdminList();
    document.getElementById("admMain").innerHTML =
      '<div class="admin-card"><h2>Payment QR</h2>' +
        '<p class="admin-hint">Upload your own UPI QR (from GPay, PhonePe, Paytm or your bank). If you leave it blank, a demo QR is generated from the UPI ID below.</p>' +
        '<div class="af"><label>UPI ID</label><input id="pUpi" value="' + esc(FLAURA.upiId) + '"></div>' +
        '<div class="af"><label>Payee name</label><input id="pName" value="' + esc(FLAURA.upiName) + '"></div>' +
        '<div class="pay-qr">' + (DATA.paymentQr ? '<img src="' + esc(DATA.paymentQr) + '" alt="Current QR">' : '<p class="admin-empty">No custom QR uploaded, a demo one is used.</p>') + "</div>" +
        '<div class="adm-imgadd"><label class="btn btn--sm">Upload QR image<input type="file" id="pPick" accept="image/*" hidden></label>' +
        (DATA.paymentQr ? '<button class="btn btn--ghost btn--sm" id="pClear">Remove QR</button>' : "") + "</div>" +
        '<button class="btn btn--gold btn--sm" id="pSave" style="margin-top:1rem">Save payment details</button>' +
      "</div>";
    document.getElementById("pPick").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return;
      window.__putImage(f, function (u) { DATA.paymentQr = u; FLAURA.paymentQr = u; saveAll("QR uploaded."); toolPayment(); });
    });
    var clr = document.getElementById("pClear");
    if (clr) clr.addEventListener("click", function () { delete DATA.paymentQr; delete FLAURA.paymentQr; saveAll("QR removed."); toolPayment(); });
    document.getElementById("pSave").addEventListener("click", function () {
      FLAURA.upiId = DATA.upiId = document.getElementById("pUpi").value.trim();
      FLAURA.upiName = DATA.upiName = document.getElementById("pName").value.trim();
      saveAll("Payment details saved.");
    });
  }

  function toolPass() {
    editSlug = null; paintAdminList();
    document.getElementById("admMain").innerHTML =
      '<div class="admin-card"><h2>Change passcode</h2>' +
        '<div class="af"><label>New passcode</label><input type="text" id="pc1"></div>' +
        '<div class="af"><label>Repeat</label><input type="text" id="pc2"></div>' +
        '<button class="btn btn--gold btn--sm" id="pcSave">Set passcode</button>' +
        '<p class="admin-hint">It becomes permanent only after you download the site file and upload it.</p></div>';
    document.getElementById("pcSave").addEventListener("click", function () {
      var a = document.getElementById("pc1").value.trim(), b = document.getElementById("pc2").value.trim();
      if (!a) return; if (a !== b) { note("The two did not match."); return; }
      PASS_HASH = hash(a); note("Passcode changed. Download the file to keep it.");
    });
  }

  function newProduct() {
    var slug = "product-" + Date.now().toString(36);
    DATA.products.unshift({
      slug: slug, name: "New product", cat: (cats()[0] || {}).slug || "misc",
      catName: (cats()[0] || {}).name || "", dim: "", price: "", mrp: "", tag: "",
      personalize: true, desc: "Handmade soy wax, poured to order.",
      images: ["https://api.qrserver.com/v1/create-qr-code/?size=10x10&data=x"]
    });
    saveAll("New product added, fill it in."); editProduct(slug);
  }

  function mountAdmin() {
    document.getElementById("admMain").innerHTML = '<p class="admin-empty">Pick a product on the left, or add a new one.</p>';
    paintAdminList();
    document.getElementById("admList").addEventListener("click", function (e) {
      var r = e.target.closest(".adm-row"); if (r) editProduct(r.dataset.slug);
    });
    document.getElementById("newProd").addEventListener("click", newProduct);
    document.querySelectorAll(".admin-tool").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.tool === "content") { if (window.SITE_EDIT) window.SITE_EDIT.start(); }
        else if (b.dataset.tool === "offers") toolOffers();
        else if (b.dataset.tool === "payment") toolPayment();
        else if (b.dataset.tool === "pass") toolPass();
      });
    });
    document.getElementById("lockBtn").addEventListener("click", function () { setOpen(false); location.hash = "#/"; });
    document.getElementById("dlBtn").addEventListener("click", downloadSite);
  }

  function downloadSite() {
    note("Building the file...");
    var json = JSON.stringify(DATA, null, 1);
    fetch(location.href.split("#")[0], { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (src) {
        var a = src.indexOf('id="flaura-catalog"');
        var open = src.indexOf(">", a) + 1;
        var close = src.indexOf("</scr" + "ipt>", open);
        var out = src.slice(0, open) + "\n" + json + "\n" + src.slice(close);
        out = out.replace(/var PASS_HASH = "[0-9a-f]+"/, 'var PASS_HASH = "' + PASS_HASH + '"');
        try {
          var __cc = JSON.stringify(window.__SITE_CONTENT || {});
          out = out.replace(/(<script type="application\/json" id="site-content-seed">)[\s\S]*?(<\/script>)/, '$1' + __cc + '$2');
        } catch (e) {}
        if (DATA.upiId) out = out.replace(/upiId: "[^"]*"/, 'upiId: "' + DATA.upiId + '"');
        if (DATA.upiName) out = out.replace(/upiName: "[^"]*"/, 'upiName: "' + DATA.upiName + '"');
        var blob = new Blob([out], { type: "text/html" });
        var url = URL.createObjectURL(blob), link = document.createElement("a");
        link.href = url; link.download = "index.html"; link.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        note("Downloaded. Upload this file to the server, replacing the old one.");
      })
      .catch(function () {
        var blob = new Blob([json], { type: "application/json" });
        var url = URL.createObjectURL(blob), link = document.createElement("a");
        link.href = url; link.download = "flaura-catalog.json"; link.click();
        note("Your browser blocked reading the page, so only the data downloaded. Open the site over http/https and try again, or send this file to your developer.");
      });
  }

  /* ==========================================================
     ROUTER HOOKS
     ========================================================== */
  window.FLAURA_VIEWS = {
    shop: function () {
      var host = document.getElementById("p-shop");
      host.innerHTML = shopHtml(); mountShop();
      return "Shop · Flaura";
    },
    product: function (slug) {
      var p = bySlug(slug);
      var host = document.getElementById("p-product");
      if (!p) { location.hash = "#/shop"; return null; }
      host.innerHTML = productHtml(p); mountProduct(p);
      return p.name + " · Flaura";
    },
    cart: function () {
      var host = document.getElementById("p-cart");
      host.innerHTML = cartHtml(); mountCart(); paintCartCount();
      return "Your list · Flaura";
    },
    admin: function () {
      var host = document.getElementById("p-admin");
      if (!isOpen()) {
        host.innerHTML = lockHtml();
        var inp = document.getElementById("passIn"), msg = document.getElementById("passMsg");
        function tryOpen() {
          if (hash(inp.value.trim()) === PASS_HASH) { setOpen(true); window.FLAURA_VIEWS.admin(); }
          else { msg.textContent = "That passcode is not right."; inp.value = ""; inp.focus(); }
        }
        document.getElementById("passGo").addEventListener("click", tryOpen);
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") tryOpen(); });
        setTimeout(function () { inp.focus(); }, 60);
        return "Flaura admin";
      }
      host.innerHTML = adminHtml(); mountAdmin();
      return "Admin · Flaura";
    }
  };

  /* apply saved announcement bar + payment on load */
  if (DATA.topbar) document.querySelectorAll(".topbar").forEach(function (t) { t.innerHTML = esc(DATA.topbar); });
  if (DATA.upiId) FLAURA.upiId = DATA.upiId;
  if (DATA.upiName) FLAURA.upiName = DATA.upiName;
  if (DATA.paymentQr) FLAURA.paymentQr = DATA.paymentQr;

  paintHomeBest();
  paintCartCount();

  /* repaint home + cart from current in-memory DATA (used by Supabase live sync) */
  window.__FLAURA_REPAINT = function () { try { paintHomeBest(); paintCartCount(); } catch (e) {} };
})();


/* ---------- hash router ---------- */
(function () {
  var routes = ["index", "shop", "collections", "about", "blog", "post", "contact", "blog-candle-care", "blog-soy-vs-paraffin", "blog-gifting-guide", "product", "cart", "admin"];
  var dynamic = { shop: 1, product: 1, cart: 1, admin: 1, blog: 1, post: 1 };
  function show(slug, anchor, animate, extra) {
    if (routes.indexOf(slug) < 0) slug = 'index';
    var target = document.getElementById('p-' + slug);
    var built = null;
    if (dynamic[slug] && window.FLAURA_VIEWS && window.FLAURA_VIEWS[slug]) {
      built = window.FLAURA_VIEWS[slug](extra);
      if (built === null) return;
    }
    document.querySelectorAll('.route').forEach(function (s) { s.hidden = (s !== target); });
    document.title = built || target.getAttribute('data-title');
    document.querySelectorAll('.nav a[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === slug || (slug === 'product' && a.getAttribute('data-nav') === 'shop')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.body.classList.remove('nav-open');
    var tog = document.querySelector('.nav-toggle');
    if (tog) tog.setAttribute('aria-expanded', 'false');
    target.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    var el = anchor ? target.querySelector('#' + anchor) : null;
    if (el) el.scrollIntoView({ behavior: animate ? 'smooth' : 'auto', block: 'start' });
    else window.scrollTo(0, 0);
  }
  function route(animate) {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (h && routes.indexOf(h.split('/')[0]) < 0 && document.getElementById(h)) {
      var cur = document.querySelector('.route:not([hidden])');
      var node = document.getElementById(h);
      if (cur && cur.contains(node)) { node.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    }
    var parts = h.split('/');
    var page = parts[0] || 'index';
    if (dynamic[page]) { show(page, null, animate, parts[1]); return; }
    show(page, parts[1], animate);
  }
  window.addEventListener('hashchange', function () { route(true); });
  window.__FLAURA_ROUTE = route;   // Supabase live sync re-renders the current page
  route(false);
})();


/* ===== SITE CONTENT EDITOR (injected) ===== */
/* ==========================================================
   White Lily / Flaura — SITE CONTENT EDITOR
   Makes every text node and every image on every page editable
   from the admin, without hand-marking anything. Overrides are
   saved in this browser and baked into the downloaded site file.
   Loads AFTER the main script so FLAURA/WHITELILY config exists.
   ========================================================== */
(function () {
  "use strict";

  var CKEY = "site_content_v1";
  var GATEKEY = "flaura_admin_open";           // same gate the admin already uses
  var ALTGATE = "whitelily_admin_open";
  function adminOpen() {
    try { return sessionStorage.getItem(GATEKEY) === "1" || sessionStorage.getItem(ALTGATE) === "1"; }
    catch (e) { return false; }
  }

  function load() { try { return JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(CKEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  var OVER = load();
  if (!OVER || !Object.keys(OVER).length) {
    try { OVER = JSON.parse(document.getElementById("site-content-seed").textContent) || {}; }
    catch (e) { OVER = OVER || {}; }
  }
  window.__SITE_CONTENT = OVER;   // downloadSite hook reads this

  /* ---- stable key for a node: route id + running index by kind ---- */
  function routeOf(node) {
    var r = node.closest ? node.closest(".route") : null;
    return r ? r.id : "global";
  }

  /* editable text = a text node with real words whose parent is not script/style
     and has no element children mixed in (leaf-ish). We tag the PARENT element. */
  function isEditableTextEl(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (["SCRIPT","STYLE","SVG","PATH","USE","SYMBOL","DEFS","G","BUTTON","INPUT","TEXTAREA","SELECT","IMG","BR"].indexOf(tag) > -1) return false;
    if (el.namespaceURI && el.namespaceURI.indexOf("svg") > -1) return false;   // never touch SVG innards
    if (el.closest("svg")) return false;                                         // icon guts
    if (el.closest("#p-admin, #p-cart, #p-product, #p-shop, #p-blog, #p-post, #homeBanner")) return false;  // dynamic / data-driven routes
    // a leaf is an element whose only children (if any) are <br>
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) { if (kids[i].tagName !== "BR") return false; }
    var t = (el.textContent || "").trim();
    if (t.length < 2) return false;
    if (/^[₹\d\s.,%+\-/]+$/.test(t)) return false;
    return true;
  }

  function tagAll() {
    var counters = {};
    // text
    var all = document.querySelectorAll("#p-index *, #p-collections *, #p-about *, #p-contact *, .site-head *, .site-foot *, .topbar");
    all.forEach(function (el) {
      if (isEditableTextEl(el) && !el.dataset.ck) {
        var r = routeOf(el);
        counters["t_" + r] = (counters["t_" + r] || 0) + 1;
        el.dataset.ck = "t:" + r + ":" + counters["t_" + r];
      }
    });
    // images (skip product/shop/cart which are data-driven, and the logo sprite)
    document.querySelectorAll("img").forEach(function (img) {
      if (img.closest("#p-admin, #p-cart, #p-product, #p-shop, #p-blog, #p-post, #homeBanner")) return;
      if (img.dataset.ck) return;
      var r = routeOf(img);
      counters["i_" + r] = (counters["i_" + r] || 0) + 1;
      img.dataset.ck = "i:" + r + ":" + counters["i_" + r];
    });
  }

  function applyAll() {
    document.querySelectorAll("[data-ck]").forEach(function (el) {
      var k = el.dataset.ck;
      if (!(k in OVER)) return;
      if (k.charAt(0) === "t") {
        var want = OVER[k];
        var have = el.innerHTML.replace(/<br\s*\/?>/gi, "\n");
        if (have !== want) setText(el, want);
      }
      else { if (el.getAttribute("src") !== OVER[k]) el.setAttribute("src", OVER[k]); }
    });
  }

  /* ================= EDIT MODE (inline, per page) ================= */
  var editing = false, curLabel = "";

  var PAGES = [
    { label: "Home page",        hash: "#/",            sel: "#p-index" },
    { label: "Collections page", hash: "#/collections", sel: "#p-collections" },
    { label: "About Us page",    hash: "#/about",       sel: "#p-about" },
    { label: "Contact page",     hash: "#/contact",     sel: "#p-contact" },
    { label: "Menu, logo & footer", hash: "#/",         sel: ".site-head,.site-foot,.topbar" }
  ];

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle("ck-editing", on);
    document.querySelectorAll("[data-ck]").forEach(function (el) {
      if (el.tagName === "IMG") return;                 // images edited via click, not typing
      if (el.dataset.ck && el.dataset.ck.charAt(0) === "t") {
        el.setAttribute("contenteditable", on ? "true" : "false");
        if (on) el.setAttribute("spellcheck", "false");
      }
    });
    var bar = document.getElementById("ckBar");
    if (bar) bar.style.display = on ? "flex" : "none";
    updateBar();
  }

  /* clicks while editing: images open a picker, links do NOT navigate,
     text just receives the caret so you can type straight over it */
  function onClickCapture(e) {
    if (!editing) return;
    if (e.target.closest("#ckBar")) return;
    var img = e.target.closest("img[data-ck]");
    if (img) { e.preventDefault(); e.stopPropagation(); editImage(img, img.dataset.ck); return; }
    var a = e.target.closest("a");
    if (a && !a.closest("#ckBar")) { e.preventDefault(); }   // stay on the page while editing
  }

  /* save text the moment it changes */
  function onTextInput(e) {
    if (!editing) return;
    var el = e.target.closest ? e.target.closest("[data-ck]") : null;
    if (!el || !el.dataset.ck || el.dataset.ck.charAt(0) !== "t") return;
    var val = (el.innerText || "").replace(/\u00a0/g, " ").replace(/\s+$/,"");
    if (val === "") delete OVER[el.dataset.ck]; else OVER[el.dataset.ck] = val;
    persist("Saved in this browser. Hit \u201cDownload updated site file\u201d to publish.");
  }

  function setText(el, val) {
    el.textContent = "";
    String(val).split(/\n/).forEach(function (line, i) {
      if (i) el.appendChild(document.createElement("br"));
      el.appendChild(document.createTextNode(line));
    });
  }

  function editImage(el, k) {
    var pick = document.getElementById("ckFile");
    pick.onchange = function () {
      var fl = pick.files[0]; if (!fl || !/^image\//.test(fl.type)) { pick.value = ""; return; }
      window.__putImage(fl, function (u) { el.setAttribute("src", u); OVER[k] = u; persist("Image replaced \u2014 saved & live."); });
      pick.value = "";
    };
    if (window.confirm("Change this image?\n\nOK = upload from this device\nCancel = paste an image link")) pick.click();
    else { var u = window.prompt("Paste an image link (https://...)", el.getAttribute("src") || ""); if (u) { el.setAttribute("src", u.trim()); OVER[k] = u.trim(); persist("Image link set. Download the site file to publish."); } }
  }

  function persist(msg) {
    save(OVER);
    try { var r = window.__SITE_CONTENT || OVER; localStorage.setItem(CKEY, JSON.stringify(OVER)); } catch (e) {}
    var note = document.getElementById("ckNote"); if (note) note.textContent = msg || "";
    updateBar();
  }

  function updateBar() {
    var n = Object.keys(OVER).length;
    var cnt = document.getElementById("ckCount"); if (cnt) cnt.textContent = n + (n === 1 ? " change" : " changes");
    var lab = document.getElementById("ckWhere"); if (lab) lab.textContent = curLabel ? ("Editing: " + curLabel) : "Editing content";
  }

  function buildBar() {
    if (document.getElementById("ckBar")) return;
    var bar = document.createElement("div");
    bar.id = "ckBar";
    bar.innerHTML =
      '<span class="ck-live" id="ckWhere">Editing content</span>' +
      '<span id="ckTip" style="opacity:.75;font-size:12px">Click any text and type over it &middot; click an image to swap it</span>' +
      '<span id="ckCount">0 changes</span>' +
      '<span id="ckNote"></span>' +
      '<button id="ckBack" type="button">Pick another page</button>' +
      '<button id="ckReset" type="button">Undo all</button>' +
      '<button id="ckDone" type="button">Done</button>';
    document.body.appendChild(bar);
    var fpk = document.createElement("input");
    fpk.type = "file"; fpk.accept = "image/*"; fpk.id = "ckFile"; fpk.style.display = "none";
    document.body.appendChild(fpk);
    document.getElementById("ckDone").addEventListener("click", function () { setEditing(false); curLabel = ""; });
    document.getElementById("ckBack").addEventListener("click", function () { setEditing(false); curLabel = ""; location.hash = "#/admin"; setTimeout(function(){ if (window.SITE_EDIT) window.SITE_EDIT.panel(); }, 200); });
    document.getElementById("ckReset").addEventListener("click", function () {
      if (!window.confirm("Undo every content change on the whole site?")) return;
      var blog = OVER.__blog; OVER = {}; if (blog) OVER.__blog = blog;   // keep journal posts
      window.__SITE_CONTENT = OVER; save(OVER); location.reload();
    });
  }

  function boot() { tagAll(); applyAll(); if (editing) setEditing(true); }
  window.addEventListener("hashchange", function () { setTimeout(boot, 120); });
  document.addEventListener("click", onClickCapture, true);
  document.addEventListener("input", onTextInput, true);

  /* Re-apply site content from storage (used by Supabase live sync).
     Skips while an admin is actively editing so unsaved work isn't lost. */
  window.__SITE_CONTENT_APPLY = function () {
    if (document.body.classList.contains("ck-editing")) return;
    var fresh = load();
    if (fresh && Object.keys(fresh).length) OVER = fresh;
    window.__SITE_CONTENT = OVER;
    tagAll(); applyAll();
  };

  /* ---------- admin panel: one button per page ---------- */
  function renderPanel() {
    var host = document.getElementById("admMain"); if (!host) return;
    document.querySelectorAll(".admin-tool").forEach(function (b) { b.style.background = b.dataset.tool === "content" ? "var(--cream,#faf6ee)" : ""; });
    var btns = PAGES.map(function (p, i) {
      return '<button class="ck-page" data-i="' + i + '" type="button">' +
challisChevron(p.label) + '</button>';
    }).join("");
    host.innerHTML =
      '<div class="admin-card">' +
        '<h2>Edit a page</h2>' +
        '<p class="admin-hint">Pick a page below. It opens with every heading, paragraph and image outlined. Click any text and just type over it, or click an image to swap it. Changes save as you go &mdash; then hit <b>Download updated site file</b> to publish.</p>' +
        '<div class="ck-pagelist">' + btns + '</div>' +
        '<p class="admin-hint" style="margin-top:1rem">Blog posts are managed separately under <b>Journal / blog posts</b>.</p>' +
      '</div>';
    host.querySelectorAll(".ck-page").forEach(function (b) {
      b.addEventListener("click", function () { var p = PAGES[+b.dataset.i]; editPage(p); });
    });
  }
  function challisChevron(label) { return '<span>' + label.replace(/</g,"&lt;").replace(/>/g,"&gt;") + '</span><b>Edit \u203a</b>'; }

  function editPage(p) {
    if (!adminOpen()) { alert("Unlock the admin first."); return; }
    buildBar();
    curLabel = p.label;
    location.hash = p.hash;
    setTimeout(function () { boot(); setEditing(true); window.scrollTo(0, 0); }, 180);
  }

  window.SITE_EDIT = {
    panel: renderPanel,
    editPage: function (hashOrObj) {
      if (typeof hashOrObj === "string") { var m = PAGES.filter(function (p) { return p.hash === hashOrObj; })[0]; editPage(m || PAGES[0]); }
      else editPage(hashOrObj);
    },
    start: renderPanel   // backwards-compatible
  };

  // first load
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 300); });
  else setTimeout(boot, 300);
})();

